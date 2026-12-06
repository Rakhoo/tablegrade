import { describe, expect, it } from "vitest";
import { CLASS_HUE_COUNT } from "./themes";
import { assignClassHues } from "./subjectColors";

describe("assignClassHues", () => {
  it("gives up to six subjects different hues, also as short forms", () => {
    for (const subjects of [
      ["MA", "MU", "KU", "KULT"],
      ["Mathematik", "Physik", "Informatik", "Chemie", "Biologie", "Sport"],
      ["D", "E", "F", "G", "EK", "PO"],
    ]) {
      const hues = new Set(assignClassHues(subjects).values());
      expect(hues.size).toBe(subjects.length);
    }
  });

  it("treats case and spaces as the same subject", () => {
    const hues = assignClassHues(["Ma", " MA", "Mu"]);
    expect([...hues.keys()]).toEqual(["ma", "mu"]);
  });

  it("uses every hue before it repeats one", () => {
    const subjects = Array.from({ length: 8 }, (_, index) => `Fach ${index}`);
    const uses = Array<number>(CLASS_HUE_COUNT).fill(0);
    for (const hue of assignClassHues(subjects).values()) uses[hue]++;
    expect(Math.min(...uses)).toBe(1);
  });
});
