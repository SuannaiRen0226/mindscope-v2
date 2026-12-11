import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextConfigRequire = createRequire(require.resolve("eslint-config-next"));

const nextPlugin = nextConfigRequire("@next/eslint-plugin-next");
const reactPlugin = nextConfigRequire("eslint-plugin-react");
const reactHooksPlugin = nextConfigRequire("eslint-plugin-react-hooks");
const jsxA11yPlugin = nextConfigRequire("eslint-plugin-jsx-a11y");
const tsPlugin = nextConfigRequire("@typescript-eslint/eslint-plugin");

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "data/**",
      "node_modules/**",
      "next-env.d.ts",
    ],
  },
  ...tsPlugin.configs["flat/recommended"],
  nextPlugin.flatConfig.coreWebVitals,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "jsx-a11y": jsxA11yPlugin,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      ...reactHooksPlugin.configs["recommended-latest"].rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "jsx-a11y/alt-text": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
];

export default eslintConfig;

