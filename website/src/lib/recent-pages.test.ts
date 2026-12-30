import { beforeEach, describe, expect, it, vi } from "vitest";

import { pageKind, pageNameFromPath, readRecentPages, rememberPage } from "./recent-pages";

describe("recent pages", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps the newest first, without repeats, up to eight", () => {
    for (let index = 0; index < 10; index += 1) rememberPage(`/docs/components/item-${index}`);
    rememberPage("/docs/components/item-5");
    const pages = readRecentPages();
    expect(pages[0]).toBe("/docs/components/item-5");
    expect(pages).toHaveLength(8);
    expect(new Set(pages).size).toBe(8);
  });

  it("skips pages that are not worth going back to", () => {
    for (const path of ["/", "/docs", "/docs/components", "/docs/blocks", "/about"]) rememberPage(path);
    expect(readRecentPages()).toEqual([]);
  });

  it("survives damaged and blocked storage", () => {
    window.localStorage.setItem("aback-ui:recent-pages", '{"not":"a list"}');
    expect(readRecentPages()).toEqual([]);
    window.localStorage.setItem("aback-ui:recent-pages", '["javascript:alert(1)", 5, "/docs/theming"]');
    expect(readRecentPages()).toEqual(["/docs/theming"]);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => rememberPage("/docs/theming")).not.toThrow();
  });

  it("names a page from its address", () => {
    expect(pageNameFromPath("/docs/components/date-picker")).toBe("Date Picker");
    expect(pageKind("/docs/components/date-picker")).toBe("Component");
    expect(pageKind("/docs/blocks/hero")).toBe("Block");
    expect(pageKind("/blog/x")).toBe("Blog");
  });
});
