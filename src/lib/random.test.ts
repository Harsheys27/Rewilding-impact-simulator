
import { describe, expect, it } from "vitest";
import { createSeededRandom } from "./random";

describe("Seeded random number generator", () => {
  it("produces identical sequences for identical seeds", () => {
    const randomA = createSeededRandom(42);
    const randomB = createSeededRandom(42);

    const sequenceA = Array.from(
      { length: 1000 },
      () => randomA()
    );

    const sequenceB = Array.from(
      { length: 1000 },
      () => randomB()
    );

    expect(sequenceA).toEqual(sequenceB);
  });

  it("produces different sequences for different seeds", () => {
    const randomA = createSeededRandom(42);
    const randomB = createSeededRandom(123);

    const sequenceA = Array.from(
      { length: 100 },
      () => randomA()
    );

    const sequenceB = Array.from(
      { length: 100 },
      () => randomB()
    );

    expect(sequenceA).not.toEqual(sequenceB);
  });

  it("generates values within the interval [0, 1)", () => {
    const random = createSeededRandom(42);

    for (let i = 0; i < 10000; i++) {
      const value = random();

      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("advances the random sequence", () => {
    const random = createSeededRandom(42);

    const values = Array.from(
      { length: 100 },
      () => random()
    );

    expect(new Set(values).size).toBeGreaterThan(1);
  });

  it("maintains independent generator states", () => {
    const randomA = createSeededRandom(42);
    const randomB = createSeededRandom(42);

    const first = randomA();
    const second = randomA();

    expect(randomB()).toBe(first);
    expect(randomB()).toBe(second);
  });

  it("accepts zero as a valid seed", () => {
    expect(() => createSeededRandom(0)).not.toThrow();
  });

  it("accepts the maximum unsigned 32-bit seed", () => {
    expect(() =>
      createSeededRandom(4294967295)
    ).not.toThrow();
  });

  it.each([
    -1,
    1.5,
    NaN,
    Infinity,
    -Infinity,
    4294967296,
  ])("rejects invalid seed %s", (seed) => {
    expect(() => createSeededRandom(seed)).toThrow(
      RangeError
    );
  });
});
