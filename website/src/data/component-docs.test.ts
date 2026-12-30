import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

import { componentDocs } from "./component-docs";

/**
 * Holds the API tables to the source. The TypeScript compiler reads the props
 * of every exported component, and both directions are checked: a prop that a
 * component declares has a row, and a row names something that exists.
 *
 * How a row names things:
 * - `size` is a prop of the file's main component (Dialog in dialog.tsx), or
 *   of the only part that declares it.
 * - `DialogContent size / closeLabel` names the part once for the whole row.
 * - `DialogHeader / DialogBody` and `buttonVariants({ variant })` are exports.
 * - `toast.success / error` are members of an exported value.
 */
const ui = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../packages/ui");

/** Pages whose name is not the name of their source file. */
const SOURCE_FILES: Record<string, string> = { toast: "toaster" };

/** Pages where a row that names no part speaks for every part, and why. */
const ROWS_COVER_EVERY_PART: Record<string, string> = {
  "date-picker": "DatePicker and DateRangePicker take the same props; a row says where they differ.",
};

/** Props left out of the tables on purpose, as "slug Part prop", and why. */
const UNDOCUMENTED: Record<string, string> = {};

interface Part {
  isComponent: boolean;
  /** Props written in the component's own file, cva variants included. */
  declared: Set<string>;
  /** Every prop it takes, or every member when it is not a component. */
  members: Set<string>;
}

interface Source {
  /** The component named after the file. Layout and a few others have none. */
  main?: string;
  parts: Map<string, Part>;
  /** Everything the file exports, types included. */
  exported: Set<string>;
}

const sourceFile = (slug: string) => path.join(ui, "src/components", `${SOURCE_FILES[slug] ?? slug}.tsx`);
const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

function readSources(slugs: string[]) {
  const config = ts.readConfigFile(path.join(ui, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, ui);
  const program = ts.createProgram(slugs.map(sourceFile), { ...options, types: [] });
  const checker = program.getTypeChecker();

  return new Map<string, Source>(
    slugs.map((slug) => {
      const file = program.getSourceFile(sourceFile(slug))!;
      const symbols = checker.getExportsOfModule(checker.getSymbolAtLocation(file)!);
      const parts = new Map<string, Part>();

      for (const symbol of symbols) {
        const value = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
        if (!(value.flags & ts.SymbolFlags.Value)) continue;
        const type = checker.getTypeOfSymbolAtLocation(value, file);
        const isComponent = /^[A-Z]/.test(symbol.name);
        const props = isComponent ? type.getCallSignatures()[0]?.parameters[0] : undefined;
        const shape = isComponent ? props && checker.getTypeOfSymbolAtLocation(props, file) : type;

        const part: Part = { isComponent, declared: new Set(), members: new Set() };
        // A union (Combobox takes one choice or several) has the props of every branch.
        for (const branch of shape?.isUnion() ? shape.types : shape ? [shape] : []) {
          for (const member of checker.getPropertiesOfType(branch)) {
            part.members.add(member.name);
            if (member.declarations?.some((node) => node.getSourceFile() === file)) part.declared.add(member.name);
          }
        }
        parts.set(symbol.name, part);
      }

      const main = pascal(path.basename(file.fileName, ".tsx"));
      return [
        slug,
        { main: parts.has(main) ? main : undefined, parts, exported: new Set(symbols.map((symbol) => symbol.name)) },
      ];
    }),
  );
}

interface Mention {
  /** The part the row names, if it names one. */
  part?: string;
  name: string;
}

function readRow(prop: string, exported: Set<string>): Mention[] {
  let part: string | undefined;
  return prop
    .replace(/\(.*?\)/g, "")
    .split(" / ")
    .map((text) => {
      const scoped = /^(\w+)[ .](\S+)$/.exec(text);
      if (scoped) {
        part = scoped[1];
        return { part, name: scoped[2]! };
      }
      if (exported.has(text)) part = undefined;
      return { part, name: text };
    });
}

/** The parts a prop name on its own refers to. More than one means the row has to say which. */
function partsNamedBy(slug: string, name: string, { main, parts }: Source): string[] {
  const components = [...parts].filter(([, part]) => part.isComponent);
  if (!main || ROWS_COVER_EVERY_PART[slug]) {
    return components.filter(([, part]) => part.members.has(name)).map(([key]) => key);
  }
  if (parts.get(main)!.members.has(name)) return [main];
  const declaring = components.filter(([, part]) => part.declared.has(name)).map(([key]) => key);
  return declaring.length === 1 ? declaring : [];
}

function undocumentedProps(slug: string, source: Source) {
  const mentions = componentDocs[slug]!.api.flatMap((row) => readRow(row.prop, source.exported));
  const missing: string[] = [];
  for (const [key, part] of source.parts) {
    if (!part.isComponent) continue;
    for (const name of part.declared) {
      const documented = mentions.some(
        (mention) =>
          mention.name === name &&
          (mention.part ? mention.part === key : partsNamedBy(slug, name, source).includes(key)),
      );
      if (!documented && !UNDOCUMENTED[`${slug} ${key} ${name}`]) missing.push(`${key} ${name}`);
    }
  }
  return missing;
}

function unknownNames(slug: string, source: Source) {
  return componentDocs[slug]!.api.flatMap((row) =>
    readRow(row.prop, source.exported)
      .filter(({ part, name }) =>
        part
          ? !source.parts.get(part)?.members.has(name)
          : !source.exported.has(name) && partsNamedBy(slug, name, source).length === 0,
      )
      .map(({ part, name }) => `${part ? `${part} ` : ""}${name} (row "${row.prop}")`),
  );
}

const slugs = Object.keys(componentDocs);

describe("component API tables", () => {
  let sources: Map<string, Source>;

  beforeAll(() => {
    sources = readSources(slugs);
  }, 60_000);

  it("reads interfaces, type literals, and cva variants, and not what React or Radix add", () => {
    const button = sources.get("button")!.parts.get("Button")!;
    expect([...button.declared]).toEqual(expect.arrayContaining(["variant", "size", "loading"]));
    expect(button.declared).not.toContain("onClick");
    expect(button.members).toContain("onClick");
    expect(sources.get("card")!.parts.get("CardTitle")!.declared).toContain("as");
    expect(sources.get("combobox")!.parts.get("Combobox")!.declared).toContain("multiple");
    expect(sources.get("dialog")!.parts.get("Dialog")!.declared.size).toBe(0);
    expect(sources.get("dialog")!.parts.get("Dialog")!.members).toContain("onOpenChange");
  });

  it.each(slugs)("%s: every prop it declares has a row", (slug) => {
    expect(existsSync(sourceFile(slug)), sourceFile(slug)).toBe(true);
    expect(undocumentedProps(slug, sources.get(slug)!), "add an API row for").toEqual([]);
  });

  it.each(slugs)("%s: every row names something that exists", (slug) => {
    expect(unknownNames(slug, sources.get(slug)!), "not in the source, or name the part it belongs to").toEqual([]);
  });

  it("allows only gaps that are still there", () => {
    for (const key of Object.keys(UNDOCUMENTED)) {
      const [slug, part, name] = key.split(" ") as [string, string, string];
      expect(sources.get(slug)?.parts.get(part)?.declared.has(name), key).toBe(true);
    }
  });
});
