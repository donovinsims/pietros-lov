import { describe, expect, test } from "bun:test";
import { CATEGORIES } from "@/ios/data";
import { mapMenuCategory } from "./menu-categories";

describe("mapMenuCategory", () => {
  test("preserves the seeded party-tray category", () => {
    expect(mapMenuCategory("Family / Party Trays")).toBe("Family / Party Trays");
    expect(CATEGORIES).toContain("Family / Party Trays");
  });
});
