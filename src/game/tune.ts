import raw from "../../config/game.json";

export interface ColorPaint {
  id: string;
  label: string;
  hex: string;
  ink: string;
  value: number;
}

export interface GameConfig {
  title: string;
  lives: number;
  colors: ColorPaint[];
  amplitude: number;
  baseSpeed: number;
  speedStep: number;
  maxSpeed: number;
  jumpSec: number;
  jumpHeight: number;
  hitPx: number;
  lead: number;
  firstLead: number;
  crestGap: number;
  pxPerRad: number;
  boatXRatio: number;
  midRatio: number;
  gateLift: number;
  viewW: number;
  viewH: number;
}

interface RawColor {
  id: string;
  label: string;
  hex: string;
  ink: string;
}

interface RawGame {
  title: string;
  lives: number;
  colors: RawColor[];
  amplitude: number;
  baseSpeed: number;
  speedStep: number;
  maxSpeed: number;
  jumpSec: number;
  jumpHeight: number;
  hitPx: number;
  lead: number;
  firstLead: number;
  crestGap: number;
  pxPerRad: number;
  boatXRatio: number;
  midRatio: number;
  gateLift: number;
  viewW: number;
  viewH: number;
}

function hexValue(hex: string): number {
  return Number.parseInt(hex.replace("#", ""), 16);
}

export function readTune(): GameConfig {
  const data = raw as RawGame;
  const colors = data.colors.map((color) => {
    return {
      id: color.id,
      label: color.label,
      hex: color.hex,
      ink: color.ink,
      value: hexValue(color.hex),
    };
  });
  return {
    title: data.title,
    lives: data.lives,
    colors,
    amplitude: data.amplitude,
    baseSpeed: data.baseSpeed,
    speedStep: data.speedStep,
    maxSpeed: data.maxSpeed,
    jumpSec: data.jumpSec,
    jumpHeight: data.jumpHeight,
    hitPx: data.hitPx,
    lead: data.lead,
    firstLead: data.firstLead,
    crestGap: data.crestGap,
    pxPerRad: data.pxPerRad,
    boatXRatio: data.boatXRatio,
    midRatio: data.midRatio,
    gateLift: data.gateLift,
    viewW: data.viewW,
    viewH: data.viewH,
  };
}

export const tune = readTune();
