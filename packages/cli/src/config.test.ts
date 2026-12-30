import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { detectAlias, parseJsonc, readTsconfig } from "./config.js";
import { createProject, type CreatedProject } from "./test-utils/fixtures.js";

describe("parseJsonc", () => {
  it("reads the tsconfig that create-next-app writes", () => {
    const source = `{
  "compilerOptions": {
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}`;
    expect(parseJsonc(source)).toEqual({
      compilerOptions: { plugins: [{ name: "next" }], paths: { "@/*": ["./*"] } },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
      exclude: ["node_modules"],
    });
  });

  it("strips comments and trailing commas outside strings", () => {
    const source = `{
  // line comment
  "a": "http://example.com", /* block */
  "b": ["x, ]", "y",],
  "c": "quote \\" // not a comment",
}`;
    expect(parseJsonc(source)).toEqual({
      a: "http://example.com",
      b: ["x, ]", "y"],
      c: 'quote " // not a comment',
    });
  });
});

describe("readTsconfig", () => {
  let project: CreatedProject;

  afterEach(async () => {
    await project.cleanup();
  });

  /** The alias prefix and the directory it means, relative to the project. */
  async function alias(files: Record<string, unknown>) {
    project = await createProject({
      files: Object.fromEntries(
        Object.entries(files).map(([file, value]) => [file, JSON.stringify(value)]),
      ),
    });
    const found = detectAlias(await readTsconfig(project.root), project.root);
    return found ? `${found.prefix} -> ${path.relative(project.root, found.base)}` : null;
  }
  const paths = { "@/*": ["./src/*"] };

  it("follows extends to another file, with or without .json", async () => {
    const base = { compilerOptions: { paths } };
    expect(
      await alias({ "tsconfig.json": { extends: "./tsconfig.base.json" }, "tsconfig.base.json": base }),
    ).toBe("@/ -> src");
    await project.cleanup();
    expect(
      await alias({ "tsconfig.json": { extends: "./tsconfig.base" }, "tsconfig.base.json": base }),
    ).toBe("@/ -> src");
  });

  it("reads inherited paths relative to the file that declares them", async () => {
    expect(
      await alias({
        "tsconfig.json": { extends: "./config/base.json" },
        "config/base.json": { compilerOptions: { paths: { "~/*": ["../app/*"] } } },
      }),
    ).toBe("~/ -> app");
  });

  it("follows an extends list, where the last entry wins", async () => {
    expect(
      await alias({
        "tsconfig.json": { extends: ["./a.json", "./b.json"] },
        "a.json": { compilerOptions: { paths: { "@/*": ["./a/*"] } } },
        "b.json": { compilerOptions: { paths: { "@/*": ["./b/*"] } } },
      }),
    ).toBe("@/ -> b");
  });

  it("follows extends into a package, and reads ${configDir}", async () => {
    const shared = { compilerOptions: { paths: { "@/*": ["${configDir}/src/*"] } } };
    expect(
      await alias({
        "tsconfig.json": { extends: "@acme/tsconfig/react.json" },
        "node_modules/@acme/tsconfig/react.json": shared,
      }),
    ).toBe("@/ -> src");
    await project.cleanup();
    expect(
      await alias({
        "tsconfig.json": { extends: "@acme/tsconfig" },
        "node_modules/@acme/tsconfig/tsconfig.json": shared,
      }),
    ).toBe("@/ -> src");
  });

  it("ignores a package that is not installed and a circular chain", async () => {
    expect(await alias({ "tsconfig.json": { extends: "@acme/missing" } })).toBeNull();
    await project.cleanup();
    expect(
      await alias({
        "tsconfig.json": { extends: "./a.json" },
        "a.json": { extends: "./tsconfig.json", compilerOptions: { paths } },
      }),
    ).toBe("@/ -> src");
  });

  it("reads the alias from a referenced tsconfig.app.json", async () => {
    expect(
      await alias({
        "tsconfig.json": {
          files: [],
          references: [{ path: "./tsconfig.node.json" }, { path: "./tsconfig.app.json" }],
        },
        "tsconfig.node.json": { compilerOptions: {} },
        "tsconfig.app.json": { compilerOptions: { baseUrl: ".", paths } },
      }),
    ).toBe("@/ -> src");
  });

  it("leaves the aliases of a referenced workspace package alone", async () => {
    expect(
      await alias({
        "tsconfig.json": { files: [], references: [{ path: "./packages/ui" }] },
        "packages/ui/package.json": {},
        "packages/ui/tsconfig.json": { compilerOptions: { paths } },
      }),
    ).toBeNull();
  });
});
