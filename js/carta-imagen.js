/* La carta de hoy como imagen: se dibuja en el navegador (sin servidor) para descargarla o compartirla. */
(() => {
  const R = window.RESTAURANTE || {};
  const W = 1080, H = 1350; // formato vertical 4:5 (se ve bien en WhatsApp, Facebook e Instagram)
  const WEB = "gzus1204.github.io/ramadita-web";

  const acciones = document.getElementById("carta-acciones");
  const btnBajar = document.getElementById("carta-descargar");
  const btnCompartir = document.getElementById("carta-compartir");
  const aviso = document.getElementById("acceso-aviso");
  const avisar = (m) => { if (!aviso) return; aviso.textContent = m; aviso.classList.add("ver"); clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove("ver"), 3200); };

  const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const fechaISO = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

  // Parte el texto en líneas que quepan en "ancho"
  function lineas(ctx, texto, ancho) {
    const out = []; let l = "";
    texto.split(/\s+/).forEach((p) => { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > ancho && l) { out.push(l); l = p; } else l = t; });
    if (l) out.push(l);
    return out;
  }

  // Icono de la página (símbolo SVG) como imagen, en el color pedido
  function iconoImg(id, color) {
    const sim = document.getElementById("i-" + id);
    if (!sim) return Promise.resolve(null);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="${sim.getAttribute("viewBox")}" color="${color}" fill="${color}">${sim.innerHTML}</svg>`;
    return cargar("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  }
  // Mismo estilo que la carta de la página: tapa con el plato de hoy a la izquierda, platos y fotos a la derecha
  async function dibujar() {
    const carta = window.cartaHoyActual, ORO = "#dcb35c", MARFIL = "#f4efe6", T = 390; // T = ancho de la tapa
    await Promise.all(["40px Marcellus", "40px Sacramento", "500 30px Cabin", "600 30px Cabin"].map((f) => document.fonts.load(f).catch(() => {})));
    const [logo, cuero, wa, ...platos] = await Promise.all([cargar(R.logo || "img/logo.png"), cargar("img/cuero.jpg?v=2"), iconoImg("wa", ORO), ...(carta.fotos || []).slice(0, 5).map((x) => cargar(x.foto))]);
    const estrella = platos[0], lado = platos.slice(1).filter(Boolean);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const texto = (t, x, y, fuente, color, alinear = "left") => { ctx.font = fuente; ctx.fillStyle = color; ctx.textAlign = alinear; ctx.fillText(t, x, y); };
    const linea = (x, y, w, a = "rgba(220,179,92,0)", b = ORO, c = a) => { const l = ctx.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, a); l.addColorStop(.5, b); l.addColorStop(1, c); ctx.fillStyle = l; ctx.fillRect(x, y, w, 2); };

    // Foto recortada al tamaño pedido y con los bordes fundidos en el fondo
    const fundida = (im, w, h, izq, der) => {
      const c2 = document.createElement("canvas"); c2.width = w; c2.height = h;
      const k = c2.getContext("2d"), e = Math.max(w / im.width, h / im.height);
      k.drawImage(im, (w - im.width * e) / 2, (h - im.height * e) / 2, im.width * e, im.height * e);
      k.globalCompositeOperation = "destination-in";
      const g1 = k.createLinearGradient(0, 0, w, 0); g1.addColorStop(0, "transparent"); g1.addColorStop(izq, "#000"); g1.addColorStop(1 - der, "#000"); g1.addColorStop(1, der ? "transparent" : "#000");
      k.fillStyle = g1; k.fillRect(0, 0, w, h);
      const g2 = k.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "transparent"); g2.addColorStop(.16, "#000"); g2.addColorStop(.84, "#000"); g2.addColorStop(1, "transparent");
      k.fillStyle = g2; k.fillRect(0, 0, w, h);
      return c2;
    };

    // Fondo y doblez entre la tapa y el interior
    ctx.fillStyle = "#161314"; ctx.fillRect(0, 0, W, H);
    if (cuero) ctx.drawImage(cuero, 0, 0, W, H);
    const tinte = ctx.createLinearGradient(0, 0, W * .5, H);
    tinte.addColorStop(0, "rgba(20,4,14,.8)"); tinte.addColorStop(.45, "rgba(2,1,3,.8)"); tinte.addColorStop(1, "rgba(14,8,2,.8)");
    ctx.fillStyle = tinte; ctx.fillRect(0, 0, W, H);
    // Vidrio negro limpio (igual que en la página): brillo de color en dos esquinas y reflejos que terminan en un filo nítido
    [[0, 0, "214,18,127", .22], [W, H, "255,180,60", .16]].forEach(([x, y, c, a]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, 560); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    });
    [[230, 215, "255,120,200", .17, "255,225,242", .4], [470, 36, "255,190,225", .13], [1080, 250, "255,196,90", .13, "255,236,190", .24]].forEach(([x, w, c, a, filo, b]) => {
      ctx.save(); ctx.transform(1, 0, -.53, 1, 0, 0);
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${a})`);
      ctx.fillStyle = g; ctx.fillRect(x, 0, w, H);
      if (filo) { ctx.fillStyle = `rgba(${filo},${b})`; ctx.fillRect(x + w, 0, 2.5, H); }
      ctx.restore();
    });
    const doblez = ctx.createLinearGradient(T - 46, 0, T, 0);
    doblez.addColorStop(0, "rgba(0,0,0,0)"); doblez.addColorStop(1, "rgba(0,0,0,.6)");
    ctx.fillStyle = doblez; ctx.fillRect(T - 46, 0, 46, H);
    ctx.fillStyle = "rgba(220,179,92,.35)"; ctx.fillRect(T, 0, 1.5, H);

    // Tapa: logo, frase, menú del día y fecha
    const cx = T / 2;
    if (logo) { const lw = 270, lh = logo.height * (lw / logo.width); ctx.drawImage(logo, cx - lw / 2, 46, lw, lh); }
    ctx.save(); ctx.translate(cx, 330); ctx.rotate(-.1);
    texto("Sazón criolla,", -12, 0, "68px Sacramento", ORO, "center"); texto("sabor de casa", 14, 66, "68px Sacramento", MARFIL, "center");
    ctx.restore();
    linea(cx - 90, 450, 180);
    texto("MENÚ DEL DÍA", cx, 496, "31px Marcellus", MARFIL, "center");
    const fecha = (carta.fechaTexto || "").replace(/^Hoy,\s*/i, "").replace(/^Última carta publicada:\s*/i, "");
    texto(fecha ? fecha.charAt(0).toUpperCase() + fecha.slice(1) : "Hoy", cx, 536, "500 26px Cabin", ORO, "center");
    if (estrella) {
      ctx.drawImage(fundida(estrella, T, 400, .14, .14), 0, 580);
      texto("HOY TENEMOS", cx, 1036, "32px Marcellus", ORO, "center");
      const hw = ctx.measureText("HOY TENEMOS").width / 2 + 14;
      linea(cx - hw - 46, 1025, 46, "rgba(220,179,92,0)", "rgba(220,179,92,.5)", ORO); linea(cx + hw, 1025, 46, ORO, "rgba(220,179,92,.5)", "rgba(220,179,92,0)");
    }
    linea(cx - 90, 1118, 180);
    texto("SEPARA TU PLATO", cx, 1168, "24px Marcellus", ORO, "center");
    const tel = R.telefono || ""; ctx.font = "600 38px Cabin"; const tw = ctx.measureText(tel).width;
    if (wa) ctx.drawImage(wa, cx - (tw + 50) / 2, 1186, 38, 38);
    texto(tel, cx - (tw + 50) / 2 + 50, 1218, "600 38px Cabin", MARFIL);
    texto((R.direccion || "").replace(/,\s*Lima$/, ""), cx, 1264, "500 24px Cabin", "rgba(244,239,230,.85)", "center");
    texto(WEB, cx, 1298, "500 20px Cabin", "rgba(244,239,230,.65)", "center");

    // Interior: secciones una debajo de otra; si hay muchos platos, las largas van en dos columnas
    const y0 = 60, alto = H - 60 - 74;
    const conPrecios = carta.secciones.some((s) => s.platos.some((p) => p.precio > 0));
    const soles = (n) => "S/ " + (Number(n) % 1 ? Number(n).toFixed(2) : Number(n));
    const caja = (cols) => cols === 1 && lado.length ? [T + 14, 404] : [T + 40, W - T - 80]; // [inicio, ancho] de la columna de platos
    const intento = (f, aire, cols, pintar) => {
      const [x0, ancho] = caja(cols); let y = y0;
      carta.secciones.forEach((sec, i) => {
        if (i) y += f * (.8 + aire);
        const ft = f * 1.25, titulo = sec.titulo.toUpperCase();
        if (pintar) {
          const xm = x0 + ancho / 2; texto(titulo, xm, y + ft * .8, `${ft}px Marcellus`, ORO, "center");
          const w = ctx.measureText(titulo).width / 2 + 16, r = Math.min(80, ancho / 2 - w), yl = y + ft * .46;
          if (r > 10) { linea(xm - w - r, yl, r, "rgba(220,179,92,0)", "rgba(220,179,92,.5)", ORO); linea(xm + w, yl, r, ORO, "rgba(220,179,92,.5)", "rgba(220,179,92,0)"); }
        }
        y += ft * 1.3;
        const n = cols > 1 && sec.platos.length > 5 ? 2 : 1, cw = ancho / n, por = Math.ceil(sec.platos.length / n); let fin = y;
        for (let c = 0; c < n; c++) {
          let yc = y;
          sec.platos.slice(c * por, (c + 1) * por).forEach((p) => {
            ctx.font = `500 ${f}px Cabin`;
            const precio = p.precio > 0 ? soles(p.precio) : "", ap = precio ? ctx.measureText("S/ 00").width + f * .9 : 0;
            const ls = lineas(ctx, p.nombre, cw - 14 - ap);
            if (pintar && conPrecios) {
              // nombre a la izquierda, puntitos y precio alineado a la derecha (en el último renglón del nombre)
              const xi = x0 + c * cw + 7, xf = x0 + (c + 1) * cw - 7, base = (k) => yc + f * .95 + k * f * 1.12, u = ls.length - 1;
              ls.forEach((l, k) => texto(l, xi, base(k), `500 ${f}px Cabin`, MARFIL));
              if (precio) {
                const a = xi + ctx.measureText(ls[u]).width + f * .35;
                texto(precio, xf, base(u), `600 ${f}px Cabin`, ORO, "right");
                const b = xf - ctx.measureText(precio).width - f * .3;
                ctx.fillStyle = "rgba(220,179,92,.5)";
                for (let x = b; x > a; x -= f * .3) { ctx.beginPath(); ctx.arc(x, base(u) - 2, 1.5, 0, 7); ctx.fill(); }
              }
            } else if (pintar) ls.forEach((l, k) => texto(l, x0 + (c + .5) * cw, yc + f * .95 + k * f * 1.12, `500 ${f}px Cabin`, MARFIL, "center"));
            yc += ls.length * f * 1.12 + f * (.22 + aire);
          });
          fin = Math.max(fin, yc);
        }
        y = fin;
      });
      return y - y0;
    };
    const medida = (cols) => { let f = 54; while (f > 14 && intento(f, 0, cols, false) > alto) f -= 1; return f; };
    let cols = 1, f = medida(1);
    if (f < 25) { const g = medida(2); if (g > f + 2) { cols = 2; f = g; } }
    let aire = 0; while (aire < .9 && intento(f, aire + .02, cols, false) <= alto) aire += .02;
    // fotos en su propia columna a la derecha: del mismo tamaño, con margen y sin tocar los nombres
    if (cols === 1 && lado.length) {
      const w = 238, zona = (H - 110) / lado.length;
      lado.forEach((im, k) => { const h = Math.min(205, zona - 40); ctx.drawImage(fundida(im, w, h, .1, .1), W - 20 - w, 40 + zona * k + (zona - h) / 2); });
    }
    ctx.save(); ctx.translate(0, Math.max(0, (alto - intento(f, aire, cols, false)) / 2.4)); intento(f, aire, cols, true); ctx.restore();
    texto("Sujeto a disponibilidad del día" + (estrella ? " · Fotos referenciales" : ""), T + (W - T) / 2, H - 36, "500 20px Cabin", "rgba(244,239,230,.6)", "center");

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
