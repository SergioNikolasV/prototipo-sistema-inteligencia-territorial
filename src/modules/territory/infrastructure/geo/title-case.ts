const CONNECTORS = new Set(["de", "del", "la", "las", "los", "el", "y"])
const capitalize = (word: string) => word.charAt(0).toLocaleUpperCase("es-CO") + word.slice(1)

/** El DANE publica los nombres en mayúsculas: «BELÉN DE LOS ANDAQUÍES» → «Belén de los Andaquíes». */
export function toTitleCase(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase("es-CO")
    .split(/\s+/)
    .map((word, position) => {
      if (word.startsWith("d.c")) return word.toLocaleUpperCase("es-CO")
      if (position > 0 && CONNECTORS.has(word)) return word
      return word.split("-").map(capitalize).join("-")
    })
    .join(" ")
}
