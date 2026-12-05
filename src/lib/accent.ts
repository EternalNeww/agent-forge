export const accentVars = [
  "--accent-blue",
  "--accent-raspberry",
  "--accent-ember",
  "--accent-green",
  "--accent-violet",
] as const;

export type AccentVar = (typeof accentVars)[number];

export function accentVar(seed: string): AccentVar {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 33 + seed.charCodeAt(index)) >>> 0;
  }
  return accentVars[hash % accentVars.length] ?? "--accent-blue";
}

export function accentFill(seed: string) {
  return `color-mix(in srgb, var(${accentVar(seed)}) 72%, black)`;
}
