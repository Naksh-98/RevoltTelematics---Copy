import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // `const { id: _id, ...rest } = x` is how a field is left out.
    rules: { "@typescript-eslint/no-unused-vars": ["warn", { ignoreRestSiblings: true }] },
  },
  {
    // Screens get data from the API services, never straight from the demo data.
    files: ["src/app/**", "src/components/**", "src/hooks/**", "src/server-actions/**"],
    rules: { "no-restricted-imports": ["error", { patterns: ["@/lib/api/mock/*"] }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
