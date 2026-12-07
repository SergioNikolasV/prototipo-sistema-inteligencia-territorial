/**
 * Adaptador anticorrupción: traduce las propiedades DANE (MPIO_CDPMP, DPTO_CCDGO…) al modelo del dominio.
 * Está en JavaScript para que lo compartan el servidor y `scripts/build-geo.mjs`.
 */
export const toDepartmentCode = (raw) => String(raw ?? "").padStart(2, "0")

function toFeatureCode(properties) {
  if (properties.MPIO_CDPMP) return String(properties.MPIO_CDPMP).padStart(5, "0")
  return `${toDepartmentCode(properties.DPTO_CCDGO)}${String(properties.MPIO_CCDGO ?? "001").padStart(3, "0")}`
}

export function normalizeCollection(collection) {
  return {
    type: "FeatureCollection",
    features: collection.features.map(({ geometry, properties }) => ({
      type: "Feature",
      geometry,
      properties: {
        code: toFeatureCode(properties),
        departmentCode: toDepartmentCode(properties.DPTO_CCDGO),
        name: String(properties.MPIO_CNMBR ?? properties.DPTO_CNMBR ?? "Municipio"),
      },
    })),
  }
}
