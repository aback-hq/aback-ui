import { describe, expect, it } from "vitest";

import { searchItems } from "@/data/search";

import { isOneTypoAway, searchEntries, type SearchItem } from "./search-rank";

const titles = (query: string) => searchEntries(query, searchItems).map((item) => item.title);

describe("searchEntries", () => {
  it("returns nothing for an empty query", () => {
    expect(titles("")).toEqual([]);
    expect(titles("   ")).toEqual([]);
  });

  it("puts the entry whose name was typed first", () => {
    expect(titles("meter")[0]).toBe("Meter");
    expect(titles("button")[0]).toBe("Button");
    expect(titles("Dialog")[0]).toBe("Dialog");
    expect(titles("theming")[0]).toBe("Theming");
  });

  it("finds an entry by its other names", () => {
    expect(titles("modal").slice(0, 3)).toContain("Dialog");
    expect(titles("drawer")[0]).toBe("Sheet");
    expect(titles("autocomplete")[0]).toBe("Combobox");
    expect(titles("snackbar")[0]).toBe("Toast");
    expect(titles("navbar")[0]).toBe("Site header");
    expect(titles("404")[0]).toBe("Not found");
    expect(titles("login")[0]).toBe("Sign in");
    expect(titles("dark mode")[0]).toBe("Dark mode");
  });

  it("forgives one typo, and a missing space", () => {
    expect(titles("buton")[0]).toBe("Button");
    expect(titles("dilaog")[0]).toBe("Dialog");
    expect(titles("accordian")[0]).toBe("Accordion");
    expect(titles("calender")[0]).toBe("Calendar");
    expect(titles("datepicker")[0]).toBe("Date Picker");
  });

  it("finds a component by one of its props", () => {
    expect(titles("loadingText")).toContain("Button");
  });

  it("matches descriptions from the start of a word only", () => {
    const items: SearchItem[] = [
      { title: "Theming", description: "A string of colour roles.", href: "/a", group: "Docs" },
      { title: "Focus", description: "The ring around a control.", href: "/b", group: "Docs" },
    ];
    expect(searchEntries("ring", items).map((item) => item.title)).toEqual(["Focus"]);
  });

  it("needs every word, and ignores words that carry no meaning", () => {
    expect(titles("date zebra")).toEqual([]);
    expect(titles("how do I add a button component")[0]).toBe("Button");
    expect(titles("react date picker")[0]).toBe("Date Picker");
    expect(titles("components")[0]).toBe("Components");
  });

  it("returns nothing for a query that matches no entry", () => {
    expect(titles("zzzzqqq")).toEqual([]);
  });

  it("lists near matches only when there are few exact ones", () => {
    const items: SearchItem[] = ["Table", "Table row", "Table cell", "Cable"].map((title) => ({
      title,
      description: "",
      href: `/${title}`,
      group: "Docs",
    }));
    expect(searchEntries("table", items).map((item) => item.title)).toEqual(["Table", "Table row", "Table cell"]);
    expect(searchEntries("cable", items).map((item) => item.title)[0]).toBe("Cable");
  });

  it("knows what one typo is", () => {
    expect(isOneTypoAway("buton", "button")).toBe(true);
    expect(isOneTypoAway("buttno", "button")).toBe(true);
    expect(isOneTypoAway("bitton", "button")).toBe(true);
    expect(isOneTypoAway("button", "button")).toBe(false);
    expect(isOneTypoAway("batten", "button")).toBe(false);
  });
});
