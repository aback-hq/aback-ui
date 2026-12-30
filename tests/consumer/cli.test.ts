// @vitest-environment node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

const here = path.dirname(new URL(import.meta.url).pathname);
const bin = path.join(here, "node_modules", "aback-ui", "dist", "index.js");
const noNetwork = path.join(here, "no-network.mjs");

let project: string;
let tildeProject: string;

function cli(...args: string[]) {
  return cliIn(project, ...args);
}

function cliIn(cwd: string, ...args: string[]) {
  // No registry override: the CLI must use the copy bundled in its package.
  const env = { ...process.env };
  delete env.ABACK_UI_REGISTRY;
  const result = spawnSync("node", ["--import", noNetwork, bin, ...args, "--cwd", cwd], {
    encoding: "utf8",
    env,
  });
  return { code: result.status, output: `${result.stdout}${result.stderr}` };
}

async function createApp(alias: string) {
  const root = await mkdtemp(path.join(tmpdir(), "aback-ui-consumer-"));
  const files: Record<string, string> = {
    "package.json": JSON.stringify({
      name: "consumer-app",
      private: true,
      dependencies: { next: "16.0.0", react: "19.0.0", "react-dom": "19.0.0" },
      devDependencies: { tailwindcss: "^4.3.3", typescript: "^5.9.3" },
    }),
    "tsconfig.json": JSON.stringify({ compilerOptions: { baseUrl: ".", paths: { [alias]: ["./src/*"] } } }),
    "src/app/globals.css": '@import "tailwindcss";\n',
  };
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), content);
  }
  return root;
}

beforeAll(async () => {
  project = await createApp("@/*");
  tildeProject = await createApp("~/*");
});

afterAll(async () => {
  await rm(project, { recursive: true, force: true });
  await rm(tildeProject, { recursive: true, force: true });
});

describe("the packed aback-ui CLI", () => {
  it("initializes a project from its bundled registry with the network blocked", () => {
    const result = cli("init", "--yes", "--no-install");
    expect(result.output).not.toContain("network blocked");
    expect(result.code).toBe(0);
    expect(existsSync(path.join(project, "aback-ui.json"))).toBe(true);
    expect(existsSync(path.join(project, "styles", "aback.css"))).toBe(true);
    expect(existsSync(path.join(project, "src", "lib", "utils.ts"))).toBe(true);
  });

  it("adds a component and a block with their dependencies", async () => {
    const result = cli("add", "dialog", "sign-in", "--yes", "--no-install");
    expect(result.output).not.toContain("network blocked");
    expect(result.code).toBe(0);
    for (const file of ["dialog.tsx", "button.tsx", "field.tsx", "input.tsx"]) {
      expect(existsSync(path.join(project, "src", "components", "ui", file))).toBe(true);
    }
    const block = await readFile(path.join(project, "src", "components", "blocks", "sign-in.tsx"), "utf8");
    expect(block).toContain('from "@/components/ui/button"');
  });

  it("writes its own config file, not a shadcn one", async () => {
    expect(existsSync(path.join(project, "components.json"))).toBe(false);
    const config = JSON.parse(await readFile(path.join(project, "aback-ui.json"), "utf8")) as { $schema: string };
    expect(config.$schema).toBe("https://abackui.com/schema/aback-ui.json");
    expect(await readFile(path.join(project, "src", "app", "globals.css"), "utf8")).toContain("aback.css");
  });

  it("writes nothing on --dry-run=true or after a mistyped option", () => {
    const badge = path.join(project, "src", "components", "ui", "badge.tsx");
    const dryRun = cli("add", "badge", "--dry-run=true");
    expect(dryRun.code).toBe(0);
    expect(dryRun.output).toContain("Would write src/components/ui/badge.tsx");
    const mistyped = cli("add", "badge", "--dryrun", "skeleton");
    expect(mistyped.code).toBe(1);
    expect(mistyped.output).toContain("Did you mean --dry-run?");
    expect(existsSync(badge)).toBe(false);
  });

  it("uses the project's alias in every bundled item, and diff agrees", async () => {
    expect(cliIn(tildeProject, "init", "--no-install").code).toBe(0);
    const list = cliIn(tildeProject, "list", "--json");
    const names = (JSON.parse(list.output) as Array<{ name: string }>).map((item) => item.name);
    expect(names.length).toBeGreaterThan(50);
    expect(cliIn(tildeProject, "add", ...names, "--yes", "--no-install").code).toBe(0);

    const src = path.join(tildeProject, "src");
    const files = (await readdir(src, { recursive: true })).filter((file) => /\.tsx?$/.test(file));
    for (const file of files) {
      expect(await readFile(path.join(src, file), "utf8"), file).not.toMatch(/from ["']@\//);
    }
    expect(cliIn(tildeProject, "diff", "--all").output).toContain("match the registry");
  });
});
