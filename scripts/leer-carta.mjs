/* Convierte el texto de la publicación diaria de Facebook en la carta de hoy.
   Reconoce los títulos "Entradas:", "Almuerzos:" / "Segundos:" y "Platos extra:" (con o sin emojis)
   y toma cada renglón siguiente como un plato, hasta encontrar otro título o una línea que no es plato
   (dirección, horario, despedida...). */

const SECCIONES = [
  { titulo: "Entradas", patron: /^entradas?\b/i },
  { titulo: "Segundos", patron: /^(almuerzos?|segundos?|platos de fondo)\b/i },
  { titulo: "Platos extra", patron: /^platos? extras?\b/i },
];

// Renglones que cierran una lista (no son platos).
const FIN = /(av\.|avenida|jr\.|calle|huaral|horario|te esperamos|ver menos|ver más|brazos abiertos|sabe mejor|whatsapp|\d{3}\s?\d{3}\s?\d{3})/i;

const limpiar = (t) => t
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}◆◇♦•●▪▫■□►▶✔✅🔸🔹]/gu, "")
  .replace(/^[\s\-–—*·:]+|[\s\-–—*·:]+$/g, "")
  .replace(/\s{2,}/g, " ");

// Precio al final del renglón: "Ají de gallina — S/ 12.00", "Lomo saltado S/.15", "Chaufa - 14", "Ceviche 20 soles"
const PRECIO = /[\s\-–—:.·]*(?:\bS\s*\/\s*\.?\s*(\d{1,3}(?:[.,]\d{1,2})?)(?:\s*soles)?|\s(\d{1,3}(?:[.,]\d{1,2})?)\s*soles|\s[\-–—]\s*(\d{1,3}(?:[.,]\d{1,2})?))$/i;
function separarPrecio(linea) {
  const m = linea.match(PRECIO);
  const precio = m ? Number((m[1] || m[2] || m[3]).replace(",", ".")) : 0;
  return m && m.index > 0 ? { nombre: linea.slice(0, m.index).trim(), precio } : { nombre: linea, precio: 0 };
}

export function leerCarta(texto) {
  const secciones = [];
  let actual = null;
  for (const bruto of String(texto || "").split(/\r?\n/)) {
    const linea = limpiar(bruto);
    if (!linea) continue;
    const sec = SECCIONES.find((s) => s.patron.test(linea));
    if (sec) {
      actual = secciones.find((s) => s.titulo === sec.titulo) || { titulo: sec.titulo, platos: [] };
      if (!secciones.includes(actual)) secciones.push(actual);
      continue;
    }
    if (!actual) continue;
    const { nombre: plato, precio } = separarPrecio(linea);
    if (FIN.test(plato) || plato.length > 60 || /^men[uú] del d[ií]a/i.test(linea)) { actual = null; continue; }
    const nombre = plato.charAt(0).toUpperCase() + plato.slice(1);
    if (!actual.platos.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase())) actual.platos.push(precio > 0 ? { nombre, precio } : { nombre });
  }
  return secciones.filter((s) => s.platos.length);
}
