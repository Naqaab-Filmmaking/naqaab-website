import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["src/components/studio/**"], rules: { "@next/next/no-img-element": "off" } },
  {
    // Fixed words go inside <T>, so the Studio can change them (STUDIO.md).
    files: ["src/app/(site)/**/*.tsx", "src/components/**/*.tsx"],
    ignores: ["src/components/studio/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "JSXElement:not([openingElement.name.name=/^(T|option|title|style)$/]) > JSXText[value=/[A-Za-z]{2}/]", message: "Put fixed words inside <T>, so the Studio can change them." },
        { selector: "JSXFragment > JSXText[value=/[A-Za-z]{2}/]", message: "Put fixed words inside <T>, so the Studio can change them." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-qa/**",
    ".next-lh/**",
    "1/**",
    "qa-report/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
