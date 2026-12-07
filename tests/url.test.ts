import assert from 'node:assert/strict';
import { test } from 'node:test';

import { safeUrl } from '@/lib/url';

test('safeUrl accepte http(s) et refuse les schémas dangereux', () => {
  assert.equal(safeUrl('https://a.com/x'), 'https://a.com/x');
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('data:text/html,x'), null);
  assert.equal(safeUrl('intent://x'), null);
});

test('safeUrl refuse les adresses vides ou relatives', () => {
  for (const value of ['/relative', '', null, undefined, 'https://']) assert.equal(safeUrl(value), null);
});

test('safeUrl : adresses sans protocole et mailto seulement sur demande', () => {
  assert.equal(safeUrl('//cdn.x.com/i.png', { protocolRelative: true }), 'https://cdn.x.com/i.png');
  assert.equal(safeUrl('//cdn.x.com/i.png'), null);
  assert.equal(safeUrl('mailto:a@b.co', { allowMailto: true }), 'mailto:a@b.co');
  assert.equal(safeUrl('mailto:a@b.co'), null);
});
