const tsParser = require("@typescript-eslint/parser");

/** @type {import("eslint").Linter.FlatConfig} */
module.exports = [
  {
    ignores: ["*.json"],
  },
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: "module",
      },
    },
    plugins: {
    "@typescript-eslint": require("@typescript-eslint/eslint-plugin"),
    "unused-imports": require("eslint-plugin-unused-imports"),
    },
    extends: [
      "eslint:recommended",
      "plugin:@typescript-eslint/recommended",
      "plugin:next/core-web-vitals"
    ],
    rules: {
      semi: ["warn", "always"],
      quotes: ["warn", "double"],
      "no-console": ["warn"],
      "valid-typeof": ["error"],

      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
];
