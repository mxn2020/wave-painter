let ctx: AudioContext | null = null;
let muted = localStorage.getItem("wave-painter-mute") === "1";

export function isMuted(): boolean {
  return muted;
}

export function toggleMute(): boolean {
  muted = !muted;
  localStorage.setItem("wave-painter-mute", muted ? "1" : "0");
  return muted;
}

function audio(): AudioContext | null {
  if (ctx) {
    return ctx;
  }
  const Ctx = window.AudioContext;
  if (!Ctx) {
    return null;
  }
  ctx = new Ctx();
  return ctx;
}

export function unlock(): void {
  const ac = audio();
  if (!ac) {
    return;
  }
  if (ac.state === "suspended") {
    void ac.resume();
  }
}

export function suspend(): void {
  if (!ctx) {
    return;
  }
  if (ctx.state === "running") {
    void ctx.suspend();
  }
}

export function blip(freq: number, ms: number, gain: number): void {
  const ac = audio();
  if (muted || !ac || ac.state !== "running") {
    return;
  }
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.frequency.value = freq;
  amp.gain.value = gain;
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start();
  const stopAt = ac.currentTime + ms / 1000;
  amp.gain.exponentialRampToValueAtTime(0.0001, stopAt);
  osc.stop(stopAt);
}
