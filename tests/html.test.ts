import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseHtml, type Block } from '@/lib/html';

const text = (b: Block | undefined) =>
  b && (b.type === 'paragraph' || b.type === 'heading')
    ? b.inlines.map((i) => (i.type === 'break' ? '\n' : i.text)).join('')
    : '';

test('paragraphes, gras et liens (entités décodées)', () => {
  const blocks = parseHtml('<p>Hello <b>big</b> <a href="https://x.com/a?b=1&amp;c=2">link</a>.</p><p>Two</p>');
  assert.equal(blocks.length, 2);
  assert.equal(text(blocks[0]), 'Hello big link.');
  const first = blocks[0] as Extract<Block, { type: 'paragraph' }>;
  assert.ok(first.inlines.some((i) => i.type === 'text' && i.bold && i.text === 'big'));
  assert.ok(first.inlines.some((i) => i.type === 'text' && i.href === 'https://x.com/a?b=1&c=2'));
});

test('texte brut, titres, retours à la ligne, citations, séparateurs', () => {
  assert.equal(text(parseHtml('Just plain text &amp; more')[0]), 'Just plain text & more');
  const blocks = parseHtml('<h2>Title</h2><p>a<br>b<br/>c</p><hr><blockquote><p>q</p></blockquote>');
  assert.equal(blocks[0].type, 'heading');
  assert.equal(text(blocks[1]), 'a\nb\nc');
  assert.equal(blocks[2].type, 'rule');
  assert.equal(blocks[3].type, 'quote');
});

test('listes (balise </li> implicite), code et contenu mélangé', () => {
  const lists = parseHtml('<ul><li>one</li><li>two <b>x</b></li></ul><ol><li>a<li>b</ol>');
  assert.deepEqual(lists.map((b) => b.type === 'list' && [b.ordered, b.items.length]), [[false, 2], [true, 2]]);
  const code = parseHtml('<pre><code>line1\n  line2 &lt;x&gt;</code></pre>')[0];
  assert.equal(code.type === 'code' && code.text, 'line1\n  line2 <x>');
  assert.deepEqual(parseHtml('<div>before<p>mid</p>after</div>').map(text), ['before', 'mid', 'after']);
});

test('les paragraphes vides sont ignorés', () => {
  assert.equal(parseHtml('<p>one</p>\n\n   \n<p>   </p><p>&nbsp;</p>').length, 1);
  for (const empty of [null, undefined, '', '   ']) assert.equal(parseHtml(empty).length, 0);
});

test('images : http(s) et //hôte seulement', () => {
  const blocks = parseHtml(
    '<img src="https://a.com/i.jpg" alt="pic"><img src="//b.com/j.png"><img src="javascript:x"><img src="data:image/png;base64,AAA">',
  );
  assert.deepEqual(
    blocks.map((b) => b.type === 'image' && b.src),
    ['https://a.com/i.jpg', 'https://b.com/j.png'],
  );
});

test('contenu hostile : script, style, iframe, formulaires et svg disparaissent', () => {
  const blocks = parseHtml(
    '<p>ok</p><script>alert("x")</script><style>p{display:none}</style><iframe src="https://evil"></iframe><form><input value="x"><button>Pay</button></form><svg><text>s</text></svg>',
  );
  assert.equal(blocks.length, 1);
  assert.equal(text(blocks[0]), 'ok');
});

test('contenu hostile : aucun lien dangereux n\'est gardé, le texte reste', () => {
  const blocks = parseHtml(
    '<a href="javascript:alert(1)">click</a> <a href="  JAVASCRIPT:x ">c2</a> <a href="&#106;avascript:alert(1)">c3</a> <a href="data:text/html,x">c4</a> <a href="/rel">c5</a>',
  );
  const first = blocks[0] as Extract<Block, { type: 'paragraph' }>;
  assert.ok(first.inlines.every((i) => i.type !== 'text' || !i.href));
  assert.equal(text(first), 'click c2 c3 c4 c5');
});

test('contenu hostile : attributs ignorés, balises mal formées tolérées', () => {
  const kept = JSON.stringify(parseHtml('<p onclick="x()" style="color:red">hi</p><a href="https://ok.com" onmouseover="x()">l</a>'));
  assert.ok(!kept.includes('onclick') && !kept.includes('onmouseover') && !kept.includes('color:red'));
  const odd = parseHtml('<p>a < b and c > d</p><p>unclosed <b>bold <i>both');
  assert.equal(text(odd[0]), 'a < b and c > d');
  assert.equal(text(odd[1]), 'unclosed bold both');
  assert.equal(text(parseHtml('<!-- c --><!doctype html><?php echo 1 ?><p>x</p></div></span></p>')[0]), 'x');
});

test('limites : imbrication profonde et document énorme', () => {
  assert.ok(parseHtml('<div>'.repeat(5000) + 'deep' + '</div>'.repeat(5000)).length >= 1);
  assert.ok(parseHtml('<p>x</p>'.repeat(100000)).length <= 500);
});
