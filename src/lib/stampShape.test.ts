import { describe, expect, it } from "vitest";
import { rowTilt, stampPath, stampTilt } from "./stampShape";

describe("stampTilt", () => {
  it("tilts 1+ left, 3 straight and 6 right", () => {
    expect(stampTilt(0.7)).toBeCloseTo(-5);
    expect(stampTilt(3)).toBe(0);
    expect(stampTilt(6)).toBeCloseTo(5);
  });
});

describe("stampPath", () => {
  it("is the same for a seed and stays inside the view box", () => {
    expect(stampPath(20)).toBe(stampPath(20));
    const numbers = stampPath(37)
      .match(/-?\d+\.\d+/g)!
      .map(Number);
    expect(Math.min(...numbers)).toBeGreaterThan(0.5);
    expect(Math.max(...numbers)).toBeLessThan(23.5);
  });
});

describe("rowTilt", () => {
  it("runs from -5° on the left to +5° on the right", () => {
    expect(rowTilt(0, 4)).toBe(-5);
    expect(rowTilt(3, 4)).toBe(5);
    expect(rowTilt(0, 1)).toBe(0);
  });
});
