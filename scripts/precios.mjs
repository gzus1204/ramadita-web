/* Precios de la carta de hoy. NO vienen de Facebook (ahí se publica sin precios): los manda el generador
   de cartas al flujo "Precios del día" y se guardan en data/precios-hoy.json, separados por fecha.
   Aquí se le pone a cada plato de data/carta-hoy.json su precio, buscándolo por sección y nombre.

   Uso:  PRECIOS='{"fecha":"2027-01-02","platos":[{"seccion":"Segundos","nombre":"Ají de gallina","precio":12}]}' node scripts/precios.mjs */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { buscarPlato } from "./fotos-afiche.mjs";

const CARTA = new URL("../data/carta-hoy.json", import.meta.url);
const PRECIOS = new URL("../data/precios-hoy.json", import.meta.url);
const SECCIONES = ["Entradas", "Segundos", "Platos extra"];
const leer = async (u, vacio) => { try { return JSON.parse(await readFile(u, "utf8")); } catch { return vacio; } };
const guardar = (u, j) => writeFile(u, JSON.stringify(j, null, 2) + "\n", "utf8");

// Revisa lo recibido: solo fecha, sección, nombre y un precio razonable
export function validar(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d.fecha) || !Array.isArray(d.platos) || d.platos.length > 100) throw new Error("Los precios recibidos no son válidos.");
  const platos = d.platos.map((p) => ({ seccion: String(p.seccion), nombre: String(p.nombre).replace(/\s+/g, " ").trim().slice(0, 140), precio: Math.round(Number(p.precio) * 100) / 100 }));
  if (platos.some((p) => !SECCIONES.includes(p.seccion) || !p.nombre || !(p.precio > 0 && p.precio < 1000))) throw new Error("Hay un plato o precio no válido.");
  return { fecha: d.fecha, platos };
}

// Pone los precios en la carta de esa misma fecha; un plato sin precio queda solo con su nombre
export function ponerPrecios(carta, guardados) {
  const lista = guardados && guardados[carta.fecha];
  if (!lista) return carta;
  const buscar = (nombre, platos) => { const n = buscarPlato(nombre, platos.map((p) => p.nombre), 0.1); return n && platos.find((p) => p.nombre === n).precio; };
  for (const s of carta.secciones) for (const p of s.platos) {
    delete p.precio;
    const precio = buscar(p.nombre, lista.filter((x) => x.seccion === s.titulo)) || buscar(p.nombre, lista);
    if (precio) p.precio = precio;
  }
  return carta;
}

export const preciosGuardados = () => leer(PRECIOS, {});

async function main() {
  const guardados = await preciosGuardados();
  if (process.env.PRECIOS) {
    const { fecha, platos } = validar(JSON.parse(process.env.PRECIOS));
    guardados[fecha] = platos;
    for (const f of Object.keys(guardados).sort().slice(0, -3)) delete guardados[f]; // solo los tres últimos días
    await guardar(PRECIOS, guardados);
    console.log(`Precios del ${fecha}: ${platos.length}`);
  }
  const carta = await leer(CARTA, null);
  if (!carta) return;
  await guardar(CARTA, ponerPrecios(carta, guardados));
  console.log(`Carta del ${carta.fecha}: ${carta.secciones.flatMap((s) => s.platos).filter((p) => p.precio).length} platos con precio`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error("Error:", e.message); process.exit(1); });
