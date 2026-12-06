import { tune } from "./tune";

export function starsFor(score: number): number {
  return tune.stars.filter((need) => score >= need).length;
}
