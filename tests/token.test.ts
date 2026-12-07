import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isTokenExpired } from '@/lib/token';

const NOW = 1_000_000_000_000;
const jwt = (exp: unknown) => `h.${Buffer.from(JSON.stringify({ exp })).toString('base64url')}.s`;

test('isTokenExpired : valide, bientôt expiré, expiré', () => {
  assert.equal(isTokenExpired(jwt(NOW / 1000 + 600), 10, NOW), false);
  assert.equal(isTokenExpired(jwt(NOW / 1000 + 5), 10, NOW), true);
  assert.equal(isTokenExpired(jwt(NOW / 1000 - 1), 10, NOW), true);
});

test('isTokenExpired : un token illisible compte comme expiré', () => {
  for (const token of ['garbage', 'a.b', '', jwt('x'), jwt(undefined)]) assert.equal(isTokenExpired(token, 10, NOW), true);
});
