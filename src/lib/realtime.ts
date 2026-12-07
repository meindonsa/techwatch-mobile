/**
 * Client WebSocket de TechWatch : `wss://…/ws/:username?token=` pousse `new_articles` quand un
 * flux suivi a de nouveaux articles. La classe ne dépend ni de React ni de React Native (le socket
 * et les minuteurs sont injectables) : elle se teste seule.
 *
 *  - reconnexion automatique avec délai croissant (1 s, 2 s, 4 s… jusqu'à 30 s, avec un peu de hasard) ;
 *  - `{"type":"ping"}` toutes les 25 s, et reconnexion si rien n'est reçu depuis 60 s
 *    (une coupure silencieuse ne ferme pas toujours le socket sur mobile).
 */

export interface SocketLike {
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  send(data: string): void;
  close(): void;
}

export interface RealtimeOptions {
  /** Adresse complète, avec un token valide : appelée à chaque (re)connexion. */
  getUrl: () => Promise<string>;
  onNewArticles: (feedId: number | null) => void;
  createSocket?: (url: string) => SocketLike;
  random?: () => number;
  now?: () => number;
}

export const PING_INTERVAL_MS = 25_000;
export const SILENCE_LIMIT_MS = 60_000;
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

/** Délai avant la tentative n° `attempt` (0 = première reconnexion), entre 50 % et 100 % du palier. */
export function reconnectDelay(attempt: number, random: () => number = Math.random): number {
  const step = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return Math.round(step * (0.5 + random() * 0.5));
}

/** Convertit l'adresse de l'API en adresse WebSocket : http → ws, https → wss. */
export function toWebSocketUrl(apiBaseUrl: string, username: string, token: string): string {
  const base = apiBaseUrl.replace(/\/+$/, '').replace(/^http/, 'ws');
  return `${base}/ws/${encodeURIComponent(username)}?token=${encodeURIComponent(token)}`;
}

/** Lit un message du serveur ; `null` pour tout ce qui n'est pas un objet JSON avec un `type`. */
export function parseMessage(data: unknown): { type: string; feedId?: number } | null {
  if (typeof data !== 'string') return null;
  try {
    const value = JSON.parse(data) as unknown;
    if (!value || typeof value !== 'object' || typeof (value as { type?: unknown }).type !== 'string') return null;
    const { type, feedId } = value as { type: string; feedId?: unknown };
    return typeof feedId === 'number' ? { type, feedId } : { type };
  } catch {
    return null;
  }
}

export class RealtimeClient {
  private socket: SocketLike | null = null;
  private running = false;
  /** Change à chaque démarrage et arrêt : une connexion en cours qui n'est plus d'actualité est abandonnée. */
  private generation = 0;
  private attempts = 0;
  private lastReceived = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;

  private readonly options: RealtimeOptions;

  constructor(options: RealtimeOptions) {
    this.options = options;
  }

  get isRunning() {
    return this.running;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.generation += 1;
    this.attempts = 0;
    void this.connect(this.generation);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.generation += 1;
    this.clearTimers();
    const socket = this.socket;
    this.socket = null;
    if (socket) {
      socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null;
      socket.close();
    }
  }

  private async connect(generation: number) {
    let url: string;
    try {
      url = await this.options.getUrl();
    } catch {
      // Pas de réseau, ou token impossible à renouveler : on réessaie plus tard.
      if (generation === this.generation) this.scheduleReconnect();
      return;
    }
    if (generation !== this.generation) return;

    const socket = (this.options.createSocket ?? defaultCreateSocket)(url);
    this.socket = socket;

    socket.onopen = () => {
      if (generation !== this.generation) return;
      this.attempts = 0;
      this.lastReceived = this.now();
      this.startPing(socket);
    };

    socket.onmessage = (event) => {
      if (generation !== this.generation) return;
      this.lastReceived = this.now();
      const message = parseMessage(event.data);
      if (message?.type === 'new_articles') this.options.onNewArticles(message.feedId ?? null);
    };

    socket.onclose = () => {
      if (generation !== this.generation) return;
      this.clearPing();
      this.socket = null;
      this.scheduleReconnect();
    };

    // Une erreur est toujours suivie d'un `close` : la reconnexion se règle là.
    socket.onerror = () => {};
  }

  private startPing(socket: SocketLike) {
    this.clearPing();
    this.pingTimer = setInterval(() => {
      if (this.now() - this.lastReceived > SILENCE_LIMIT_MS) {
        // Connexion morte sans fermeture : on la ferme, `onclose` relance la connexion.
        socket.close();
        return;
      }
      try {
        socket.send('{"type":"ping"}');
      } catch {
        socket.close();
      }
    }, PING_INTERVAL_MS);
  }

  private scheduleReconnect() {
    if (!this.running || this.reconnectTimer) return;
    const delay = reconnectDelay(this.attempts, this.options.random);
    this.attempts += 1;
    const generation = this.generation;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.running && generation === this.generation) void this.connect(generation);
    }, delay);
  }

  private clearPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
  }

  private clearTimers() {
    this.clearPing();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
  }

  private now() {
    return (this.options.now ?? Date.now)();
  }
}

function defaultCreateSocket(url: string): SocketLike {
  return new WebSocket(url) as unknown as SocketLike;
}
