import { describe, expect, it } from "vitest";

import { dependencyCommand, installDependencies, spawnCommand } from "./install.js";
import { captureLogger } from "./test-utils/fixtures.js";

describe("spawnCommand", () => {
  const packages = ["@tabler/icons-react", "radix-ui@^1.4.3"];

  it("runs the package manager directly outside Windows", () => {
    const command = dependencyCommand("pnpm", packages, false);
    expect(spawnCommand(command, "linux")).toEqual({ ...command, shell: false });
    expect(spawnCommand(command, "darwin")).toEqual({ ...command, shell: false });
  });

  it("hands Windows one command line for a shell, with ranges quoted", () => {
    expect(spawnCommand(dependencyCommand("npm", packages, true), "win32")).toEqual({
      command: 'npm install --save-dev @tabler/icons-react "radix-ui@^1.4.3"',
      args: [],
      shell: true,
    });
    for (const packageManager of ["bun", "pnpm", "yarn"] as const) {
      const { command, args, shell } = spawnCommand(
        dependencyCommand(packageManager, ["clsx"], false),
        "win32",
      );
      expect({ command, args, shell }).toEqual({
        command: `${packageManager} add clsx`,
        args: [],
        shell: true,
      });
    }
  });
});

describe("installDependencies", () => {
  function install(dependencies: string[], platform: NodeJS.Platform, status: number | null = 0) {
    const calls: Array<{ command: string; args: string[]; shell: boolean }> = [];
    const result = installDependencies({
      cwd: "/project",
      packageManager: "npm",
      dependencies,
      log: captureLogger().logger,
      platform,
      runner: (command, args, { shell }) => {
        calls.push({ command, args, shell });
        return status === null ? { status, error: new Error("spawn npm ENOENT") } : { status };
      },
    });
    return { calls, result };
  }

  it("uses a shell on Windows only", async () => {
    const windows = install(["clsx"], "win32");
    await windows.result;
    expect(windows.calls).toEqual([{ command: "npm install clsx", args: [], shell: true }]);

    const linux = install(["clsx"], "linux");
    await linux.result;
    expect(linux.calls).toEqual([{ command: "npm", args: ["install", "clsx"], shell: false }]);
  });

  it("starts nothing when a name could carry a command or an option", async () => {
    for (const name of ["clsx&calc", "clsx | more", '"', "%COMSPEC%", "$(id)", "clsx\ncalc", "-g"]) {
      for (const platform of ["win32", "linux"] as const) {
        const { calls, result } = install([name], platform);
        await expect(result).rejects.toThrow(/not an npm package name/);
        expect(calls).toEqual([]);
      }
    }
  });

  it("says when the package manager could not be started", async () => {
    await expect(install(["clsx"], "linux", null).result).rejects.toThrow(
      "Could not start npm (spawn npm ENOENT). Install the packages yourself with: npm install clsx",
    );
  });
});
