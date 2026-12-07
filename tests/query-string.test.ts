import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readQuery } from '@/lib/query-string';

test('readQuery lit le retour OAuth (scheme personnalisé)', () => {
  assert.deepEqual(readQuery('techwatchmobile://oauth/callback?code=abc123'), { code: 'abc123' });
  assert.deepEqual(readQuery('techwatchmobile://oauth/callback?error=access_denied'), { error: 'access_denied' });
  assert.deepEqual(readQuery('techwatchmobile://oauth/link?link_error=already_linked#x'), { link_error: 'already_linked' });
});

test('readQuery : encodage, absence de paramètres et paramètre invalide', () => {
  assert.deepEqual(readQuery('x://y/link?linked=github&a=b%20c+d'), { linked: 'github', a: 'b c d' });
  assert.deepEqual(readQuery('techwatchmobile://oauth/callback'), {});
  assert.deepEqual(readQuery('x://y?bad=%E0%A4%A&ok=1'), { ok: '1' });
});
