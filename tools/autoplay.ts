// Headless auto-play: npm run sim. Bots of different skill play 60 s runs and report the star spread. Not part of the build.
import { beginRun, createRun, setColor, stepRun, tryJump } from "../src/game/model";
import { starsFor } from "../src/game/stars";
import { tune } from "../src/game/tune";

let seed = 11;
const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = (): number => (rnd() + rnd() + rnd() - 1.5) * 2;

/** sd: timing error in seconds; slip: chance to forget the color change. */
function play(sd: number, slip: number, secs: number): { score: number; stars: number } {
  const run = createRun(0, tune);
  beginRun(run, tune);
  const dt = 1 / 60;
  const planned = new Map<object, number>();
  for (let t = 0; t < secs && run.mode === "play"; t += dt) {
    const gate = run.gates.find((g) => g.state === "open");
    if (gate) {
      if (!planned.has(gate)) planned.set(gate, gauss() * sd);
      const speed = Math.min(tune.maxSpeed, tune.baseSpeed + run.score * tune.speedStep);
      const eta = (gate.phase - run.phase) / speed;
      if (eta < tune.jumpSec * 0.9 && run.color !== gate.color && rnd() >= slip) setColor(run, gate.color, tune.colors.length);
      if (eta <= tune.jumpSec * 0.5 + (planned.get(gate) ?? 0)) tryJump(run, tune.jumpSec);
    }
    stepRun(run, tune, dt);
  }
  return { score: run.score, stars: starsFor(run.score) };
}

for (const [name, sd, slip] of [["sharp", 0.05, 0.02], ["average", 0.11, 0.12], ["sloppy", 0.17, 0.25]] as const) {
  const rs = Array.from({ length: 200 }, () => play(sd, slip, 60));
  const avg = rs.reduce((a, r) => a + r.score, 0) / rs.length;
  const pct = (n: number): string => `${Math.round((rs.filter((r) => r.stars >= n).length / rs.length) * 100)}%`;
  console.log(`${name.padEnd(8)} avg gates ${avg.toFixed(1)}  1+ stars ${pct(1)}  2+ ${pct(2)}  3 ${pct(3)}`);
}
