import { describe, expect, test } from "bun:test";
import { findMenuItem } from "./menu-items";

describe("findMenuItem", () => {
  test("does not substitute a different item for an unknown id", () => {
    const items = [{ id: "pizza" }, { id: "tray" }];

    expect(findMenuItem(items, "missing")).toBeUndefined();
  });
});
