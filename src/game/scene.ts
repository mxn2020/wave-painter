import Phaser from "phaser";
import { blip, unlock } from "../audio/tones";
import { paint } from "./draw";
import { mountHud, paintHud } from "./hud";
import { bindKeys } from "./keys";
import { beginRun, createRun, cycleColor, restartRun, setColor, stepRun, tryJump } from "./model";
import shell from "@geenius/shell";
import { track } from "../platform/analytics";
import { starsFor } from "./stars";
import { loadSave, saveBest } from "../save/save";
import { tune } from "./tune";
import type { Run } from "./types";

export class PlayScene extends Phaser.Scene {
  private run: Run = createRun(0, tune);
  private gfx: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super("play");
  }

  create(): void {
    this.gfx = this.add.graphics();
    this.run = createRun(loadSave().best, tune);
    const count = tune.colors.length;
    mountHud(tune, {
      color: (index) => setColor(this.run, index, count),
      jump: () => this.doJump(),
      act: () => this.primary(),
    });
    bindKeys({
      jump: () => this.doJump(),
      act: () => this.onAct(),
      color: (index) => setColor(this.run, index, count),
      cycle: (dir) => cycleColor(this.run, count, dir),
    });
    this.input.on("pointerdown", () => this.onPointer());
    window.addEventListener("pagehide", () => saveBest(this.run.best));
    document.addEventListener("visibilitychange", () => this.onHide());
    paintHud(this.run);
  }

  update(time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    const result = stepRun(this.run, tune, dt);
    this.react(result.cleared, result.failed, result.ended);
    if (this.gfx) {
      paint(this.gfx, this.run, tune, time / 1000);
    }
    paintHud(this.run);
  }

  private onHide(): void {
    if (document.hidden) {
      saveBest(this.run.best);
    }
  }

  private onPointer(): void {
    if (this.run.mode === "play") {
      this.doJump();
      return;
    }
    this.primary();
  }

  private onAct(): void {
    if (this.run.mode === "play") {
      this.doJump();
      return;
    }
    this.primary();
  }

  private primary(): void {
    unlock();
    if (this.run.mode === "ready") {
      beginRun(this.run, tune);
      this.started(false);
      return;
    }
    if (this.run.mode === "over") {
      restartRun(this.run, tune);
      this.started(true);
    }
  }

  private started(again: boolean): void {
    shell.gameplay.start();
    track("level_start", { level: 1, again });
  }

  private doJump(): void {
    unlock();
    if (this.run.mode !== "play") {
      this.primary();
      return;
    }
    if (tryJump(this.run, tune.jumpSec)) {
      blip(540, 70, 0.04);
    }
  }

  private react(cleared: number, failed: number, ended: boolean): void {
    if (cleared > 0) {
      blip(680, 90, 0.05);
      saveBest(this.run.best);
    }
    if (failed > 0) {
      blip(160, 150, 0.06);
      this.cameras.main.shake(90, 0.004);
    }
    if (ended) {
      blip(90, 280, 0.07);
      saveBest(this.run.best);
      shell.gameplay.stop();
      const stars = starsFor(this.run.score);
      track(stars > 0 ? "level_complete" : "level_fail", { level: 1, score: this.run.score, stars });
      track("best_score", { value: this.run.best });
    }
  }
}
