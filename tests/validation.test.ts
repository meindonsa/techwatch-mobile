import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getPasswordStrength } from '@/lib/password';
import { isSourceUrl, normalizeSourceUrl } from '@/lib/validation';

test('isSourceUrl accepte les adresses de sites, avec ou sans protocole', () => {
  for (const url of ['https://blog.exemple.com/feed', 'blog.exemple.com', 'http://localhost:3000/rss', 'exemple.fr/a?b=1']) {
    assert.ok(isSourceUrl(url), url);
  }
});

test('isSourceUrl refuse le reste', () => {
  for (const url of ['', '   ', 'exemple', 'ftp://exemple.com', 'javascript:alert(1)', 'https://', 'a b.com', 'http://-x.com']) {
    assert.ok(!isSourceUrl(url), url);
  }
});

test('normalizeSourceUrl ajoute https:// quand il manque', () => {
  assert.equal(normalizeSourceUrl(' blog.exemple.com '), 'https://blog.exemple.com');
  assert.equal(normalizeSourceUrl('http://x.com'), 'http://x.com');
});

test('mot de passe : les cinq règles de l\'API', () => {
  assert.equal(getPasswordStrength('Abcdefghij1!').isValid, true);
  for (const weak of ['abcdefghij1!', 'ABCDEFGHIJ1!', 'Abcdefghijk!', 'Abcdefghijk1', 'Abc1!']) {
    assert.equal(getPasswordStrength(weak).isValid, false, weak);
  }
  assert.equal(getPasswordStrength('').score, 0);
});
