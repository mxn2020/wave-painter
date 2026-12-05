const TAU = Math.PI * 2;
const CREST = Math.PI * 1.5;

export function crestAfter(phase: number, minAhead: number): number {
  const base = phase + minAhead;
  const steps = Math.ceil((base - CREST) / TAU);
  let crest = CREST + steps * TAU;
  if (crest < base) {
    crest += TAU;
  }
  return crest;
}

export function waveY(mid: number, amp: number, phase: number): number {
  return mid + Math.sin(phase) * amp;
}

export function jumpLift(left: number, jumpSec: number, height: number): number {
  if (left <= 0 || jumpSec <= 0) {
    return 0;
  }
  const t = 1 - left / jumpSec;
  const clamped = Math.max(0, Math.min(1, t));
  return Math.sin(clamped * Math.PI) * height;
}
