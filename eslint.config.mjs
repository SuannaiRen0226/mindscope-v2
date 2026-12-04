// MindScope V2.0 — ESLint flat config (Stage 3 fix).
// The repo shipped with only `.eslintrc.json` (legacy format), which
// ESLint 9 refuses to load, so `npm run lint` never actually ran.
// This file migrates to the ESLint 9 flat config via FlatCompat and the
// Next.js core-web-vitals rules. No rules are disabled to hide errors.
import { FlatCompat } from "@eslint/eslintrc";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const config = [
  ...compat.extends("next/core-web-vitals"),
  {
    // Generated output, not source: build output and Playwright reports
    // (minified trace bundles) must never be linted as project code.
    ignores: [".next/**", "node_modules/**", "out/**", "playwright-report/**", "test-results/**"],
  },
];

export default config;
