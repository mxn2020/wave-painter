import { resolve, spawn } from "./rules";
import type { GameConfig } from "./tune";
import type { Run, StepResult } from "./types";
import { crestAfter, jumpLift } from "./waveMath";

export function createRun(best: number, tune: GameConfig): Run {
  return {
    mode: "ready",
    phase: 0,
    color: 0,
    lives: tune.lives,
    score: 0,
    best,
    jumpLeft: 0,
    gates: [],
    nextPhase: 0,
    note: "",
    noteLeft: 0,
    samples: [],
    mark: 0,
  };
}

export function beginRun(run: Run, tune: GameConfig): void {
  if (run.mode !== "ready") {
    return;
  }
  run.mode = "play";
  run.lives = tune.lives;
  run.score = 0;
  run.jumpLeft = 0;
  run.gates = [];
  run.nextPhase = crestAfter(run.phase, tune.firstLead);
  run.note = "";
  run.noteLeft = 0;
}

export function restartRun(run: Run, tune: GameConfig): void {
  const best = Math.max(run.best, run.score);
  const phase = run.phase;
  const next = createRun(best, tune);
  next.mode = "play";
  next.phase = phase;
  next.mark = phase;
  next.nextPhase = crestAfter(phase, tune.firstLead);
  Object.assign(run, next);
}

export function setColor(run: Run, index: number, count: number): void {
  if (run.mode === "over") {
    return;
  }
  if (index < 0 || index >= count) {
    return;
  }
  run.color = index;
}

export function cycleColor(run: Run, count: number, dir: number): void {
  if (run.mode === "over" || count <= 0) {
    return;
  }
  const step = dir >= 0 ? 1 : count - 1;
  run.color = (run.color + step) % count;
}

export function tryJump(run: Run, jumpSec: number): boolean {
  if (run.mode !== "play" || run.jumpLeft > 0) {
    return false;
  }
  run.jumpLeft = jumpSec;
  return true;
}

export function stepRun(run: Run, tune: GameConfig, dt: number): StepResult {
  const result = blank();
  if (run.mode === "over") {
    return result;
  }
  run.noteLeft = Math.max(0, run.noteLeft - dt);
  const cruise = run.mode === "ready" ? tune.baseSpeed * 0.35 : speedOf(run, tune);
  run.phase += cruise * dt;
  if (run.mode === "play") {
    run.jumpLeft = Math.max(0, run.jumpLeft - dt);
    spawn(run, tune);
    resolve(run, tune, result);
  }
  remember(run, tune);
  if (run.score > run.best) {
    run.best = run.score;
  }
  if (run.mode === "play" && run.lives <= 0) {
    run.lives = 0;
    run.mode = "over";
    result.ended = true;
  }
  return result;
}

function blank(): StepResult {
  return { cleared: 0, failed: 0, ended: false };
}

function speedOf(run: Run, tune: GameConfig): number {
  return Math.min(tune.maxSpeed, tune.baseSpeed + run.score * tune.speedStep);
}

function remember(run: Run, tune: GameConfig): void {
  if (run.phase - run.mark < 0.16) {
    return;
  }
  run.mark = run.phase;
  const lift = jumpLift(run.jumpLeft, tune.jumpSec, tune.jumpHeight);
  run.samples.push({ phase: run.phase, color: run.color, lift });
  const minPhase = run.phase - tune.viewW / tune.pxPerRad - 1;
  run.samples = run.samples.filter((item) => item.phase >= minPhase);
}
