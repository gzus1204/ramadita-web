/* Recorta las fotos del afiche diario ("Especiales del día") que va en la publicación de Facebook
   y las guarda en img/carta-hoy/, para que la carta de la web muestre los platos de ese día.

   El afiche tiene fotos separadas por franjas color vino con el nombre del plato. Se buscan las franjas,
   se lee el nombre de cada una y la foto solo se usa si ese plato está en data/carta-hoy.json.

   Uso: node scripts/fotos-afiche.mjs afiche.jpg      (necesita: sharp y tesseract.js) */
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const JSON_CARTA = new URL("../data/carta-hoy.json", import.meta.url);
const CARPETA = new URL("../img/carta-hoy/", import.meta.url);

// sin tildes, signos, letras sueltas ni espacios ("AJÍDE GALLINA" y "Ají de gallina" quedan iguales)
const simple = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z\s]/g, "").replace(/(^|\s)[a-z](?=\s|$)/g, " ").replace(/\s+/g, "");
function distancia(a, b) {
  let fila = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) nueva[j] = Math.min(nueva[j - 1] + 1, fila[j] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = nueva;
  }
  return fila[b.length];
}
// Plato de la carta que corresponde al nombre leído (tolera pequeños errores de lectura)
export function buscarPlato(leido, platos, tolerancia = 0.22) {
  const a = simple(leido);
  if (a.length < 4) return null;
  const [mejor] = platos.map((p) => ({ p, d: distancia(a, simple(p)) / Math.max(a.length, simple(p).length) })).sort((x, y) => x.d - y.d);
  return mejor && mejor.d <= tolerancia ? mejor.p : null;
}

const vino = (r, g, b) => r > 38 && r < 150 && g < 42 && b > 14 && b < 105 && r > g * 2.2 && b > g * 1.2;
const fucsia = (r, g, b) => r > 135 && g < 85 && b > 70 && r - g > 90;

// Busca las franjas de nombres en una mitad del afiche (o en todo el ancho) y la foto que hay encima de cada una
function celdas({ data, info: { width: W, height: H, channels: c } }, x0, x1) {
  const franja = [];
  for (let y = 0; y < H; y++) {
    let n = 0;
    for (let x = x0; x < x1; x++) { const i = (y * W + x) * c; if (vino(data[i], data[i + 1], data[i + 2]) || fucsia(data[i], data[i + 1], data[i + 2])) n++; }
    franja[y] = n / (x1 - x0) > 0.3;
  }
  const tramos = [];
  for (let y = Math.round(H * 0.225), ini = -1, hueco = 0; y < H * 0.96; y++) {
    if (franja[y]) { if (ini < 0) ini = y; hueco = 0; }
    else if (ini >= 0 && ++hueco > H * 0.028) { tramos.push([ini, y - hueco]); ini = -1; hueco = 0; }
  }
  const nombres = tramos.filter(([a, b]) => b - a > H * 0.022 && b - a < H * 0.09);
  return nombres.map(([a, b]) => {
    const antes = tramos.filter(([, fin]) => fin < a - H * 0.05).pop();
    const y0 = antes ? antes[1] + 1 : Math.round(H * 0.245); // la primera fila empieza bajo el título
    return { y0, y1: a - 1, a, b, x0, x1 };
  }).filter((z) => z.y1 - z.y0 > H * 0.1 && z.y1 - z.y0 < H * 0.26);
}

export async function fotosDelAfiche(archivo, platos) {
  const [{ default: sharp }, { createWorker, PSM }] = await Promise.all([import("sharp"), import("tesseract.js")]);
  const original = await readFile(archivo);
  const img = await sharp(original).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = img.info, m = Math.round(W * 0.008), medio = Math.round(W / 2);
  const mitades = [...celdas(img, m, medio - m), ...celdas(img, medio + m, W - m)];
  // la última fila es una sola foto ancha: sus dos mitades tienen la franja a la misma altura y el nombre al centro
  const abajo = Math.max(...mitades.map((z) => z.a));
  const ancha = mitades.filter((z) => abajo - z.a < H * 0.03);
  const zonas = mitades.filter((z) => !ancha.includes(z));
  if (ancha.length) zonas.push({ x0: m, x1: W - m, y0: Math.max(...ancha.map((z) => z.y0)), y1: Math.min(...ancha.map((z) => z.y1)), a: Math.min(...ancha.map((z) => z.a)), b: Math.max(...ancha.map((z) => z.b)) });

  const lector = await createWorker("spa");
  await lector.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
  const fotos = [];
  try {
    for (const z of zonas) {
      const recorte = { left: z.x0, top: Math.max(0, z.a - 2), width: z.x1 - z.x0, height: Math.min(H - z.a, z.b - z.a + 6) };
      const franja = await sharp(original).extract(recorte).resize({ width: Math.round((recorte.width / W) * 2048) }).extractChannel("green").negate().normalise().png().toBuffer();
      const leido = (await lector.recognize(franja)).data.text.replace(/\s+/g, " ").trim();
      const nombre = buscarPlato(leido, platos);
      console.log(`  "${leido}" → ${nombre || "no está en la carta"}`);
      if (!nombre || fotos.some((f) => f.nombre === nombre)) continue;
      const aire = Math.round(H * 0.004);
      const foto = await sharp(original).extract({ left: z.x0 + aire, top: z.y0 + aire, width: z.x1 - z.x0 - aire * 2, height: z.y1 - z.y0 - aire * 2 }).webp({ quality: 80 }).toBuffer();
      fotos.push({ nombre, foto });
    }
  } finally { await lector.terminate(); }
  return fotos;
}

async function main() {
  const archivo = process.argv[2];
  if (!archivo || !existsSync(archivo)) { console.log("Sin afiche nuevo."); return; }
  const carta = JSON.parse(await readFile(JSON_CARTA, "utf8"));
  if (carta.fotos && carta.fotos.length) { console.log("La carta ya tiene sus fotos."); return; }
  const fotos = await fotosDelAfiche(archivo, carta.secciones.flatMap((s) => s.platos.map((p) => p.nombre)));
  if (!fotos.length) { console.log("No se reconocieron fotos en el afiche: la carta sale sin fotos."); return; }
  await rm(CARPETA, { recursive: true, force: true });
  await mkdir(CARPETA, { recursive: true });
  const version = Date.now().toString(36);
  carta.fotos = [];
  for (const [i, f] of fotos.entries()) {
    await writeFile(new URL(`${i + 1}.webp`, CARPETA), f.foto);
    carta.fotos.push({ nombre: f.nombre, foto: `img/carta-hoy/${i + 1}.webp?v=${version}` });
  }
  await writeFile(JSON_CARTA, JSON.stringify(carta, null, 2) + "\n", "utf8");
  console.log(`Fotos de la carta: ${fotos.length}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error("Error:", e.message); process.exit(1); });
