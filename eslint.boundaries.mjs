/**
 * Matriz de dependencias de la skill nextjs-clean-architecture (sección 5).
 * Cubre la estructura destino (`src/modules/<m>/<capa>`) y la heredada (`src/<capa>`),
 * que se vacía a medida que se migra cada módulo.
 */
import boundaries from "eslint-plugin-boundaries"

const LAYERS = ["domain", "application", "infrastructure", "presentation", "composition"]
const legacy = (layer) => `legacy-${layer}`

/** Qué puede importar cada capa: otras capas de su mismo módulo y piezas compartidas. */
const MATRIX = {
  domain: { layers: ["domain"], shared: ["kernel"] },
  application: { layers: ["domain", "application"], shared: ["kernel", "module-api"] },
  infrastructure: {
    layers: ["domain", "application", "infrastructure"],
    shared: ["kernel", "shared-lib", "shared-infrastructure"],
  },
  presentation: {
    layers: ["application", "presentation", "composition"],
    shared: ["kernel", "shared-ui", "shared-lib", "module-api", "styles"],
  },
  composition: {
    layers: ["domain", "application", "infrastructure", "composition"],
    shared: ["kernel", "shared-infrastructure", "module-api"],
  },
}

const ELEMENTS = [
  ...LAYERS.map((layer) => ({ type: layer, pattern: `src/modules/*/${layer}`, capture: ["module"] })),
  // Archivos sueltos de la raíz del módulo (su `index.ts`); las capas ya coincidieron arriba.
  { type: "module-api", pattern: "src/modules/*", capture: ["module"] },
  { type: "kernel", pattern: "src/shared/kernel" },
  { type: "shared-ui", pattern: "src/shared/ui" },
  { type: "shared-lib", pattern: "src/shared/lib" },
  { type: "shared-infrastructure", pattern: "src/shared/infrastructure" },
  // `composition` antes que `infrastructure`: gana el primer patrón que coincide.
  { type: legacy("composition"), pattern: "src/infrastructure/composition" },
  ...LAYERS.filter((layer) => layer !== "composition").map((layer) => ({ type: legacy(layer), pattern: `src/${layer}` })),
  { type: "app", pattern: "src/app" },
  { type: "styles", pattern: "src/styles" },
]

const from = (type) => ({ element: { type } })
const to = (types) => ({ to: { element: { types } } })
const sameModule = (types) => ({ to: { element: { types, captured: { module: "{{ from.element.captured.module }}" } } } })

const layerPolicies = LAYERS.flatMap((layer) => {
  const { layers, shared } = MATRIX[layer]
  return [
    { from: from(layer), allow: sameModule(layers) },
    { from: from(layer), allow: to(shared) },
    { from: from(legacy(layer)), allow: to([...layers.map(legacy), ...shared]) },
  ]
})

/** El dominio solo se admite en presentación como importación de tipos. */
const presentationTypePolicies = [
  { from: from("presentation"), allow: { ...sameModule(["domain"]), dependency: { kind: "type" } } },
  { from: from(legacy("presentation")), allow: { ...to([legacy("domain")]), dependency: { kind: "type" } } },
]

const sharedPolicies = [
  { from: from("kernel"), allow: to(["kernel"]) },
  { from: from("shared-lib"), allow: to(["shared-lib", "kernel"]) },
  { from: from("shared-ui"), allow: to(["shared-ui", "shared-lib", "kernel"]) },
  { from: from("shared-infrastructure"), allow: to(["shared-infrastructure", "shared-lib", "kernel"]) },
  { from: from("module-api"), allow: sameModule(["domain", "application", "presentation", "composition"]) },
  { from: { file: { categories: "proxy" } }, allow: to(["composition", "module-api"]) },
  {
    from: from("app"),
    allow: to([
      "app", "presentation", "composition", "module-api",
      legacy("presentation"), legacy("composition"),
      "kernel", "shared-ui", "shared-lib", "shared-infrastructure", "styles",
    ]),
  },
]

/** @param {"warn" | "error"} severity */
export const boundariesConfig = (severity = "warn") => ({
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/**/*.test.ts"],
  plugins: { boundaries },
  settings: {
    "boundaries/include": ["src/**/*"],
    "boundaries/elements": ELEMENTS,
    "boundaries/files": [{ pattern: "src/proxy.ts", category: "proxy" }],
    "import/resolver": { typescript: { alwaysTryTypes: true } },
  },
  rules: {
    "boundaries/dependencies": [
      severity,
      { default: "disallow", policies: [...layerPolicies, ...presentationTypePolicies, ...sharedPolicies] },
    ],
    "boundaries/no-unknown-files": severity,
  },
})
