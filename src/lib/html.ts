import { decodeEntities } from '@/lib/format';
import { safeUrl } from '@/lib/url';

/**
 * Convertit le HTML des résumés d'articles en blocs affichables par React Native.
 *
 * Le contenu vient de flux RSS tiers : on ne l'affiche jamais tel quel (pas de WebView, pas de
 * HTML brut). Il est découpé en une liste blanche de blocs (paragraphes, titres, citations,
 * listes, code, images, séparateurs) et d'éléments de texte (gras, italique, souligné, code,
 * lien). Scripts, styles, iframes, formulaires et attributs (onclick, style…) sont supprimés ;
 * seules les adresses http(s) (et mailto pour les liens) sont conservées.
 */

export interface InlineText {
  type: 'text';
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  code?: boolean;
  href?: string;
}

export type Inline = InlineText | { type: 'break' };

export type Block =
  | { type: 'paragraph'; inlines: Inline[] }
  | { type: 'heading'; level: 1 | 2 | 3; inlines: Inline[] }
  | { type: 'quote'; blocks: Block[] }
  | { type: 'list'; ordered: boolean; items: Block[][] }
  | { type: 'code'; text: string }
  | { type: 'image'; src: string; alt: string }
  | { type: 'rule' };

type Style = Pick<InlineText, 'bold' | 'italic' | 'underline' | 'code' | 'href'>;

interface ElementNode {
  type: 'element';
  tag: string;
  attrs: Record<string, string>;
  children: Node[];
}
interface TextNode {
  type: 'text';
  text: string;
}
type Node = ElementNode | TextNode;

interface Context {
  blocks: Block[];
  run: Inline[];
}

/** Garde-fous contre un contenu démesuré ou pathologique. */
const MAX_LENGTH = 200_000;
const MAX_DEPTH = 40;
const MAX_BLOCKS = 500;

const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'wbr', 'area', 'base', 'col', 'embed', 'param', 'track']);

/** Éléments supprimés avec leur contenu. */
const DROPPED_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'form', 'svg', 'noscript', 'head', 'title',
  'template', 'button', 'select', 'textarea', 'canvas', 'video', 'audio', 'math',
]);

/** Éléments qui forment chacun leur propre paragraphe. */
const BLOCKISH_TAGS = new Set([
  'p', 'div', 'section', 'article', 'main', 'header', 'footer', 'aside', 'nav', 'figure', 'figcaption',
  'details', 'summary', 'dl', 'dt', 'dd', 'address', 'center', 'table', 'thead', 'tbody', 'tfoot', 'tr',
  'td', 'th', 'caption', 'fieldset', 'body', 'html', 'li',
]);

const HEADING_LEVELS: Record<string, 1 | 2 | 3> = { h1: 1, h2: 1, h3: 2, h4: 2, h5: 3, h6: 3 };

// Commentaires, <!doctype>, instructions, balises ouvrantes/fermantes (attributs entre guillemets
// compris), texte ; un « < » isolé est traité comme du texte.
const TOKEN = /<!--[\s\S]*?-->|<![^>]*>|<\?[\s\S]*?\?>|<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g;
const ATTRIBUTE = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

function parseAttributes(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const match of raw.matchAll(ATTRIBUTE)) {
    const name = match[1].toLowerCase();
    if (name === 'href' || name === 'src' || name === 'alt') {
      attrs[name] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
    }
  }
  return attrs;
}

function buildTree(html: string): Node[] {
  const root: ElementNode = { type: 'element', tag: '#root', attrs: {}, children: [] };
  const stack: ElementNode[] = [root];

  for (const match of html.matchAll(TOKEN)) {
    const [token, closing, rawTag, rawAttrs = ''] = match;
    const top = stack[stack.length - 1];

    if (rawTag) {
      const tag = rawTag.toLowerCase();

      if (closing) {
        for (let i = stack.length - 1; i > 0; i--) {
          if (stack[i].tag === tag) {
            stack.length = i;
            break;
          }
        }
        continue;
      }

      // Fins de balise implicites : <li> ferme le <li> précédent de la même liste, <p> ferme un <p>.
      if (tag === 'li') {
        for (let i = stack.length - 1; i > 0; i--) {
          if (stack[i].tag === 'ul' || stack[i].tag === 'ol') break;
          if (stack[i].tag === 'li') {
            stack.length = i;
            break;
          }
        }
      } else if (tag === 'p' && stack[stack.length - 1].tag === 'p') {
        stack.pop();
      }

      const node: ElementNode = { type: 'element', tag, attrs: parseAttributes(rawAttrs), children: [] };
      stack[stack.length - 1].children.push(node);
      const selfClosing = /\/\s*$/.test(rawAttrs);
      if (!VOID_TAGS.has(tag) && !selfClosing && stack.length < MAX_DEPTH) stack.push(node);
    } else if (token.startsWith('<!') || token.startsWith('<?')) {
      continue;
    } else {
      top.children.push({ type: 'text', text: token });
    }
  }
  return root.children;
}

function textContent(nodes: Node[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text') return decodeEntities(node.text);
      if (node.tag === 'br') return '\n';
      return DROPPED_TAGS.has(node.tag) ? '' : textContent(node.children);
    })
    .join('');
}

