import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeEntities, formatDateTime, stripHtml } from '@/lib/format';

test('decodeEntities : nommées, décimales, hexadécimales, inconnues laissées telles quelles', () => {
  assert.equal(decodeEntities('&amp;&#233;&#x41;&nope;'), '&éA&nope;');
});

test('stripHtml retire les balises et les scripts', () => {
  assert.equal(stripHtml('<p>Hi&nbsp;<b>you</b></p><script>x</script>'), 'Hi you');
  assert.equal(stripHtml(null), '');
});

test('formatDateTime : date invalide ou absente → chaîne vide', () => {
  assert.equal(formatDateTime('nope'), '');
  assert.equal(formatDateTime(null), '');
  assert.match(formatDateTime('2026-12-07T10:30:00Z'), /2026/);
});
