import type { GameConfig } from "./tune";
import type { Gate, Run, StepResult } from "./types";
import { crestAfter, jumpLift, waveY } from "./waveMath";

const TAU = Math.PI * 2;

export function spawn(run: Run, tune: GameConfig): void {
  const horizon = run.phase + tune.lead;
  let guard = 0;
  while (run.nextPhase < horizon && guard < 6) {
    const color = pickColor(run, tune.colors.length);
    run.gates.push({ phase: run.nextPhase, color, state: "open" });
    const prev = run.nextPhase;
    run.nextPhase = crestAfter(prev, tune.crestGap);
    if (run.nextPhase <= prev) {
      run.nextPhase = prev + TAU;
    }
    guard += 1;
  }
  const keep = run.phase - TAU;
  run.gates = run.gates.filter((gate) => gate.phase > keep);
}

function pickColor(run: Run, count: number): number {
  if (count <= 1) {
    return 0;
  }
  let color = Math.floor(Math.random() * count);
  const last = run.gates[run.gates.length - 1];
  if (last && last.color === color) {
    color = (color + 1) % count;
  }
  return color;
}

export function resolve(run: Run, tune: GameConfig, result: StepResult): void {
  const boatX = tune.viewW * tune.boatXRatio;
  for (const gate of run.gates) {
    if (gate.state !== "open") {
      continue;
    }
    const x = boatX + (gate.phase - run.phase) * tune.pxPerRad;
    if (x > boatX) {
      continue;
    }
    judge(run, tune, gate, result);
    if (run.lives <= 0) {
      return;
    }
  }
}

function judge(run: Run, tune: GameConfig, gate: Gate, result: StepResult): void {
  const mid = tune.viewH * tune.midRatio;
  const crestY = waveY(mid, tune.amplitude, gate.phase);
  const gateY = crestY - tune.jumpHeight * tune.gateLift;
  const boatY = waveY(mid, tune.amplitude, run.phase) - jumpLift(run.jumpLeft, tune.jumpSec, tune.jumpHeight);
  const reached = Math.abs(boatY - gateY) <= tune.hitPx;
  if (reached && run.color === gate.color) {
    gate.state = "clear";
    run.score += 1;
    run.note = "clear";
    run.noteLeft = 0.55;
    result.cleared += 1;
    return;
  }
  gate.state = "fail";
  run.lives -= 1;
  result.failed += 1;
  if (run.lives < 0) {
    run.lives = 0;
  }
  if (reached) {
    run.note = "wrong";
    run.noteLeft = 0.9;
    return;
  }
  run.note = "miss";
  run.noteLeft = 0.9;
}
