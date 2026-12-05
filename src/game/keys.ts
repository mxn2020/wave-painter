export interface KeyActions {
  jump: () => void;
  act: () => void;
  color: (index: number) => void;
  cycle: (dir: number) => void;
}

export function bindKeys(actions: KeyActions): void {
  window.addEventListener("keydown", (ev) => {
    onKey(ev, actions);
  });
}

function onKey(ev: KeyboardEvent, actions: KeyActions): void {
  if (ev.repeat) {
    return;
  }
  if (isJump(ev.code)) {
    ev.preventDefault();
    actions.jump();
    return;
  }
  if (ev.code === "Enter") {
    if (ev.target instanceof HTMLButtonElement) {
      return;
    }
    ev.preventDefault();
    actions.act();
    return;
  }
  if (ev.code === "ArrowRight" || ev.code === "KeyD" || ev.code === "KeyC") {
    ev.preventDefault();
    actions.cycle(1);
    return;
  }
  if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
    ev.preventDefault();
    actions.cycle(-1);
    return;
  }
  const digit = digitIndex(ev.code);
  if (digit >= 0) {
    ev.preventDefault();
    actions.color(digit);
  }
}

function isJump(code: string): boolean {
  return code === "Space" || code === "ArrowUp" || code === "KeyW" || code === "KeyJ";
}

function digitIndex(code: string): number {
  if (code === "Digit1" || code === "Numpad1") {
    return 0;
  }
  if (code === "Digit2" || code === "Numpad2") {
    return 1;
  }
  if (code === "Digit3" || code === "Numpad3") {
    return 2;
  }
  return -1;
}
