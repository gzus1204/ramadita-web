/* Lee la última publicación de la página de Facebook que tenga la carta del día y la guarda en
   data/carta-hoy.json, que la web muestra en "La carta de hoy".

   Uso:
     FB_PAGE_ID=61570904229904 FB_PAGE_TOKEN=xxxx node scripts/actualizar-carta.mjs
     node scripts/actualizar-carta.mjs --texto ejemplo.txt      (prueba sin Facebook)

   El token es secreto: nunca lo pongas en el código ni en la web. En GitHub va como "secret". */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { leerCarta } from "./leer-carta.mjs";

const SALIDA = new URL("../data/carta-hoy.json", import.meta.url);
const fechaLima = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(d);

async function textoDesdeFacebook() {
  const { FB_PAGE_ID: pagina, FB_PAGE_TOKEN: token } = process.env;
  if (!pagina || !token) throw new Error("Faltan FB_PAGE_ID o FB_PAGE_TOKEN.");
  const url = `https://graph.facebook.com/v21.0/${pagina}/posts?fields=message,created_time,permalink_url&limit=10&access_token=${encodeURIComponent(token)}`;
  const r = await fetch(url);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`Facebook respondió: ${j.error ? j.error.message : r.status}`);
  const post = (j.data || []).find((p) => p.message && leerCarta(p.message).length);
  if (!post) throw new Error("No encontré una publicación reciente con la carta (Entradas / Almuerzos / Platos extra).");
  return { texto: post.message, fecha: fechaLima(new Date(post.created_time)), enlace: post.permalink_url };
}

async function main() {
  const i = process.argv.indexOf("--texto");
  const origen = i > 0
    ? { texto: await readFile(process.argv[i + 1], "utf8"), fecha: fechaLima(new Date()), enlace: "" }
    : await textoDesdeFacebook();
  const secciones = leerCarta(origen.texto);
  if (!secciones.length) throw new Error("La publicación no tiene platos reconocibles.");
  const carta = { fecha: origen.fecha, actualizado: new Date().toISOString(), enlace: origen.enlace, secciones };
  await mkdir(new URL("../data/", import.meta.url), { recursive: true });
  await writeFile(SALIDA, JSON.stringify(carta, null, 2) + "\n", "utf8");
  console.log(`Carta del ${carta.fecha}: ` + secciones.map((s) => `${s.titulo} (${s.platos.length})`).join(", "));
}

main().catch((e) => { console.error("Error:", e.message); process.exit(1); });
