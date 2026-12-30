import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runCli } from "./cli.js";
import type { InstallDependenciesOptions } from "./install.js";
import type { Prompter } from "./prompt.js";
import {
  captureLogger,
  createProject,
  createRegistry,
  denyPrompter,
  type CreatedProject,
  type CreatedRegistry,
  type ProjectOptions,
} from "./test-utils/fixtures.js";
import type { RegistryFetch } from "./types.js";

/** Whole commands, as a user types them, against projects of different shapes. */

let project: CreatedProject;
let registry: CreatedRegistry;
let installs: InstallDependenciesOptions[];

beforeEach(async () => {
  registry = await createRegistry();
  installs = [];
});

afterEach(async () => {
  await project.cleanup();
  await registry.cleanup();
});

async function open(options: ProjectOptions) {
  project = await createProject(options);
}

async function run(
  argv: string[],
  options: { cwd?: string; prompter?: Prompter; fetchImpl?: RegistryFetch | null } = {},
) {
  const { logger, lines } = captureLogger();
  // A `fetchImpl` means the test is about the registry the project names.
  const registryFlag = options.fetchImpl === undefined ? ["--registry", registry.dir] : [];
  const code = await runCli([...argv, ...registryFlag], {
    cwd: path.join(project.root, options.cwd ?? ""),
    logger,
    prompter: options.prompter ?? denyPrompter,
    fetchImpl: options.fetchImpl ?? undefined,
    installPackages: async (install) => {
      installs.push(install);
    },
  });
  return { code, output: lines.join("\n") };
}

const read = (file: string) => readFile(path.join(project.root, file), "utf8");
const has = (file: string) => existsSync(path.join(project.root, file));
const write = async (file: string, content: string) => {
  await mkdir(path.dirname(path.join(project.root, file)), { recursive: true });
  await writeFile(path.join(project.root, file), content);
};
const config = async () =>
  JSON.parse(await read("aback-ui.json")) as { aliases: Record<string, string> };
const setAliases = async (aliases: Record<string, string>) => {
  const current = await config();
  await write(
    "aback-ui.json",
    JSON.stringify({ ...current, aliases: { ...current.aliases, ...aliases } }),
  );
};

const STARTER_CSS = `@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}
`;

describe("options that cannot be used as typed", () => {
  beforeEach(() => open({ withConfig: true }));

  it("treats --dry-run=true as a dry run", async () => {
    const { code, output } = await run(["add", "button", "--dry-run=true"]);
    expect(code).toBe(0);
    expect(output).toContain("Would write src/components/ui/button.tsx");
    expect(has("src/components/ui/button.tsx")).toBe(false);
    expect(installs[0]?.dryRun).toBe(true);
  });

  it("stops at an unknown option and writes nothing", async () => {
    const { code, output } = await run(["add", "button", "--dryrun", "dialog"]);
    expect(code).toBe(1);
    expect(output).toContain("Unknown option --dryrun. Did you mean --dry-run?");
    expect(has("src/components")).toBe(false);
    expect(installs).toEqual([]);
  });

  it("stops when --cwd is not a directory instead of using a parent project", async () => {
    const { code, output } = await run(["add", "button", "--cwd", path.join(project.root, "apps/wbe")]);
    expect(code).toBe(1);
    expect(output).toContain("is not a directory");
    expect(has("src/components")).toBe(false);
  });

  it("suggests a command", async () => {
    expect((await run(["ad", "button"])).output).toContain("Unknown command: ad. Did you mean add?");
  });
});

