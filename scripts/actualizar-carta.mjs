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

const API = "https://graph.facebook.com/v21.0";
async function graph(ruta, token) {
  const r = await fetch(`${API}/${ruta}${ruta.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(token)}`);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error ? j.error.message : `HTTP ${r.status}`);
  return j;
}

/* Acepta un token de usuario o de página. Con token de usuario busca la página (por nombre o id)
   en /me/accounts y usa el token propio de la página; con token de página usa /me. */
async function paginaYToken(token, pista) {
  try {
    const cuentas = (await graph("me/accounts?fields=id,name,access_token&limit=50", token)).data || [];
    if (cuentas.length) {
      const p = cuentas.find((c) => c.id === pista) || cuentas.find((c) => /ramadita/i.test(c.name)) || cuentas[0];
      console.log(`Página encontrada: ${p.name}`);
      return { id: p.id, token: p.access_token };
    }
  } catch { /* es un token de página */ }
  const yo = await graph("me?fields=id,name", token);
  console.log(`Token de la página: ${yo.name}`);
  return { id: yo.id, token };
}

async function textoDesdeFacebook() {
  const { FB_PAGE_ID: pista, FB_PAGE_TOKEN: tokenGuardado } = process.env;
  if (!tokenGuardado) throw new Error("Falta FB_PAGE_TOKEN.");
  let j;
  try {
    const { id, token } = await paginaYToken(tokenGuardado, pista);
    j = await graph(`${id}/posts?fields=message,created_time,permalink_url&limit=10`, token);
  } catch (e) { throw new Error(`Facebook respondió: ${e.message}`); }
  const vistos = (j.data || []).map((p) => ({ hora: p.created_time, texto: (p.message || "(sin texto)").slice(0, 80), carta: !!(p.message && leerCarta(p.message).length) }));
  await mkdir(new URL("../data/", import.meta.url), { recursive: true });
  await writeFile(new URL("../data/carta-revision.json", import.meta.url), JSON.stringify({ revisado: new Date().toISOString(), publicaciones: vistos }, null, 2) + "
", "utf8");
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
