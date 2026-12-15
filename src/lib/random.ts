
/**
 * Deterministic pseudorandom number generator.
 *
 * Algorithm: Mulberry32
 *
 * Identical seeds produce identical random sequences.
 * Intended for computational simulations, not cryptography.
 */

export type RandomGenerator = () => number;

export function createSeededRandom(
  seed: number
): RandomGenerator {
  if (
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 0xffffffff
  ) {
    throw new RangeError(
      "Seed must be an unsigned 32-bit integer."
    );
  }

  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;

    let t = state;

    t = Math.imul(t ^ (t >>> 15), t | 1);

    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return (
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  };
}
