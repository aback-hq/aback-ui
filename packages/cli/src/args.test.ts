import { describe, expect, it } from "vitest";

import { flagBoolean, flagString, parseArgs } from "./args.js";

describe("parseArgs", () => {
  it("reads the command, positionals, and boolean flags", () => {
    const args = parseArgs(["add", "button", "dialog", "--yes", "--dry-run"]);
    expect(args.command).toBe("add");
    expect(args.positionals).toEqual(["button", "dialog"]);
    expect(flagBoolean(args, "yes")).toBe(true);
    expect(flagBoolean(args, "dry-run")).toBe(true);
  });

  it("reads flag values in both forms", () => {
    expect(flagString(parseArgs(["list", "--registry", "http://localhost:3000/r"]), "registry")).toBe(
      "http://localhost:3000/r",
    );
    expect(flagString(parseArgs(["list", "--registry=http://x/r"]), "registry")).toBe("http://x/r");
  });

  it("supports short aliases and reports unknown options", () => {
    const args = parseArgs(["init", "-y", "--nonsense"]);
    expect(flagBoolean(args, "yes")).toBe(true);
    expect(args.problems).toEqual(["Unknown option --nonsense."]);
  });

  it("reads =true and =false on an on or off option", () => {
    expect(flagBoolean(parseArgs(["add", "button", "--dry-run=true"]), "dry-run")).toBe(true);
    expect(flagBoolean(parseArgs(["add", "button", "--dry-run=false"]), "dry-run")).toBe(false);
    expect(parseArgs(["add", "button", "--dry-run=maybe"]).problems).toEqual([
      "--dry-run is on or off. Use --dry-run, --dry-run=true, or --dry-run=false.",
    ]);
  });

  it("never lets an unknown option take the argument after it", () => {
    const args = parseArgs(["add", "skeleton", "--dryrun", "badge"]);
    expect(args.positionals).toEqual(["skeleton", "badge"]);
    expect(args.problems).toEqual(["Unknown option --dryrun. Did you mean --dry-run?"]);
  });

  it("suggests the option for one typo, a missing dash, or a cut-off name", () => {
    const problem = (option: string) => parseArgs(["add", option]).problems[0];
    expect(problem("--overwrit")).toContain("Did you mean --overwrite?");
    expect(problem("--registy=http://x/r")).toContain("Did you mean --registry?");
    expect(problem("-cwd")).toContain("Did you mean --cwd?");
    expect(problem("-x")).toBe("Unknown option -x.");
  });

  it("asks for the value an option needs", () => {
    const message = "--cwd needs a value: --cwd <dir>.";
    expect(parseArgs(["add", "button", "--cwd"]).problems).toEqual([message]);
    expect(parseArgs(["add", "button", "--cwd", "--yes"]).problems).toEqual([message]);
    // An unset shell variable must not fall back to the current directory.
    expect(parseArgs(["add", "button", "--cwd="]).problems).toEqual([message]);
  });

  it("treats everything after -- as positionals", () => {
    const args = parseArgs(["add", "--", "--looks-like-a-flag"]);
    expect(args.positionals).toEqual(["--looks-like-a-flag"]);
  });

  it("keeps `--no-install` as its own flag", () => {
    const args = parseArgs(["add", "button", "--no-install"]);
    expect(flagBoolean(args, "no-install")).toBe(true);
  });
});
