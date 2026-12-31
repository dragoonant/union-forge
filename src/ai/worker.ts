import { chooseAiAction } from './decider';
import type { AiDifficulty } from './decider';
import type { Action, GameState, Seat } from '../engine';

export interface AiWorkerRequest {
  reqId: number;
  state: GameState;
  seat: Seat;
  difficulty: AiDifficulty;
}

export interface AiWorkerResponse {
  reqId: number;
  action?: Action;
  error?: string;
}

self.onmessage = (ev: MessageEvent<AiWorkerRequest>) => {
  const { reqId, state, seat, difficulty } = ev.data;
  try {
    const action = chooseAiAction(state, seat, difficulty);
    const resp: AiWorkerResponse = { reqId, action };
    self.postMessage(resp);
  } catch (err) {
    const resp: AiWorkerResponse = {
      reqId,
      error: err instanceof Error ? err.message : String(err),
    };
    self.postMessage(resp);
  }
};
