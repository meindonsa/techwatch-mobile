// Résolution des imports TypeScript pour `node --test` : alias `@/` et imports sans extension.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = path.resolve(import.meta.dirname, '../src');

export async function resolve(specifier, context, nextResolve) {
  let candidate = null;
  if (specifier.startsWith('@/')) {
    candidate = path.join(SRC, specifier.slice(2));
  } else if (specifier.startsWith('.') && !path.extname(specifier) && context.parentURL?.startsWith('file:')) {
    candidate = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (candidate) {
    for (const suffix of ['.ts', '.tsx', '/index.ts']) {
      if (existsSync(candidate + suffix)) return nextResolve(pathToFileURL(candidate + suffix).href, context);
    }
  }
  return nextResolve(specifier, context);
}
