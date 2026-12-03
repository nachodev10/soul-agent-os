import { spanish } from './es.mjs';

// Traduce textos de la app al español sobre los archivos de upstream.
// Cada par es [texto en inglés, texto en español], o [buscar, reemplazo, marca] cuando el reemplazo contiene el texto buscado.
// Se reemplazan todas las apariciones en el archivo.
// Si un par ya no coincide con upstream, la sincronización sigue y ese texto queda en inglés hasta actualizar es.mjs.
export function applySpanish({ read, write, exists }) {
  const misses = [];
  for (const [path, pairs] of Object.entries(spanish)) {
    if (!exists(path)) {
      misses.push(`${path} (archivo no encontrado)`);
      continue;
    }
    let text = read(path);
    for (const [from, to, done] of pairs) {
      if (!done && to.includes(from))
        throw new Error(`${path}: el reemplazo de "${from}" lo contiene; añade una marca`);
      if (done && text.includes(done)) continue;
      if (text.includes(from)) text = text.replaceAll(from, to);
      else if (!text.includes(done ?? to)) misses.push(`${path}: ${from.slice(0, 70)}`);
    }
    write(path, text);
  }
  return misses;
}
