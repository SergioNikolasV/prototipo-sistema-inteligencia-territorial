// Genera las geometrías normalizadas que descarga el mapa. Lo ejecutan `pnpm dev` y `pnpm build`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { normalizeCollection } from "../src/modules/territory/infrastructure/geo/dane-features.mjs"

const require = createRequire(import.meta.url)
const outDir = new URL("../public/geo/", import.meta.url)
mkdirSync(outDir, { recursive: true })

for (const [layer, source] of [["municipality", "municipalities"], ["department", "departments"]]) {
  const raw = JSON.parse(readFileSync(require.resolve(`@john-guerra/geo-colombia/geojson/${source}`), "utf8"))
  const target = new URL(`${layer}.json`, outDir)
  writeFileSync(target, JSON.stringify(normalizeCollection(raw)))
  console.log(`geo: ${fileURLToPath(target)}`)
}
