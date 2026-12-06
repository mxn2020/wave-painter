import texts from "../../config/texts_en.json";
import { isMuted, toggleMute } from "../audio/tones";
import { starsFor } from "./stars";
import { tune as cfg } from "./tune";
import type { GameConfig } from "./tune";
import type { Run } from "./types";

interface Actions {
  color: (index: number) => void;
  jump: () => void;
  act: () => void;
}

interface Nodes {
  score: HTMLElement;
  lives: HTMLElement;
  best: HTMLElement;
  hint: HTMLElement;
  panel: HTMLElement;
  title: HTMLElement;
  body: HTMLElement;
  act: HTMLButtonElement;
  chips: HTMLButtonElement[];
  steps: HTMLOListElement;
  stars: HTMLElement;
  mute: HTMLButtonElement;
}

let playSince = 0;
let lastMode = "";

let nodes: Nodes | null = null;

export function mountHud(tune: GameConfig, actions: Actions): void {
  const top = must("#top");
  const bar = must("#bar");
  const panel = must("#panel");
  const hint = must("#hint");
  top.replaceChildren();
  bar.replaceChildren();
  panel.replaceChildren();
  const score = pill(top);
  const lives = pill(top);
  const best = pill(top);
  const mute = document.createElement("button");
  mute.type = "button";
  mute.id = "mute";
  mute.setAttribute("aria-label", texts.sound);
  mute.addEventListener("click", () => {
    toggleMute();
    mute.textContent = isMuted() ? "\u{1F507}" : "\u{1F50A}";
  });
  mute.textContent = isMuted() ? "\u{1F507}" : "\u{1F50A}";
  top.append(mute);
  const title = document.createElement("h2");
  const body = document.createElement("p");
  const act = document.createElement("button");
  act.type = "button";
  act.addEventListener("click", () => actions.act());
  const steps = document.createElement("ol");
  for (const line of [texts.step1, texts.step2, texts.step3]) {
    const li = document.createElement("li");
    li.textContent = line;
    steps.append(li);
  }
  const stars = document.createElement("p");
  stars.id = "end-stars";
  panel.append(title, body, stars, steps, act);
  const chips = colorButtons(tune, bar, actions);
  const jump = document.createElement("button");
  jump.type = "button";
  jump.className = "alt";
  jump.textContent = texts.jump;
  jump.addEventListener("click", () => actions.jump());
  bar.append(jump);
  nodes = { score, lives, best, hint, panel, title, body, act, chips, steps, stars, mute };
}

function colorButtons(tune: GameConfig, bar: HTMLElement, actions: Actions): HTMLButtonElement[] {
  const chips: HTMLButtonElement[] = [];
  let index = 0;
  for (const color of tune.colors) {
    const button = document.createElement("button");
    const picked = index;
    button.type = "button";
    button.textContent = color.label;
    button.style.background = color.hex;
    button.style.color = color.ink;
    button.addEventListener("click", () => actions.color(picked));
    chips.push(button);
    bar.append(button);
    index += 1;
  }
  return chips;
}

export function paintHud(run: Run): void {
  if (!nodes) {
    return;
  }
  nodes.score.textContent = `${texts.score} ${run.score}`;
  nodes.lives.textContent = `${texts.lives} ${Math.max(0, run.lives)}`;
  nodes.best.textContent = `${texts.best} ${run.best}`;
  nodes.lives.classList.toggle("flash", run.mode === "play" && run.lives === 1);
  const tone = hintTone(run);
  if (run.mode !== lastMode) {
    playSince = performance.now();
    lastMode = run.mode;
  }
  const quiet = run.mode !== "play" || (!tone.bad && !tone.good && performance.now() - playSince > cfg.hintMs);
  nodes.hint.classList.toggle("quiet", quiet);
  nodes.hint.textContent = tone.text;
  nodes.hint.classList.toggle("bad", tone.bad);
  nodes.hint.classList.toggle("good", tone.good);
  let i = 0;
  for (const chip of nodes.chips) {
    chip.classList.toggle("on", i === run.color);
    i += 1;
  }
  nodes.panel.hidden = run.mode === "play";
  if (run.mode === "ready") {
    nodes.title.textContent = texts.title;
    nodes.body.textContent = texts.blurb;
    nodes.steps.hidden = false;
    nodes.stars.textContent = "";
    nodes.act.textContent = texts.start;
  }
  if (run.mode === "over") {
    nodes.title.textContent = texts.over;
    nodes.body.textContent = `${texts.score} ${run.score} \u00b7 ${texts.best} ${run.best}`;
    nodes.steps.hidden = true;
    const n = starsFor(run.score);
    nodes.stars.textContent = "\u2605".repeat(n) + "\u2606".repeat(cfg.stars.length - n);
    nodes.act.textContent = texts.again;
  }
}

function hintTone(run: Run): { text: string; bad: boolean; good: boolean } {
  if (run.mode === "ready") {
    return { text: texts.hintReady, bad: false, good: false };
  }
  if (run.mode === "over") {
    return { text: texts.hintOver, bad: false, good: false };
  }
  if (run.note === "wrong" && run.noteLeft > 0) {
    return { text: texts.wrong, bad: true, good: false };
  }
  if (run.note === "miss" && run.noteLeft > 0) {
    return { text: texts.miss, bad: true, good: false };
  }
  if (run.note === "clear" && run.noteLeft > 0) {
    return { text: texts.clear, bad: false, good: true };
  }
  return { text: texts.hintPlay, bad: false, good: false };
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}

function pill(parent: HTMLElement): HTMLElement {
  const span = document.createElement("span");
  parent.append(span);
  return span;
}
