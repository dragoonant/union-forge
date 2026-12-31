/**
 * Deterministic Mulberry32 PRNG operating purely on a numeric state stored in GameState.rngState.
 */
export function rngNext(rngState: number): { value: number; nextState: number } {
  let t = (rngState + 0x6d2b79f5) | 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

export function rngInt(rngState: number, maxExclusive: number): { value: number; nextState: number } {
  const r = rngNext(rngState);
  return { value: Math.floor(r.value * maxExclusive), nextState: r.nextState };
}

export function rngShuffle<T>(rngState: number, items: readonly T[]): { items: T[]; nextState: number } {
  const arr = items.slice();
  let s = rngState;
  for (let i = arr.length - 1; i > 0; i--) {
    const r = rngInt(s, i + 1);
    s = r.nextState;
    const tmp = arr[i];
    arr[i] = arr[r.value];
    arr[r.value] = tmp;
  }
  return { items: arr, nextState: s };
}
