import { chooseAiAction } from './decider';
import type { AiDifficulty } from './decider';
import type { AiWorkerRequest, AiWorkerResponse } from './worker';
import type { Action, GameState, Seat } from '../engine';

export { chooseAiAction, evaluateState } from './decider';
export type { AiDifficulty } from './decider';

let workerInstance: Worker | null = null;
let nextReqId = 1;
const inflight = new Map<number, { resolve: (a: Action) => void; reject: (e: Error) => void }>();

function ensureWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    workerInstance.onmessage = (ev: MessageEvent<AiWorkerResponse>) => {
      const { reqId, action, error } = ev.data;
      const entry = inflight.get(reqId);
      if (!entry) return;
      inflight.delete(reqId);
      if (error || !action) entry.reject(new Error(error || 'AI worker returned empty action'));
      else entry.resolve(action);
    };
    workerInstance.onerror = ev => {
      for (const [, entry] of inflight) {
        entry.reject(new Error(`AI worker error: ${ev.message}`));
      }
      inflight.clear();
    };
  }
  return workerInstance;
}

export function requestAiAction(state: GameState, seat: Seat, difficulty: AiDifficulty): Promise<Action> {
  const w = ensureWorker();
  if (!w) {
    return Promise.resolve(chooseAiAction(state, seat, difficulty));
  }
  return new Promise<Action>((resolve, reject) => {
    const reqId = nextReqId++;
    inflight.set(reqId, { resolve, reject });
    const req: AiWorkerRequest = { reqId, state, seat, difficulty };
    w.postMessage(req);
  });
}
