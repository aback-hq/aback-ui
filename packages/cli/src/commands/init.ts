import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  createConfig,
  detectAlias,
  detectCssFile,
  detectFramework,
  findProjectRoot,
  loadConfig,
  readPackageJson,
  readTsconfig,
  resolveInstallLayout,
  writeConfig,
} from "../config.js";
import {
  ensureThemeImport,
  installDependencies,
  writeItemFiles,
  type InstallDependenciesOptions,
} from "../install.js";
import type { Logger } from "../logger.js";
import { safeJoin, toPosix } from "../paths.js";
import type { Prompter } from "../prompt.js";
import { createRegistryClient } from "../registry.js";
import { starterStyles } from "../stylesheet.js";
import type { RegistryFetch } from "../types.js";
import { commandError } from "../errors.js";
import { detectPackageManager, detectVersion } from "../workspace.js";

export interface InitCommandOptions {
  cwd: string;
  yes?: boolean;
  force?: boolean;
  css?: string;
  noInstall?: boolean;
  dryRun?: boolean;
  registry?: string;
  logger: Logger;
  prompter: Prompter;
  fetchImpl?: RegistryFetch;
  installPackages?: (options: InstallDependenciesOptions) => Promise<void>;
}

export async function runInit(options: InitCommandOptions): Promise<number> {
  const { logger } = options;

  const projectRoot = await findProjectRoot(options.cwd);
  if (!projectRoot) {
    throw commandError(
      `No package.json found from ${options.cwd}. Run this inside a React project.`,
    );
  }

  const existingConfig = await loadConfig(projectRoot);
  if (existingConfig && !options.force) {
    logger.info("aback-ui.json already exists. Nothing to do.");
    logger.dim("Use `aback-ui add <component>` to install a component, or --force to rewrite the config.");
    return 0;
  }

  const pkg = await readPackageJson(projectRoot);
  const tailwind = await detectVersion(projectRoot, pkg, "tailwindcss");
  if (!tailwind) {
    throw commandError(
      "Tailwind CSS is not installed. Aback UI needs Tailwind CSS v4; install it before running init.",
    );
  }
  if (tailwind.major === null) {
    logger.warn(
      `Could not read which Tailwind CSS version "${tailwind.declared}" is. Aback UI needs v4.`,
    );
  } else if (tailwind.major < 4) {
    throw commandError(
      `Tailwind CSS v${tailwind.major} detected. The Aback theme uses Tailwind v4 directives (@theme inline); upgrade to v4 first.`,
    );
  }

  const react = await detectVersion(projectRoot, pkg, "react");
  if (!react) {
    throw commandError(
      "React is not installed. Aback UI needs React 19; install react and react-dom before running init.",
    );
  }
  if (react.major === null) {
    logger.warn(`Could not read which React version "${react.declared}" is. Aback UI needs 19.`);
  } else if (react.major < 19) {
    throw commandError(
      `React ${react.major} detected. Aback UI components use React 19 APIs; upgrade react and react-dom first.`,
    );
  }

  const framework = detectFramework(pkg);
  const tsconfig = await readTsconfig(projectRoot);
  const alias = detectAlias(tsconfig, projectRoot);
  if (!alias) {
    logger.warn(
      "No path alias found in tsconfig.json. Writing components with @/ aliases; add \"@/*\": [\"./src/*\"] to compilerOptions.paths if your build cannot resolve them.",
    );
  }

  const cssRelative = options.css ?? existingConfig?.tailwind?.css ?? (await detectCssFile(projectRoot));
  if (!cssRelative) {
    throw commandError(
      "Could not find your global stylesheet. Pass it explicitly, for example --css app/globals.css.",
    );
  }
  const cssFile = safeJoin(projectRoot, cssRelative.replace(/^\.\//, ""));

  const config = createConfig({
    aliasPrefix: alias?.prefix ?? "@/",
    css: cssRelative.replace(/^\.\//, ""),
    rsc: framework === "next",
    tsx: true,
    framework,
  });

  const client = createRegistryClient({ ...options, cwd: projectRoot, projectRoot, config });

  logger.step("Adding the theme and shared utilities");
  const items = await client.collect(["utils", "theme"]);

  const { dirs, aliases } = await resolveInstallLayout(projectRoot, config);
  const themeFile = path.join(dirs.styles, "aback.css");

  if (!options.dryRun) {
    await writeConfig(projectRoot, config);
    logger.success("Wrote aback-ui.json");
  } else {
    logger.info("Would write aback-ui.json");
  }

  await writeItemFiles({
    items,
    projectRoot,
    dirs,
    aliases,
    overwrite: options.yes ? "never" : "prompt",
    dryRun: options.dryRun,
    log: logger,
    prompt: options.prompter,
  });

  const themeImport = await ensureThemeImport({
    cssFile,
    themeFile,
    dryRun: options.dryRun,
    log: logger,
  });
  if (themeImport === "missing") {
    logger.warn(`Stylesheet ${cssRelative} does not exist. Add the theme import manually.`);
  } else {
    const starter = starterStyles(await readFile(cssFile, "utf8"));
    if (starter.length > 0) {
      logger.warn(
        `${toPosix(path.relative(projectRoot, cssFile))} still has starter styles that override the Aback theme: ${starter.join(", ")}. ` +
          "Delete them: the theme sets the page colours, the fonts, and dark mode.",
      );
    }
  }

  const install = options.installPackages ?? installDependencies;
  await install({
    cwd: projectRoot,
    packageManager: await detectPackageManager(projectRoot),
    dependencies: items.flatMap((item) => item.dependencies ?? []),
    noInstall: options.noInstall,
    dryRun: options.dryRun,
    log: logger,
  });

  logger.raw("");
  if (options.dryRun) {
    logger.info("Dry run, nothing was written.");
    return 0;
  }
  logger.success("Aback UI is ready.");
  logger.info("Next steps:");
  logger.dim("  aback-ui add button");
  logger.dim("  aback-ui list");
  return 0;
}
