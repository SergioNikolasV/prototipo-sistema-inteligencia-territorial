import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import { boundariesConfig } from "./eslint.boundaries.mjs"

/** Los límites entre capas propias los impone `boundaries`; aquí se vetan las librerías externas. */
const FRAMEWORKS = [
  { group: ["react", "react-dom", "react/*", "next", "next/*"], message: "Esta capa debe ser independiente del framework." },
  { group: ["lucide-react", "react-simple-maps", "@john-guerra/*"], message: "Esta capa no depende de librerías de UI ni de datos externos." },
]

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "backend/**"]),
  boundariesConfig("error"),
  {
    files: ["src/modules/*/domain/**", "src/modules/*/application/**", "src/shared/kernel/**"],
    rules: { "no-restricted-imports": ["error", { patterns: FRAMEWORKS }] },
  },
])

export default eslintConfig
