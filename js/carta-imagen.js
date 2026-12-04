/* La carta de hoy como imagen: se dibuja en el navegador (sin servidor) para descargarla o compartirla. */
(() => {
  const R = window.RESTAURANTE || {};
  const W = 1080, H = 1350; // formato vertical 4:5 (se ve bien en WhatsApp, Facebook e Instagram)
  const C = { negro: "#0b0709", fucsia: "#d6127f", neon: "#ff2e9f", amarillo: "#ffd21f", crema: "#fff7ea", texto: "#2a1419", suave: "#7a5d64" };
  const WEB = "gzus1204.github.io/ramadita-web";
  const HOJA = ["M30 22C22 12 10 12 3 18c10-2 18 0 27 4z", "M30 22c-4-10-1-17 5-21-2 9-2 14-5 21z", "M30 22c9-8 21-8 29-2-11 0-18 1-29 2z", "M30 22c7-1 15 3 19 12-6-6-12-9-19-12z", "M30 22c-8 0-15 6-17 14 5-6 11-10 17-14z"];

  const acciones = document.getElementById("carta-acciones");
  const btnBajar = document.getElementById("carta-descargar");
  const btnCompartir = document.getElementById("carta-compartir");
  const aviso = document.getElementById("acceso-aviso");
  const avisar = (m) => { if (!aviso) return; aviso.textContent = m; aviso.classList.add("ver"); clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove("ver"), 3200); };

  const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const fechaISO = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

  function palma(ctx, x, y, escala, giro, color, alfa) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.scale(escala, escala); ctx.globalAlpha = alfa; ctx.fillStyle = color;
    HOJA.forEach((d) => ctx.fill(new Path2D(d)));
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke(new Path2D("M32 60c1-14 1-26-2-38"));
    ctx.restore();
  }

  // Parte el texto en líneas que quepan en "ancho"
  function lineas(ctx, texto, ancho) {
    const out = []; let l = "";
    texto.split(/\s+/).forEach((p) => { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > ancho && l) { out.push(l); l = p; } else l = t; });
    if (l) out.push(l);
    return out;
  }

  function redondo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  async function dibujar() {
    const carta = window.cartaHoyActual;
    await Promise.all(["800 30px Karla", "700 30px Karla", "700 30px Nunito", "40px 'Titan One'", "40px Lobster"].map((f) => document.fonts.load(f).catch(() => {})));
    const logo = await cargar(R.logo || "img/logo.png");
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");

    // Fondo negro con brillo fucsia y palmeras
    ctx.fillStyle = C.negro; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(W / 2, 170, 40, W / 2, 170, 620);
    g.addColorStop(0, "rgba(214,18,127,.45)"); g.addColorStop(1, "rgba(214,18,127,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    palma(ctx, -40, 40, 5.2, -0.35, C.fucsia, 0.22);
    palma(ctx, W - 250, -30, 5.4, 0.4, C.fucsia, 0.18);
    palma(ctx, W - 120, H - 300, 4.2, 0.9, C.amarillo, 0.08);

    // Logo y título
    if (logo) { const lh = 172, lw = logo.width * (lh / logo.height); ctx.drawImage(logo, (W - lw) / 2, 24, lw, lh); }
    ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.shadowColor = C.neon; ctx.shadowBlur = 26;
    ctx.font = "82px Lobster"; ctx.fillText("Menú del día", W / 2, 278);
    ctx.shadowBlur = 0;
    ctx.font = "800 30px Karla"; ctx.fillStyle = C.amarillo;
    const fecha = (carta.fechaTexto || "").replace(/^Hoy,\s*/i, "").replace(/^Última carta publicada:\s*/i, "");
    ctx.fillText(fecha ? fecha.charAt(0).toUpperCase() + fecha.slice(1) : "Hoy", W / 2, 322);

    // Tarjeta crema
    const tx = 40, ty = 350, tw = W - 80, th = H - ty - 158;
    ctx.save(); ctx.shadowColor = "rgba(255,46,159,.55)"; ctx.shadowBlur = 40;
    redondo(ctx, tx, ty, tw, th, 34); ctx.fillStyle = C.crema; ctx.fill(); ctx.restore();
    redondo(ctx, tx + 12, ty + 12, tw - 24, th - 24, 26); ctx.strokeStyle = "rgba(214,18,127,.35)"; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);

    /* Distribución: arriba las secciones cortas (Entradas, Platos extra…) una al lado de otra;
       abajo los Segundos/Almuerzos a todo el ancho, con sus platos repartidos en dos columnas.
       Así las columnas quedan parejas y la letra sale lo más grande posible. */
    const secs = carta.secciones;
    const esPrincipal = (s) => /segundo|almuerzo|fondo/i.test(s.titulo);
    const laterales = secs.filter((s) => !esPrincipal(s)), principales = secs.filter(esPrincipal);
    const filas = [];
    if (laterales.length) filas.push(laterales.length === 1 ? [{ sec: laterales[0], cols: 2 }] : laterales.slice(0, 3).map((sec) => ({ sec, cols: 1 })));
    laterales.slice(3).forEach((sec) => filas.push([{ sec, cols: 2 }]));
    principales.forEach((sec) => filas.push([{ sec, cols: 2 }]));
    const izq = tx + 44, ancho = tw - 88, hueco = 34, arriba = ty + 40, abajo = ty + th - 34;

    // Dibuja (o solo mide, si pintar es false) una sección; devuelve su alto
    const seccion = (sec, x, w, cols, f, y0, pintar) => {
      const colW = (w - (cols - 1) * hueco) / cols, ft = Math.round(f * 1.25);
      let y = y0 + ft;
      if (pintar) {
        ctx.textAlign = "left"; ctx.fillStyle = C.fucsia; ctx.font = `${ft}px 'Titan One'`; ctx.fillText(sec.titulo, x, y);
        ctx.fillStyle = C.amarillo; redondo(ctx, x, y + 10, Math.min(ctx.measureText(sec.titulo).width, 150), 6, 3); ctx.fill();
      }
      y += 16 + f * 0.35;
      ctx.font = `700 ${f}px Nunito`;
      const items = sec.platos.map((p) => lineas(ctx, p.nombre, colW - 30));
      const altoItem = (ls) => ls.length * f * 1.2 + f * 0.32;
      // reparte los platos en columnas parejas (por alto, respetando el orden)
      const total = items.reduce((a, ls) => a + altoItem(ls), 0);
      let c = 0, yc = y, acum = 0, maxY = y;
      items.forEach((ls) => {
        if (cols > 1 && c < cols - 1 && acum >= total / cols - 1) { c++; yc = y; acum = 0; }
        const xc = x + c * (colW + hueco);
        if (pintar) {
          ctx.fillStyle = C.fucsia; ctx.beginPath(); ctx.arc(xc + 8, yc + f * 0.62, f * 0.19, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.texto; ctx.font = `700 ${f}px Nunito`;
          ls.forEach((l, k) => ctx.fillText(l, xc + 28, yc + f * 0.92 + k * f * 1.2));
        }
        yc += altoItem(ls); acum += altoItem(ls); maxY = Math.max(maxY, yc);
      });
      return maxY - y0;
    };
    const altoTotal = (f, pintar) => {
      let y = arriba;
      filas.forEach((fila, i) => {
        if (i) {
          y += f * 0.55;
          if (pintar) { ctx.strokeStyle = "rgba(214,18,127,.18)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(izq, y); ctx.lineTo(izq + ancho, y); ctx.stroke(); }
          y += f * 0.55;
        }
        const w = (ancho - (fila.length - 1) * hueco) / fila.length;
        y += Math.max(...fila.map((b, k) => seccion(b.sec, izq + k * (w + hueco), w, b.cols, f, y, pintar)));
      });
      return y - arriba;
    };
    // la letra más grande con la que todo entra
    let f = 46;
    while (f > 18 && altoTotal(f, false) > abajo - arriba) f -= 1;
    altoTotal(f, true);

    // Pie: WhatsApp, dirección y web
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff"; ctx.font = "800 36px Karla";
    ctx.fillText("Pide o separa tu plato: " + (R.telefono || ""), W / 2, H - 96);
    ctx.fillStyle = "#e9d9df"; ctx.font = "600 26px Karla";
    ctx.fillText((R.direccion || "").replace(/,\s*Lima$/, "") + "  ·  " + WEB, W / 2, H - 54);
    ctx.fillStyle = C.neon; ctx.fillRect(0, H - 14, W, 14);

    return new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.92));
  }

  const nombre = () => `carta-la-ramadita-${fechaISO()}.jpg`;

  function bajar(blob) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: nombre() });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function conEspera(btn, tarea) {
    btn.setAttribute("aria-busy", "true");
    try { await tarea(await dibujar()); } catch (e) { console.error(e); avisar("No se pudo crear la imagen. Intenta de nuevo."); }
    btn.removeAttribute("aria-busy");
  }

  btnBajar.addEventListener("click", () => conEspera(btnBajar, async (blob) => { bajar(blob); avisar("¡Carta descargada!"); }));

  btnCompartir.addEventListener("click", () => conEspera(btnCompartir, async (blob) => {
    const archivo = new File([blob], nombre(), { type: "image/jpeg" });
    const datos = { files: [archivo], title: "Carta de hoy · La Ramadita de Grau", text: "Mira la carta de hoy de La Ramadita de Grau 🍗🌴 https://" + WEB + "/" };
    // Celular y también PC con Windows/Mac (Chrome, Edge, Safari): abre el menú de compartir del sistema
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try { await navigator.share(datos); } catch (e) { if (e.name !== "AbortError") throw e; }
      return;
    }
    // Navegadores sin ese menú: copiar la imagen para pegarla (Ctrl+V) en WhatsApp Web o Facebook, y además descargarla
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": await aPng(blob) })]);
      avisar("Imagen copiada: pégala con Ctrl+V en WhatsApp o Facebook");
    } catch {
      bajar(blob); avisar("Imagen descargada: compártela desde tu carpeta de descargas");
    }
  }));

  // El portapapeles solo acepta PNG
  async function aPng(blob) {
    const img = await cargar(URL.createObjectURL(blob));
    const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
    cv.getContext("2d").drawImage(img, 0, 0);
    return new Promise((ok) => cv.toBlob(ok, "image/png"));
  }

  const mostrar = () => { if (window.cartaHoyActual) acciones.hidden = false; };
  document.addEventListener("carta-lista", mostrar);
  mostrar();
})();
