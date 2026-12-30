import { closest, didYouMean } from "./suggest.js";

const BOOLEAN_FLAGS = new Set([
  "yes",
  "overwrite",
  "dry-run",
  "no-install",
  "no-overwrite",
  "json",
  "all",
  "force",
  "help",
  "version",
]);

/** Options that take a value, with the placeholder the help text shows. */
const VALUE_FLAGS = new Map([
  ["cwd", "<dir>"],
  ["registry", "<url>"],
  ["css", "<file>"],
]);

const ALIASES: Record<string, string> = {
  y: "yes",
  h: "help",
  v: "version",
};

export interface ParsedArgs {
  command: string | undefined;
  positionals: string[];
  flags: Map<string, string | boolean>;
  /** One sentence for each option that cannot be used as typed. */
  problems: string[];
}

function unknownOption(token: string): string {
  const typed = token.replace(/^-+/, "");
  const suggestion = closest(typed, [...BOOLEAN_FLAGS, ...VALUE_FLAGS.keys()]).slice(0, 1);
  return `Unknown option ${token}.${didYouMean(suggestion.map((name) => `--${name}`))}`;
}

/**
 * A deliberately small argument parser. It supports the shapes the CLI
 * documents: `--flag`, `--flag=true`, `--flag=value`, `--flag value`, `-y`,
 * and `--`. Anything else is reported, and never consumes the argument after
 * it, so a mistyped option cannot change what a command does.
 */
export function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags = new Map<string, string | boolean>();
  const problems: string[] = [];
  let command: string | undefined;
  let endOfFlags = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === undefined) continue;

    if (!endOfFlags && token === "--") {
      endOfFlags = true;
      continue;
    }

    if (endOfFlags || !token.startsWith("-") || token === "-") {
      if (command === undefined) {
        command = token;
      } else {
        positionals.push(token);
      }
      continue;
    }

    const equals = token.indexOf("=");
    const option = equals === -1 ? token : token.slice(0, equals);
    const value = equals === -1 ? undefined : token.slice(equals + 1);
    const typed = option.replace(/^--?/, "");
    const name = ALIASES[typed] ?? typed;

    if (BOOLEAN_FLAGS.has(name)) {
      const setting = value?.toLowerCase() ?? "true";
      if (setting === "true" || setting === "false") {
        flags.set(name, setting === "true");
      } else {
        problems.push(`${option} is on or off. Use ${option}, ${option}=true, or ${option}=false.`);
      }
      continue;
    }

    const placeholder = VALUE_FLAGS.get(name);
    if (placeholder && option.startsWith("--")) {
      const next = argv[index + 1];
      if (value) {
        flags.set(name, value);
      } else if (value === undefined && next && !next.startsWith("-")) {
        flags.set(name, next);
        index += 1;
      } else {
        problems.push(`${option} needs a value: ${option} ${placeholder}.`);
      }
      continue;
    }

    problems.push(unknownOption(option));
  }

  return { command, positionals, flags, problems };
}

export function flagString(args: ParsedArgs, name: string): string | undefined {
  const value = args.flags.get(name);
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export function flagBoolean(args: ParsedArgs, name: string): boolean {
  return args.flags.get(name) === true;
}
