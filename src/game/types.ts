export type Mode = "ready" | "play" | "over";

export type Note = "" | "wrong" | "miss" | "clear";

export interface Gate {
  phase: number;
  color: number;
  state: "open" | "clear" | "fail";
}

export interface Sample {
  phase: number;
  color: number;
  lift: number;
}

export interface Run {
  mode: Mode;
  phase: number;
  color: number;
  lives: number;
  score: number;
  best: number;
  jumpLeft: number;
  gates: Gate[];
  nextPhase: number;
  note: Note;
  noteLeft: number;
  samples: Sample[];
  mark: number;
}

export interface StepResult {
  cleared: number;
  failed: number;
  ended: boolean;
}