describe("import aliases", () => {
  it("writes imports with the project's prefix and shows no diff after", async () => {
    await open({
      files: { "tsconfig.json": '{ "compilerOptions": { "paths": { "~/*": ["./src/*"] } } }' },
    });
    expect((await run(["init"])).code).toBe(0);
    expect((await config()).aliases.ui).toBe("~/components/ui");
    expect((await run(["add", "dialog"])).code).toBe(0);

    const dialog = await read("src/components/ui/dialog.tsx");
    expect(dialog).toContain('from "~/components/ui/button"');
    expect(dialog).toContain('from "~/lib/return-focus"');
    expect(dialog).toContain('from "~/lib/utils"');
    expect(dialog).not.toContain("@/");
    expect(await read("src/lib/return-focus.ts")).toContain('from "~/lib/utils"');

    expect((await run(["diff", "dialog", "return-focus"])).output).toContain("match the registry");
    expect((await run(["diff", "--all"])).output).toContain("match the registry");
  });

  it("follows aliases edited in aback-ui.json, and puts files where imports look", async () => {
    await open({ withConfig: true });
    await setAliases({ ui: "@/ui", lib: "@/shared", utils: "@/helpers/cn" });
    expect((await run(["add", "dialog"])).code).toBe(0);

    expect(await read("src/ui/dialog.tsx")).toBe(
      [
        'import { button } from "@/ui/button";',
        'import { focus } from "@/shared/return-focus";',
        'import { cn } from "@/helpers/cn";',
        "",
        "export const dialog = [button, focus, cn];",
        "",
      ].join("\n"),
    );
    expect(has("src/ui/button.tsx")).toBe(true);
    expect(has("src/shared/return-focus.ts")).toBe(true);
    expect(has("src/helpers/cn.ts")).toBe(true);
    expect((await run(["diff", "--all"])).output).toContain("match the registry");
    expect((await run(["doctor"])).output).toContain("src/helpers/cn.ts exists");
  });

  it("keeps a class utility that is a directory with an index", async () => {
    await open({ withConfig: true, files: { "src/lib/utils/index.ts": "// mine\n" } });
    await run(["add", "button"]);
    expect(await read("src/lib/utils/index.ts")).toBe("// mine\n");
    expect(has("src/lib/utils.ts")).toBe(false);
  });

  it("keeps files and imports together when an alias has no mapping", async () => {
    await open({ withConfig: true });
    // What init wrote in 0.7.0 when it found no alias.
    await setAliases({ components: "@components", ui: "@components/ui", lib: "@lib", utils: "@lib/utils" });
    const { output } = await run(["add", "dialog"]);
    expect(output).toContain('No path mapping covers "@components"');
    expect(await read("src/components/ui/dialog.tsx")).toContain('from "@/components/ui/button"');
    expect((await run(["doctor"])).output).toContain('aliases.ui "@components/ui"');
  });
});

describe("a Vite project", () => {
  const files = {
    "package.json": JSON.stringify({
      name: "vite-app",
      dependencies: { react: "^19.2.0" },
      devDependencies: { tailwindcss: "^4.1.0", vite: "^7.0.0" },
    }),
    "tsconfig.json": '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }',
    "src/main.tsx": "",
  };

  it("finds the alias in tsconfig.app.json", async () => {
    await open({
      css: "src/index.css",
      files: {
        ...files,
        "tsconfig.app.json": '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
      },
    });
    const { code, output } = await run(["init"]);
    expect(code).toBe(0);
    expect(output).not.toContain("No path alias");
    expect((await config()).aliases.components).toBe("@/components");
    await run(["add", "button"]);
    expect(has("src/lib/utils.ts")).toBe(true);
    expect(has("src/components/ui/button.tsx")).toBe(true);
  });

  it("defaults to @/ in src when there is no alias to find", async () => {
    await open({ css: "src/index.css", files: { ...files, "tsconfig.app.json": "{}" } });
    expect((await run(["init"])).output).toContain("No path alias found");
    expect((await config()).aliases.ui).toBe("@/components/ui");
    await run(["add", "dialog"]);
    expect(await read("src/components/ui/dialog.tsx")).toContain('from "@/components/ui/button"');
  });
});

describe("a workspace app", () => {
  it("installs with the package manager of the workspace", async () => {
    await open({
      files: {
        "package.json": '{ "name": "root", "packageManager": "pnpm@10.4.0" }',
        "pnpm-workspace.yaml": "packages:\n  - apps/*\ncatalog:\n  react: ^19.0.0\n  tailwindcss: ^4.1.0\n",
        "apps/web/package.json": JSON.stringify({
          name: "web",
          dependencies: { next: "16.0.0", react: "catalog:" },
          devDependencies: { tailwindcss: "catalog:" },
        }),
        "apps/web/tsconfig.json": '{ "extends": "../../tsconfig.web.json" }',
        "tsconfig.web.json": '{ "compilerOptions": { "paths": { "@/*": ["${configDir}/*"] } } }',
        "apps/web/app/globals.css": '@import "tailwindcss";\n',
      },
    });
    const { code, output } = await run(["init"], { cwd: "apps/web" });
    expect(output).not.toContain("not installed");
    expect(output).not.toContain("Could not read");
    expect(code).toBe(0);
    expect(installs[0]?.packageManager).toBe("pnpm");
    expect(has("apps/web/lib/utils.ts")).toBe(true);
    expect((await run(["doctor"], { cwd: "apps/web" })).output).toContain("Using bun.lock (in ../..).");
  });
});

