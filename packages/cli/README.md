# aback-ui

The Aback UI command line. It sets up a React project and copies accessible components and blocks into it as source you own.

```bash
# Set up the project once
npx aback-ui@latest init

# Add components or blocks by name
npx aback-ui@latest add button dialog
npx aback-ui@latest add sign-in
```

Every component's source ships inside this package. Installing never downloads code from a website, and the files always match the CLI version you ran. Your package manager still installs npm dependencies such as Radix UI.

Requirements: Node.js 20.9 or newer, a React 19 project, Tailwind CSS v4, and a `@/` path alias.

Documentation: [abackui.com/docs/cli](https://abackui.com/docs/cli)

## Commands

| Command | What it does |
| --- | --- |
| `init` | Checks for React 19 and Tailwind v4, finds the stylesheet and path alias, writes `aback-ui.json`, `styles/aback.css`, and `lib/utils.ts`, imports the theme, and installs `clsx` and `tailwind-merge`. Warns when starter styles would override the theme. |
| `add <items...>` | Resolves each item and the items it builds on, writes the files in dependency order, and installs the npm packages they import. |
| `diff [items...]` | Prints a line diff for each installed file that differs from this version. Never writes. `--all` checks every installed component, block, and utility, and skips what is not installed. |
| `doctor` | Checks the setup without writing: Node, framework, React, Tailwind, config, aliases, utilities, stylesheet, theme, registry, installed files, and lockfiles. Exits non-zero on errors. |
| `list [query]` | Lists installable items, grouped by category. A query also finds an item by its other names, such as "modal" for `dialog`. |
| `view <item>` | Shows an item's description, dependencies, and file targets. |

## Options

| Option | Effect |
| --- | --- |
| `--yes`, `-y` | Accept defaults. Existing files are kept. |
| `--overwrite` | Replace existing files without asking. |
| `--no-overwrite` | Keep every existing file. |
| `--dry-run` | Print what a real run with the same options would do, without writing or installing. |
| `--no-install` | Write files but skip the package manager. |
| `--cwd <dir>` | Project directory. Defaults to the current directory. |
| `--css <file>` | The global stylesheet for `init`, when it cannot be found. |
| `--force` | Let `init` rewrite an existing `aback-ui.json`. |
| `--registry <url>` | Install from a mirror or a local directory. Also `ABACK_UI_REGISTRY`. |
| `--json` | Machine-readable output for `diff`, `doctor`, `list`, and `view`. |
| `--all` | With `diff`: compare every installed item. |

On and off options also take a value, as in `--dry-run=true`. An option the CLI does not know stops the command before anything is written.

## Safety

- Install targets must stay inside the project. Absolute paths and `..` segments are rejected before anything is written.
- Existing files are compared by content. Identical files are left alone; a different file needs confirmation, `--overwrite`, or `--no-overwrite`.
- No registry file is executed. The CLI writes files and hands dependency installation to the project's package manager.
- npm dependencies in a registry item must be plain package names, with an optional version or range. Anything else is refused, so an item cannot add an option or a command to the install.
- `--dry-run` performs no writes and no installs.

## Configuration

`init` writes `aback-ui.json` ([schema](https://abackui.com/schema/aback-ui.json)):

```json
{
  "$schema": "https://abackui.com/schema/aback-ui.json",
  "style": "aback",
  "rsc": true,
  "tsx": true,
  "tailwind": { "css": "app/globals.css" },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": { "@aback": "https://abackui.com/r/{name}.json" }
}
```

`aliases` decide where files are written and what their imports say. With `"ui": "~/ui"`, a component lands in that directory and other components import it from `~/ui/button`. Each alias has to match a `paths` entry in `tsconfig.json`, in a file it extends, or in a project it references, such as Vite's `tsconfig.app.json`.

The standard `@aback` entry means the registry bundled with the CLI. Any other template is used as a mirror, by every command.

In a workspace, run the CLI from the app or pass `--cwd apps/web`. The package manager comes from the nearest lockfile or `packageManager` field, up to the git root.

## Development

From the repository root:

```bash
bun run build:registry   # regenerate the registry
bun run build:cli        # compile and bundle it into packages/cli/registry
node packages/cli/dist/index.js --help
```
