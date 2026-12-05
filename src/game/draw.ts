import Phaser from "phaser";
import type { GameConfig } from "./tune";
import type { Gate, Run } from "./types";
import { jumpLift, waveY } from "./waveMath";

const SKY = [0x071422, 0x0b2340, 0x123456, 0x1b4f72];

const STARS: ReadonlyArray<readonly [number, number, number]> = [
  [0.12, 0.08, 1.5],
  [0.28, 0.14, 1.2],
  [0.46, 0.06, 1.8],
  [0.63, 0.16, 1.3],
  [0.78, 0.09, 1.6],
  [0.9, 0.18, 1.1],
  [0.18, 0.22, 1.4],
  [0.84, 0.25, 1.7],
];

export function paint(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, time: number): void {
  gfx.clear();
  paintSky(gfx, tune, time);
  const boatX = tune.viewW * tune.boatXRatio;
  const mid = tune.viewH * tune.midRatio;
  paintSea(gfx, run, tune, boatX, mid);
  paintTrail(gfx, run, tune, boatX, mid);
  strokeWave(gfx, run, tune, boatX, mid);
  paintCrest(gfx, tune, mid);
  paintGates(gfx, run, tune, boatX, mid);
  paintBoat(gfx, run, tune, boatX, mid);
}

function paintSky(gfx: Phaser.GameObjects.Graphics, tune: GameConfig, time: number): void {
  const band = tune.viewH / SKY.length;
  let i = 0;
  for (const color of SKY) {
    gfx.fillStyle(color, 1);
    gfx.fillRect(0, band * i, tune.viewW, band + 1);
    i += 1;
  }
  let s = 0;
  for (const star of STARS) {
    const alpha = 0.35 + 0.4 * Math.sin(time * 2 + s);
    gfx.fillStyle(0xffffff, alpha);
    gfx.fillCircle(star[0] * tune.viewW, star[1] * tune.viewH, star[2]);
    s += 1;
  }
}

function paintSea(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, boatX: number, mid: number): void {
  gfx.fillStyle(0x08344a, 1);
  gfx.beginPath();
  gfx.moveTo(0, tune.viewH);
  let x = 0;
  while (x <= tune.viewW) {
    gfx.lineTo(x, waveY(mid, tune.amplitude, run.phase + (x - boatX) / tune.pxPerRad));
    x += 8;
  }
  gfx.lineTo(tune.viewW, tune.viewH);
  gfx.closePath();
  gfx.fillPath();
}

function strokeWave(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, boatX: number, mid: number): void {
  const color = tune.colors[run.color]?.value ?? 0xffffff;
  gfx.lineStyle(6, color, 0.95);
  traceWave(gfx, run.phase, tune, boatX, mid, 0);
  gfx.lineStyle(2, 0xffffff, 0.75);
  traceWave(gfx, run.phase, tune, boatX, mid, -3);
}

function traceWave(gfx: Phaser.GameObjects.Graphics, phase: number, tune: GameConfig, boatX: number, mid: number, dy: number): void {
  gfx.beginPath();
  let x = 0;
  while (x <= tune.viewW) {
    const y = waveY(mid, tune.amplitude, phase + (x - boatX) / tune.pxPerRad) + dy;
    if (x === 0) {
      gfx.moveTo(x, y);
    } else {
      gfx.lineTo(x, y);
    }
    x += 8;
  }
  gfx.strokePath();
}

function paintCrest(gfx: Phaser.GameObjects.Graphics, tune: GameConfig, mid: number): void {
  const y = mid - tune.amplitude;
  gfx.lineStyle(1, 0xffffff, 0.18);
  gfx.beginPath();
  gfx.moveTo(0, y);
  gfx.lineTo(tune.viewW, y);
  gfx.strokePath();
}

function paintTrail(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, boatX: number, mid: number): void {
  for (const sample of run.samples) {
    const x = boatX + (sample.phase - run.phase) * tune.pxPerRad;
    const color = tune.colors[sample.color]?.value ?? 0xffffff;
    const y = waveY(mid, tune.amplitude, sample.phase) - sample.lift;
    gfx.fillStyle(color, 0.9);
    gfx.fillCircle(x, y, 4);
  }
}

function paintGates(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, boatX: number, mid: number): void {
  if (run.mode === "ready") {
    return;
  }
  for (const gate of run.gates) {
    const x = boatX + (gate.phase - run.phase) * tune.pxPerRad;
    if (x < -40 || x > tune.viewW + 40) {
      continue;
    }
    paintGate(gfx, tune, gate, x, mid);
  }
}

function paintGate(gfx: Phaser.GameObjects.Graphics, tune: GameConfig, gate: Gate, x: number, mid: number): void {
  const crestY = waveY(mid, tune.amplitude, gate.phase);
  const y = crestY - tune.jumpHeight * tune.gateLift;
  const color = tune.colors[gate.color]?.value ?? 0xffffff;
  const alpha = gate.state === "open" ? 1 : 0.45;
  gfx.lineStyle(6, color, alpha);
  gfx.beginPath();
  gfx.moveTo(x - 20, y + 26);
  gfx.lineTo(x - 20, y);
  gfx.lineTo(x + 20, y);
  gfx.lineTo(x + 20, y + 26);
  gfx.strokePath();
  paintMark(gfx, x, y - 2, gate.color);
  if (gate.state === "fail") {
    gfx.lineStyle(3, 0xb61537, 1);
    gfx.beginPath();
    gfx.moveTo(x - 8, y - 8);
    gfx.lineTo(x + 8, y + 8);
    gfx.moveTo(x + 8, y - 8);
    gfx.lineTo(x - 8, y + 8);
    gfx.strokePath();
  }
}

function paintBoat(gfx: Phaser.GameObjects.Graphics, run: Run, tune: GameConfig, boatX: number, mid: number): void {
  const lift = jumpLift(run.jumpLeft, tune.jumpSec, tune.jumpHeight);
  const y = waveY(mid, tune.amplitude, run.phase) - lift;
  const color = tune.colors[run.color]?.value ?? 0xffffff;
  gfx.fillStyle(0x071422, 0.28);
  gfx.fillEllipse(boatX, y + 16, 40, 8);
  gfx.fillStyle(color, 1);
  gfx.fillTriangle(boatX - 28, y, boatX + 20, y - 7, boatX + 16, y + 12);
  gfx.fillTriangle(boatX - 28, y, boatX + 16, y + 12, boatX - 8, y + 12);
  gfx.fillRect(boatX - 2, y - 22, 3, 22);
  gfx.fillStyle(0xffffff, 1);
  gfx.fillCircle(boatX + 18, y - 8, 8);
  paintMark(gfx, boatX + 18, y - 8, run.color);
  gfx.lineStyle(1, 0xffffff, 0.28);
  gfx.beginPath();
  gfx.moveTo(boatX, y - 70);
  gfx.lineTo(boatX, y + 36);
  gfx.strokePath();
}

function paintMark(gfx: Phaser.GameObjects.Graphics, x: number, y: number, kind: number): void {
  gfx.fillStyle(0x121a2b, 0.92);
  if (kind === 1) {
    gfx.fillTriangle(x, y - 6, x - 7, y + 5, x + 7, y + 5);
    return;
  }
  if (kind === 2) {
    gfx.fillRect(x - 5, y - 5, 10, 10);
    return;
  }
  gfx.fillCircle(x, y, 5);
}
