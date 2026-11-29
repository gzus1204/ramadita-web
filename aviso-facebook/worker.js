/* Aviso instantáneo de Facebook -> GitHub (Cloudflare Worker, gratis).
   Cuando la página publica algo, Facebook llama a este servicio y este le pide a GitHub
   que ejecute "Carta del día". Así la carta sale en la web en 1-2 minutos.

   Variables (Cloudflare > Worker > Settings > Variables and Secrets, tipo "Secret"):
     VERIFY_TOKEN   palabra secreta inventada por ti (la misma que pones en Meta)
     FB_APP_SECRET  "Clave secreta de la app" de Meta (Configuración > Básica)
     GITHUB_TOKEN   token de GitHub con permiso "Actions: Read and write" solo en ramadita-web */

const REPO = "gzus1204/ramadita-web";
const FLUJO = "carta-del-dia.yml";

async function firmaValida(cuerpo, cabecera, secreto) {
  if (!cabecera || !cabecera.startsWith("sha256=")) return false;
  const clave = await crypto.subtle.importKey("raw", new TextEncoder().encode(secreto),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const firma = await crypto.subtle.sign("HMAC", clave, new TextEncoder().encode(cuerpo));
  const hex = [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const esperado = cabecera.slice(7);
  if (hex.length !== esperado.length) return false;
  let dif = 0;
  for (let i = 0; i < hex.length; i++) dif |= hex.charCodeAt(i) ^ esperado.charCodeAt(i);
  return dif === 0;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    // 1) Meta comprueba que el servicio es nuestro
    if (req.method === "GET") {
      if (url.searchParams.get("hub.mode") === "subscribe" &&
          url.searchParams.get("hub.verify_token") === env.VERIFY_TOKEN) {
        return new Response(url.searchParams.get("hub.challenge") || "", { status: 200 });
      }
      return new Response("ok", { status: 200 });
    }

    // 2) Aviso de una publicación nueva
    if (req.method === "POST") {
      const cuerpo = await req.text();
      if (!(await firmaValida(cuerpo, req.headers.get("x-hub-signature-256"), env.FB_APP_SECRET))) {
        return new Response("firma inválida", { status: 401 });
      }
      let datos = {};
      try { datos = JSON.parse(cuerpo); } catch { /* vacío */ }
      const esPublicacion = (datos.entry || []).some((e) => (e.changes || []).some((c) =>
        c.field === "feed" && c.value && ["status", "photo", "post", "share"].includes(c.value.item) &&
        c.value.verb !== "remove"));
      if (esPublicacion) {
        const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${FLUJO}/dispatches`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "carta-ramadita",
          },
          body: JSON.stringify({ ref: "main" }),
        });
        console.log("GitHub respondió", r.status);
      }
      return new Response("ok", { status: 200 }); // Meta solo necesita un 200 rápido
    }
    return new Response("no", { status: 405 });
  },
};
