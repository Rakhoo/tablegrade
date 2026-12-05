import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, toThemeId } from "./themes";

describe("toThemeId", () => {
  it("keeps current themes", () => {
    expect(toThemeId("sepia")).toBe("sepia");
  });

  it("maps former themes to the nearest current one", () => {
    expect(toThemeId("lavender")).toBe("violet");
    expect(toThemeId("stamp")).toBe("royal");
  });

  it("falls back to the default theme", () => {
    expect(toThemeId("unknown")).toBe(DEFAULT_THEME);
    expect(toThemeId("toString")).toBe(DEFAULT_THEME);
  });
});