function sameStyle(a: InlineText, b: InlineText): boolean {
  return a.bold === b.bold && a.italic === b.italic && a.underline === b.underline && a.code === b.code && a.href === b.href;
}

/** Retire les espaces de début et de fin d'un paragraphe et fusionne les textes de même style. */
function cleanInlines(run: Inline[]): Inline[] {
  const items = [...run];
  const isBlank = (inline: Inline) => inline.type === 'break' || inline.text.trim() === '';
  while (items.length > 0 && isBlank(items[0])) items.shift();
  while (items.length > 0 && isBlank(items[items.length - 1])) items.pop();

  const first = items[0];
  if (first?.type === 'text') items[0] = { ...first, text: first.text.trimStart() };
  const last = items[items.length - 1];
  if (last?.type === 'text') items[items.length - 1] = { ...last, text: last.text.trimEnd() };

  const merged: Inline[] = [];
  for (const item of items) {
    const previous = merged[merged.length - 1];
    if (item.type === 'text' && previous?.type === 'text' && sameStyle(previous, item)) {
      merged[merged.length - 1] = { ...previous, text: previous.text + item.text };
    } else {
      merged.push(item);
    }
  }
  return merged;
}

function flush(context: Context) {
  const inlines = cleanInlines(context.run);
  context.run = [];
  if (inlines.length > 0) context.blocks.push({ type: 'paragraph', inlines });
}

function addText(context: Context, raw: string, style: Style) {
  const text = decodeEntities(raw).replace(/\s+/g, ' ');
  if (text === '' || (text === ' ' && context.run.length === 0)) return;
  context.run.push({ type: 'text', text, ...style });
}

function walk(nodes: Node[], style: Style, context: Context) {
  for (const node of nodes) {
    if (node.type === 'text') {
      addText(context, node.text, style);
      continue;
    }
    const { tag, attrs, children } = node;
    if (DROPPED_TAGS.has(tag)) continue;

    switch (tag) {
      case 'br':
        context.run.push({ type: 'break' });
        break;

      case 'hr':
        flush(context);
        context.blocks.push({ type: 'rule' });
        break;

      case 'img': {
        flush(context);
        const src = safeUrl(attrs.src, { protocolRelative: true });
        if (src) context.blocks.push({ type: 'image', src, alt: attrs.alt ?? '' });
        break;
      }

      case 'strong':
      case 'b':
        walk(children, { ...style, bold: true }, context);
        break;

      case 'em':
      case 'i':
      case 'cite':
        walk(children, { ...style, italic: true }, context);
        break;

      case 'u':
        walk(children, { ...style, underline: true }, context);
        break;

      case 'code':
      case 'kbd':
      case 'samp':
      case 'tt':
        walk(children, { ...style, code: true }, context);
        break;

      case 'a': {
        const href = safeUrl(attrs.href, { allowMailto: true });
        walk(children, href ? { ...style, href } : style, context);
        break;
      }

      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        flush(context);
        const inner: Context = { blocks: [], run: [] };
        walk(children, style, inner);
        flush(inner);
        // Un titre ne garde que son texte ; un éventuel autre bloc (image) est placé après.
        const inlines: Inline[] = [];
        const others: Block[] = [];
        for (const block of inner.blocks) {
          if (block.type === 'paragraph') {
            if (inlines.length > 0) inlines.push({ type: 'break' });
            inlines.push(...block.inlines);
          } else {
            others.push(block);
          }
        }
        if (inlines.length > 0) context.blocks.push({ type: 'heading', level: HEADING_LEVELS[tag], inlines });
        context.blocks.push(...others);
        break;
      }

      case 'blockquote': {
        flush(context);
        const inner: Context = { blocks: [], run: [] };
        walk(children, style, inner);
        flush(inner);
        if (inner.blocks.length > 0) context.blocks.push({ type: 'quote', blocks: inner.blocks });
        break;
      }

      case 'ul':
      case 'ol': {
        flush(context);
        const items: Block[][] = [];
        for (const child of children) {
          if (child.type !== 'element' || child.tag !== 'li') continue;
          const inner: Context = { blocks: [], run: [] };
          walk(child.children, style, inner);
          flush(inner);
          if (inner.blocks.length > 0) items.push(inner.blocks);
        }
        if (items.length > 0) context.blocks.push({ type: 'list', ordered: tag === 'ol', items });
        break;
      }

      case 'pre': {
        flush(context);
        const text = textContent(children).replace(/^\n+|\s+$/g, '');
        if (text.trim() !== '') context.blocks.push({ type: 'code', text });
        break;
      }

      default:
        if (BLOCKISH_TAGS.has(tag)) {
          flush(context);
          walk(children, style, context);
          flush(context);
        } else {
          // Balise inline ou inconnue (span, font, sup…) : on garde son contenu, pas la balise.
          walk(children, style, context);
        }
    }
  }
}

export function parseHtml(html: string | null | undefined): Block[] {
  if (!html) return [];
  const source = html.length > MAX_LENGTH ? html.slice(0, MAX_LENGTH) : html;
  const context: Context = { blocks: [], run: [] };
  walk(buildTree(source), {}, context);
  flush(context);
  return context.blocks.slice(0, MAX_BLOCKS);
}
