import { defineConfig } from "vitest/config";

import base from "./vitest.config.mts";

// Tests that read the exported site in out/. The build script runs them after
// `next build`; the unit tests in src/ need no build and stay separate.
export default defineConfig({
  ...base,
  test: { ...base.test, include: ["tests/**/*.built.test.ts"], testTimeout: 30_000 },
});