describe("version checks", () => {
  const pkg = (react?: string) => ({
    "package.json": JSON.stringify({ dependencies: { react }, devDependencies: { tailwindcss: "^4.1.0" } }),
  });

  it("refuses React 18 in init, and reports it in doctor", async () => {
    await open({ withConfig: true, files: pkg("^18.3.1") });
    const init = await run(["init", "--force"]);
    expect(init.code).toBe(1);
    expect(init.output).toContain("React 18 detected");
    const doctor = await run(["doctor"]);
    expect(doctor.code).toBe(1);
    expect(doctor.output).toContain("React 18 is installed; 19 is required.");
  });

  it("asks for React when it is missing", async () => {
    await open({ withConfig: true, files: pkg() });
    expect((await run(["init", "--force"])).output).toContain("React is not installed");
    expect((await run(["doctor"])).output).toContain("React is not in dependencies");
  });

  it("goes on with a warning when a version cannot be read", async () => {
    await open({ files: pkg("catalog:") });
    const { code, output } = await run(["init"]);
    expect(code).toBe(0);
    expect(output).toContain('Could not read which React version "catalog:" is');
    expect((await run(["doctor"])).output).toContain('The version behind "catalog:" could not be read');
  });
});

describe("the theme import", () => {
  async function doctorCss(css: string, files: Record<string, string> = {}) {
    await open({
      withConfig: true,
      files: { "src/app/globals.css": css, "styles/aback.css": "", ...files },
    });
    const { output } = await run(["doctor", "--json"]);
    const { checks } = JSON.parse(output) as {
      checks: Array<{ id: string; status: string; detail: string }>;
    };
    await project.cleanup();
    return checks.find((check) => check.id === "css")!;
  }
  const IMPORT = '@import "tailwindcss";\n@import "../../styles/aback.css";\n';

  it("is not satisfied by a @theme inline block or a commented import", async () => {
    expect((await doctorCss(STARTER_CSS)).status).toBe("warn");
    expect((await doctorCss('/* @import "../../styles/aback.css"; */')).status).toBe("warn");
  });

  it("is satisfied by the stylesheet, the tokens package, or the theme itself", async () => {
    expect((await doctorCss(IMPORT)).status).toBe("pass");
    expect((await doctorCss('@import "@aback-ui/tokens/tokens.css";')).status).toBe("pass");
    expect(
      (await doctorCss("@theme inline { --color-brand-wash: var(--brand-wash); }\n:root { --brand-wash: #e6f6ff; }"))
        .status,
    ).toBe("pass");
    expect(
      (await doctorCss('@import "./theme.css";', { "src/app/theme.css": IMPORT })).status,
    ).toBe("pass");
  });

  it("warns in init and doctor about starter styles that override the theme", async () => {
    await open({ files: { "src/app/globals.css": STARTER_CSS } });
    const init = await run(["init"]);
    expect(init.code).toBe(0);
    expect(init.output).toContain(
      "src/app/globals.css still has starter styles that override the Aback theme: " +
        "the :root colours, the @theme inline block, the prefers-color-scheme media query, the body rule.",
    );
    expect((await run(["doctor"])).output).toContain("! Global stylesheet: src/app/globals.css still has starter");

    await write("src/app/globals.css", IMPORT);
    expect((await run(["doctor"])).output).toContain("✓ Global stylesheet");
  });

  it("accepts a theme customized the documented way", async () => {
    const check = await doctorCss(
      `${IMPORT}\n:root { --background: #ffffff; --brand-fill: #6d28d9; }\n.dark { --brand-fill: #c4b5fd; }\n`,
    );
    expect(check.status).toBe("pass");
  });
});

describe("dry runs", () => {
  const FILE = "src/components/ui/button.tsx";

  beforeEach(async () => {
    await open({ withConfig: true });
    await write(FILE, "// local\n");
  });

  it("says a file would be replaced with --overwrite, as a real run does", async () => {
    const dry = await run(["add", "button", "--overwrite", "--dry-run"]);
    expect(dry.output).toContain(`Would replace ${FILE}`);
    expect(dry.output).not.toContain("would ask");
    expect(dry.output).toContain("nothing was written: 1 new, 1 replaced.");
    expect(await read(FILE)).toBe("// local\n");

    expect((await run(["add", "button", "--overwrite"])).output).toContain(`Replaced ${FILE}`);
    expect(await read(FILE)).toContain("export const button");
  });

  it("says a file would be kept with --yes, or when nobody can answer", async () => {
    expect((await run(["add", "button", "--yes", "--dry-run"])).output).toContain(
      `Would keep existing ${FILE}.`,
    );
    const prompter = { ...denyPrompter, interactive: false };
    expect((await run(["add", "button", "--dry-run"], { prompter })).output).toContain(
      `Would keep existing ${FILE}.`,
    );
  });

  it("says when a real run would ask", async () => {
    const { output } = await run(["add", "button", "--dry-run"]);
    expect(output).toContain("A real run would ask before replacing it.");
    expect(output).toContain("1 to confirm");
  });
});

