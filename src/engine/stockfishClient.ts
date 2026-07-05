import type { EvalResult } from '../types';

type InfoListener = (info: Partial<EvalResult> & { raw: string }) => void;

/**
 * Thin UCI wrapper around the Stockfish web worker. Only one search runs at a
 * time; callers must await go()/goBestMove() before issuing another command.
 */
export class StockfishClient {
  private worker: Worker;
  private ready: Promise<void>;
  private resolveReady!: () => void;
  private queue: Promise<unknown> = Promise.resolve();

  constructor() {
    this.worker = new Worker('/engine/stockfish.js');
    this.ready = new Promise((resolve) => {
      this.resolveReady = resolve;
    });
    this.worker.onmessage = (e: MessageEvent<string>) => {
      if (e.data === 'uciok') this.send('isready');
      if (e.data === 'readyok') this.resolveReady();
    };
    this.send('uci');
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  async init() {
    await this.ready;
  }

  async setSkill(skillLevel: number, limitStrength: boolean, elo?: number) {
    await this.ready;
    this.send(`setoption name Skill Level value ${skillLevel}`);
    this.send(`setoption name UCI_LimitStrength value ${limitStrength}`);
    if (limitStrength && elo) {
      this.send(`setoption name UCI_Elo value ${elo}`);
    }
  }

  private runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.queue.then(fn, fn);
    this.queue = result.catch(() => undefined);
    return result;
  }

  /** Run a search on a position and resolve with the best move + evaluation. */
  goBestMove(
    fen: string,
    opts: { moveTimeMs?: number; depth?: number },
    onInfo?: InfoListener
  ): Promise<EvalResult> {
    return this.runExclusive(async () => {
      await this.ready;
      return new Promise<EvalResult>((resolve) => {
        let best: EvalResult = { cp: 0, pvUci: [], depth: 0 };

        const handler = (e: MessageEvent<string>) => {
          const line = e.data;
          if (line.startsWith('info') && line.includes('score')) {
            const parsed = parseInfoLine(line);
            if (parsed) {
              best = { ...best, ...parsed };
              onInfo?.({ ...parsed, raw: line });
            }
          } else if (line.startsWith('bestmove')) {
            const parts = line.split(' ');
            best.bestMoveUci = parts[1];
            this.worker.removeEventListener('message', handler);
            resolve(best);
          }
        };
        this.worker.addEventListener('message', handler);

        this.send(`position fen ${fen}`);
        if (opts.depth) {
          this.send(`go depth ${opts.depth}`);
        } else {
          this.send(`go movetime ${opts.moveTimeMs ?? 500}`);
        }
      });
    });
  }

  stop() {
    this.send('stop');
  }

  destroy() {
    this.worker.terminate();
  }
}

function parseInfoLine(line: string): Partial<EvalResult> | null {
  const tokens = line.split(' ');
  const result: Partial<EvalResult> = { pvUci: [] };
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === 'depth') result.depth = Number(tokens[i + 1]);
    if (tokens[i] === 'score' && tokens[i + 1] === 'cp') {
      result.cp = Number(tokens[i + 2]);
      result.mate = undefined;
    }
    if (tokens[i] === 'score' && tokens[i + 1] === 'mate') {
      result.mate = Number(tokens[i + 2]);
      result.cp = result.mate > 0 ? 10000 - result.mate : -10000 - result.mate;
    }
    if (tokens[i] === 'pv') {
      result.pvUci = tokens.slice(i + 1);
      result.bestMoveUci = result.pvUci[0];
      break;
    }
  }
  if (result.cp === undefined) return null;
  return result;
}
