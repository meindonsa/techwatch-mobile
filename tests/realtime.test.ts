import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

import {
  PING_INTERVAL_MS,
  RealtimeClient,
  parseMessage,
  reconnectDelay,
  toWebSocketUrl,
  type SocketLike,
} from '@/lib/realtime';

const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

class FakeSocket implements SocketLike {
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  sent: string[] = [];
  closed = false;
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    this.closed = true;
    this.onclose?.();
  }
}

test('reconnectDelay : palier doublé, plafonné à 30 s, avec un peu de hasard', () => {
  assert.equal(reconnectDelay(0, () => 1), 1000);
  assert.equal(reconnectDelay(0, () => 0), 500);
  assert.equal(reconnectDelay(3, () => 1), 8000);
  assert.equal(reconnectDelay(10, () => 1), 30000);
  assert.equal(reconnectDelay(50, () => 0), 15000);
});

test('toWebSocketUrl : http → ws, https → wss, valeurs encodées', () => {
  assert.equal(toWebSocketUrl('https://api.x.com/', 'bo ris', 'a.b/c'), 'wss://api.x.com/ws/bo%20ris?token=a.b%2Fc');
  assert.equal(toWebSocketUrl('http://10.0.2.2:3000', 'b', 't'), 'ws://10.0.2.2:3000/ws/b?token=t');
});

test('parseMessage : JSON objet avec un type, sinon null', () => {
  assert.deepEqual(parseMessage('{"type":"new_articles","feedId":3}'), { type: 'new_articles', feedId: 3 });
  assert.deepEqual(parseMessage('{"type":"pong"}'), { type: 'pong' });
  for (const bad of ['nope', '[]', '{"a":1}', new ArrayBuffer(1)]) assert.equal(parseMessage(bad), null);
});

test('RealtimeClient : connexion, ping, silence, reconnexion, arrêt', async (t: TestContext) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const sockets: FakeSocket[] = [];
  const news: (number | null)[] = [];
  let offline = false;
  const create = (_url: string) => {
    const socket = new FakeSocket();
    sockets.push(socket);
    return socket;
  };
  const client = new RealtimeClient({
    getUrl: async () => {
      if (offline) throw new Error('offline');
      return `ws://x/${sockets.length}`;
    },
    onNewArticles: (id) => news.push(id),
    createSocket: create,
    random: () => 1,
  });

  client.start();
  client.start();
  await flush();
  assert.equal(sockets.length, 1, 'start est idempotent');
  sockets[0].onopen?.();
  sockets[0].onmessage?.({ data: '{"type":"connected","username":"b"}' });
  sockets[0].onmessage?.({ data: '{"type":"new_articles","feedId":9}' });
  assert.deepEqual(news, [9]);

  t.mock.timers.tick(PING_INTERVAL_MS);
  assert.deepEqual(sockets[0].sent, ['{"type":"ping"}']);
  sockets[0].onmessage?.({ data: '{"type":"pong"}' });
  t.mock.timers.tick(PING_INTERVAL_MS);
  t.mock.timers.tick(PING_INTERVAL_MS);
  assert.equal(sockets[0].closed, false, 'encore vivant à 50 s de silence');
  t.mock.timers.tick(PING_INTERVAL_MS);
  assert.equal(sockets[0].closed, true, 'plus de 60 s de silence : fermeture');

  t.mock.timers.tick(999);
  await flush();
  assert.equal(sockets.length, 1);
  t.mock.timers.tick(1);
  await flush();
  assert.equal(sockets.length, 2, 'reconnexion après 1 s');
  sockets[1].onclose?.();
  t.mock.timers.tick(1999);
  await flush();
  assert.equal(sockets.length, 2);
  t.mock.timers.tick(1);
  await flush();
  assert.equal(sockets.length, 3, 'deuxième délai : 2 s');
  sockets[2].onopen?.();
  sockets[2].onclose?.();
  t.mock.timers.tick(1000);
  await flush();
  assert.equal(sockets.length, 4, 'compteur remis à zéro après une ouverture');

  offline = true;
  sockets[3].onclose?.();
  t.mock.timers.tick(1000);
  await flush();
  assert.equal(sockets.length, 4, 'pas de socket hors ligne');
  offline = false;
  t.mock.timers.tick(2000);
  await flush();
  assert.equal(sockets.length, 5, 'reprise');

  const last = sockets[4];
  client.stop();
  assert.equal(last.closed, true);
  last.onclose?.();
  t.mock.timers.tick(60000);
  await flush();
  assert.equal(sockets.length, 5, 'pas de reconnexion après stop');
  assert.equal(client.isRunning, false);
});

test('RealtimeClient : stop pendant la récupération de l\'adresse → aucun socket', async () => {
  const sockets: FakeSocket[] = [];
  let resolveUrl: (url: string) => void = () => {};
  const client = new RealtimeClient({
    getUrl: () => new Promise((resolve) => (resolveUrl = resolve)),
    onNewArticles() {},
    createSocket: () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket;
    },
  });
  client.start();
  client.stop();
  resolveUrl('ws://late');
  await flush();
  assert.equal(sockets.length, 0);
});
