/**
 * An npm package name with an optional version, range, or tag, such as
 * `radix-ui`, `@tabler/icons-react`, or `cmdk@^1.1.1`.
 *
 * These strings come from registry items and end up on a package manager's
 * command line, so the pattern is an allow list. It leaves no room for a
 * leading dash (an option), a space, a quote, or a shell character such as
 * `&`, `|`, or `%`.
 */
const PACKAGE_SPEC =
  /^(?:@[a-zA-Z0-9_][a-zA-Z0-9._-]*\/)?[a-zA-Z0-9_][a-zA-Z0-9._-]*(?:@[a-zA-Z0-9^~<>=*][a-zA-Z0-9._^~<>=*+-]*)?$/;

export function isPackageSpec(value: unknown): value is string {
  return typeof value === "string" && value.length <= 256 && PACKAGE_SPEC.test(value);
}

/**
 * One command line that means the same in cmd.exe and a POSIX shell. Anything
 * past plain word characters is quoted: inside double quotes `^`, `<`, and `>`
 * are ordinary characters, also on the second pass a Windows `.cmd` shim makes.
 */
export function commandLine(command: string, args: string[]): string {
  return [command, ...args]
    .map((part) => (/^[a-zA-Z0-9@._/-]+$/.test(part) ? part : `"${part}"`))
    .join(" ");
}
