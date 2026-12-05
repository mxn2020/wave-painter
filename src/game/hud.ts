import texts from "../../config/texts_en.json";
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
}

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
  const title = document.createElement("h2");
  const body = document.createElement("p");
  const act = document.createElement("button");
  act.type = "button";
  act.addEventListener("click", () => actions.act());
  panel.append(title, body, act);
  const chips = colorButtons(tune, bar, actions);
  const jump = document.createElement("button");
  jump.type = "button";
  jump.className = "alt";
  jump.textContent = texts.jump;
  jump.addEventListener("click", () => actions.jump());
  bar.append(jump);
  nodes = { score, lives, best, hint, panel, title, body, act, chips };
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
    nodes.act.textContent = texts.start;
  }
  if (run.mode === "over") {
    nodes.title.textContent = texts.over;
    nodes.body.textContent = `${texts.score} ${run.score}. ${texts.best} ${run.best}.`;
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
