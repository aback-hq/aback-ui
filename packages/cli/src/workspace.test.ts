import { mkdir } from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { readPackageJson } from "./config.js";
import { createProject, type CreatedProject } from "./test-utils/fixtures.js";
import { detectPackageManager, detectVersion, findLockfiles } from "./workspace.js";

let project: CreatedProject | undefined;

afterEach(async () => {
  await project?.cleanup();
});

/** A repository with one app in apps/web. Returns the app directory. */
async function workspace(files: Record<string, string>, git = true): Promise<string> {
  project = await createProject({ files: { "apps/web/package.json": "{}", ...files } });
  if (git) await mkdir(path.join(project.root, ".git"));
  return path.join(project.root, "apps/web");
}

describe("detectPackageManager", () => {
  it("finds the lockfile of the workspace an app is in", async () => {
    const app = await workspace({ "pnpm-lock.yaml": "", "package.json": "{}" });
    // The fixture writes a bun.lock too, which would win in the same directory.
    expect(await findLockfiles(app)).toEqual({
      directory: project!.root,
      files: ["bun.lock", "pnpm-lock.yaml"],
    });

    const pnpmApp = await workspace({ "apps/pnpm-lock.yaml": "" });
    expect(await detectPackageManager(pnpmApp)).toBe("pnpm");
  });

  it("reads packageManager from the nearest package.json that has it", async () => {
    const app = await workspace({
      "package.json": JSON.stringify({ packageManager: "yarn@4.9.1" }),
    });
    expect(await detectPackageManager(app)).toBe("yarn");
  });

  it("prefers the app's own lockfile", async () => {
    const app = await workspace({
      "package.json": JSON.stringify({ packageManager: "yarn@4.9.1" }),
      "apps/web/package-lock.json": "{}",
    });
    expect(await detectPackageManager(app)).toBe("npm");
  });

  it("does not look above the git root", async () => {
    const app = await workspace({}, false);
    await mkdir(path.join(app, ".git"));
    expect(await detectPackageManager(app)).toBe("npm");
    expect(await findLockfiles(app)).toBeNull();
  });
});

describe("detectVersion", () => {
  async function tailwind(declared: string, files: Record<string, string> = {}) {
    const app = await workspace({
      "apps/web/package.json": JSON.stringify({ devDependencies: { tailwindcss: declared } }),
      ...files,
    });
    return (await detectVersion(app, await readPackageJson(app), "tailwindcss"))?.major;
  }

  it("reads a range that names one major", async () => {
    expect(await tailwind("^4.1.0")).toBe(4);
    expect(await tailwind("workspace:^4.0.0")).toBe(4);
    expect(await tailwind("npm:@acme/tailwindcss@3.4.0")).toBe(3);
  });

  it("asks node_modules when the declaration names no version", async () => {
    const installed = { "node_modules/tailwindcss/package.json": '{ "version": "4.3.3" }' };
    for (const declared of ["catalog:", "workspace:*", "latest", ">=3", "^3 || ^4"]) {
      expect(await tailwind(declared, installed)).toBe(4);
      expect(await tailwind(declared)).toBeNull();
    }
  });

  it("reads a pnpm or Yarn catalog", async () => {
    const yaml = [
      "packages:",
      "  - apps/*",
      "catalog:",
      "  react: ^19.0.0",
      '  "tailwindcss": "^4.1.0" # the theme needs v4',
      "catalogs:",
      "  legacy:",
      "    tailwindcss: ^3.4.0",
      "",
    ].join("\n");
    for (const file of ["pnpm-workspace.yaml", ".yarnrc.yml"]) {
      expect(await tailwind("catalog:", { [file]: yaml })).toBe(4);
      expect(await tailwind("catalog:default", { [file]: yaml })).toBe(4);
      expect(await tailwind("catalog:legacy", { [file]: yaml })).toBe(3);
      expect(await tailwind("catalog:other", { [file]: yaml })).toBeNull();
    }
  });

  it("reads a Bun catalog", async () => {
    const root = (value: unknown) => ({ "package.json": JSON.stringify(value) });
    const catalog = { tailwindcss: "^4.1.0" };
    expect(await tailwind("catalog:", root({ workspaces: { packages: [], catalog } }))).toBe(4);
    expect(await tailwind("catalog:", root({ catalog }))).toBe(4);
    expect(await tailwind("catalog:css", root({ workspaces: { catalogs: { css: catalog } } }))).toBe(4);
  });

  it("is null for a package that is not declared", async () => {
    const app = await workspace({});
    expect(await detectVersion(app, await readPackageJson(app), "tailwindcss")).toBeNull();
  });
});
