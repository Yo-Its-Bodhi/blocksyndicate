export function nextSeed(seed: number): number {
  let x = seed | 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return x >>> 0;
}

export function random(seed: number): [number, number] {
  const next = nextSeed(seed || 1);
  return [next / 4294967296, next];
}

export function pick<T>(items: readonly T[], seed: number): [T, number] {
  const [value, next] = random(seed);
  return [items[Math.floor(value * items.length)]!, next];
}