describe("add", () => {
  it("writes nothing when a later file has a target outside the project", async () => {
    await open({ withConfig: true });
    expect((await run(["add", "button", "escape"])).code).toBe(1);
    expect(has("src/components/ui/button.tsx")).toBe(false);
  });
});

describe("diff", () => {
  beforeEach(() => open({ withConfig: true }));

  it("compares only installed items with --all", async () => {
    await run(["add", "button"]);
    await write("src/components/ui/button.tsx", "// local\n");
    const { output } = await run(["diff", "--all", "--json"]);
    const results = JSON.parse(output) as Array<{ item: string; status: string }>;
    expect(results.map(({ item, status }) => `${item} ${status}`)).toEqual([
      "utils unchanged",
      "button modified",
    ]);
    expect((await run(["diff", "--all"])).output).toContain("Comparing 2 installed item(s)");
  });

  it("says when nothing is installed", async () => {
    expect((await run(["diff", "--all"])).output).toContain("Nothing from the registry is installed");
    expect((await run(["diff", "--all", "--json"])).output).toBe("[]");
  });

  it("does not count CRLF line endings as a change", async () => {
    await run(["add", "dialog"]);
    const file = "src/components/ui/dialog.tsx";
    const crlf = (await read(file)).replace(/\n/g, "\r\n");
    await write(file, crlf);
    expect((await run(["diff", "dialog"])).output).toContain("match the registry");
    expect((await run(["add", "dialog", "--overwrite", "--dry-run"])).output).toContain("4 unchanged");

    await write(file, `// mine\r\n${crlf}`);
    const { output } = await run(["diff", "dialog", "--json"]);
    expect(JSON.parse(output)).toMatchObject([{ status: "modified", changes: 1 }]);
  });
});

describe("the registry a project names", () => {
  const mirror: RegistryFetch = async (url) => {
    const name = /^https:\/\/ui\.example\.com\/r\/([a-z-]+\.json)$/.exec(url)?.[1];
    const body = name ? await readFile(path.join(registry.dir, name), "utf8").catch(() => null) : null;
    return {
      ok: body !== null,
      status: body === null ? 404 : 200,
      json: async () => JSON.parse(body ?? ""),
      text: async () => body ?? "",
    };
  };

  beforeEach(async () => {
    await open({ withConfig: true });
    const current = await config();
    await write(
      "aback-ui.json",
      JSON.stringify({
        ...current,
        registries: { "@aback": "https://ui.example.com/r/{name}.json" },
      }),
    );
  });

  it("is used by list and view", async () => {
    const list = await run(["list"], { fetchImpl: mirror });
    expect(list.output).toContain("6 items");
    const view = await run(["view", "cyclic-a"], { fetchImpl: mirror });
    expect(view.output).toContain("components/ui/cyclic-a.tsx");
    expect((await run(["view", "@aback/button"], { fetchImpl: mirror })).code).toBe(0);
  });

  it("suggests an item when its answer is 404", async () => {
    const { code, output } = await run(["add", "modal"], { fetchImpl: mirror });
    expect(code).toBe(1);
    expect(output).toBe(
      'Resolving 1 item(s)\nNo item named "modal". Did you mean dialog? Run aback-ui list to see everything.',
    );
    expect(has("src/components")).toBe(false);
  });
});

describe("other names", () => {
  beforeEach(() => open({ withConfig: true }));

  it("are searched by list, which says why an item matched", async () => {
    const { code, output } = await run(["list", "modal"]);
    expect(code).toBe(0);
    expect(output).toContain("dialog component (also: modal)");
    expect(output).toContain("1 item.");
    expect((await run(["list", "dialog", "popup"])).output).toContain("1 item.");
    expect((await run(["list", "dialgo"])).output).toContain("Did you mean dialog?");
  });

  it("are suggested, never installed", async () => {
    for (const command of ["add", "view", "diff"]) {
      const { code, output } = await run([command, "modal"]);
      expect(code).toBe(1);
      expect(output).toContain('No item named "modal". Did you mean dialog?');
    }
    expect(has("src/components")).toBe(false);
    const { output } = await run(["view", "dialog"]);
    expect(output).toMatch(/Also known as +modal, popup/);
    expect(output).toMatch(/Builds on +button, return-focus, utils/);
  });
});
