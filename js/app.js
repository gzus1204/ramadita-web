/* Lógica de la página. Los datos se editan en js/datos.js (no aquí). */
(function () {
  "use strict";
  const R = window.RESTAURANTE;
  const $ = (s, raiz = document) => raiz.querySelector(s);
  const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
  const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icono = (id, clase = "ico") => `<svg class="${clase}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  /* ---------- WhatsApp ---------- */
  const enlaceWa = (m) => `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(m)}`;
  const activarWhatsApp = (raiz = document) => $$("[data-wa]", raiz).forEach((a) => { a.href = enlaceWa(a.dataset.wa); });

  /* ---------- Precios ---------- */
  const soles = (n) => "S/ " + Number(n).toFixed(2);
  // En la carta de hoy: "S/ 12" o "S/ 12.50"
  const solesCorto = (n) => "S/ " + (Number(n) % 1 ? Number(n).toFixed(2) : Number(n));
  const chipPrecio = (p) => p != null ? `<span class="precio-chip">${soles(p)}</span>` : "";

  /* ---------- Imagen con respaldo: si la foto aún no existe, se dibuja un fondo de color con el nombre ---------- */
  const VARIANTES = ["", "v1", "v2", "v3"];
  function media(contenedor, ruta, alt, rotulo, variante = 0, { prepend = true, eager = false } = {}) {
    const poner = (el) => (prepend ? contenedor.prepend(el) : contenedor.appendChild(el));
    const relleno = () => {
      const d = document.createElement("div");
      d.className = "relleno " + VARIANTES[variante % VARIANTES.length];
      if (rotulo) d.innerHTML = `<div class="relleno-texto"><div><b>${esc(rotulo)}</b><small>Foto pendiente</small></div></div>`;
      return d;
    };
    if (!ruta) { poner(relleno()); return; }
    const img = new Image();
    img.alt = alt || "";
    img.decoding = "async";
    if (!eager) img.loading = "lazy";
    img.onerror = () => img.replaceWith(relleno());
    img.src = ruta;
    poner(img);
  }
  const existeImagen = (ruta) => new Promise((ok) => {
    if (!ruta) return ok(false);
    const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = ruta;
  });

  /* ---------- Hora de Lima y estado abierto/cerrado ---------- */
  function ahoraLima() {
    const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Lima", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const get = (t) => partes.find((p) => p.type === t).value;
    return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")), hhmm: `${get("hour") === "24" ? "00" : get("hour")}:${get("minute")}` };
  }
  const aMin = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
  const hora12 = (h) => { let [a, b] = h.split(":").map(Number); const s = a >= 12 ? "p. m." : "a. m."; a = a % 12 || 12; return `${a}:${String(b).padStart(2, "0")} ${s}`; };
  const turnosDe = (d) => (R.horarios.find((h) => h.dia === d) || { turnos: [] }).turnos;
  // Fecha de Lima dentro de n días, y sus turnos (los feriados de datos.js mandan sobre el horario normal)
  const enDias = (n) => { const f = new Date(hoyLimaISO() + "T12:00:00Z"); f.setUTCDate(f.getUTCDate() + n); return f; };
  const isoDe = (f) => f.toISOString().slice(0, 10);
  const feriadoEl = (iso) => (R.feriados || []).find((x) => x.fecha === iso);
  const turnosEn = (n) => { const f = enDias(n), fer = feriadoEl(isoDe(f)); return fer ? fer.turnos : turnosDe(f.getUTCDay()); };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const fechaLarga = (f) => new Intl.DateTimeFormat("es-PE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(f).replace(",", "");
  // Aviso de feriado (desde una semana antes): sobre la carta de hoy y en "Visítanos"
  function pintarFeriado() {
    $$(".aviso-feriado").forEach((x) => x.remove());
    const n = [0, 1, 2, 3, 4, 5, 6, 7].find((k) => feriadoEl(isoDe(enDias(k))));
    if (n === undefined) return;
    const fer = feriadoEl(isoDe(enDias(n))), t = fer.turnos;
    const cuando = n === 0 ? "Hoy" : n === 1 ? `Mañana, ${fechaLarga(enDias(n))},` : `El ${fechaLarga(enDias(n))}`;
    let v = n + 1; while (v < n + 8 && !turnosEn(v).length) v++;
    const texto = t.length
      ? `${cuando} atenderemos de ${hora12(t[0].desde)} a ${hora12(t[t.length - 1].hasta)}.`
      : `${cuando} no habrá atención. Volvemos el ${fechaLarga(enDias(v))} desde las ${hora12(turnosEn(v)[0].desde)}`;
    const poner = (junto, donde) => { const p = document.createElement("p"); p.className = "aviso-feriado"; p.innerHTML = `<b>${esc(cap(fer.motivo))}</b> ${esc(texto)}`; junto.insertAdjacentElement(donde, p); };
    poner($("#carta-acciones"), "beforebegin"); poner($("#jornada"), "afterend");
  }
  function estadoAbierto() {
    const { hhmm } = ahoraLima(); const ahora = aMin(hhmm); const hoy = turnosEn(0);
    const t = hoy.find((x) => ahora >= aMin(x.desde) && ahora < aMin(x.hasta));
    if (t) return { abierto: true, texto: `Abierto ahora · ${t.nombre.toLowerCase()} hasta las ${hora12(t.hasta)}` };
    const luego = hoy.find((x) => aMin(x.desde) > ahora);
    if (luego) return { abierto: false, texto: `Cerrado · abre hoy a las ${hora12(luego.desde)}` };
    for (let i = 1; i <= 7; i++) { const p = turnosEn(i)[0]; if (p) return { abierto: false, texto: `Cerrado · abre ${i === 1 ? "mañana" : "el " + DIAS[enDias(i).getUTCDay()].toLowerCase()} a las ${hora12(p.desde)}` }; }
    return { abierto: false, texto: "Cerrado" };
  }
  // Línea del día en "Visítanos": los turnos de hoy y la hora actual
  function pintarJornada() {
    const cont = $("#jornada"), { hhmm } = ahoraLima(), turnos = turnosEn(0), ahora = aMin(hhmm);
    cont.hidden = !turnos.length;
    if (!turnos.length) return;
    const ini = aMin(turnos[0].desde), fin = aMin(turnos[turnos.length - 1].hasta), pct = (m) => ((m - ini) / (fin - ini)) * 100;
    const corta = (h) => hora12(h).replace(":00", "");
    cont.innerHTML = `
      <div class="jor-barra" aria-hidden="true">
        ${turnos.map((t, i) => `<span class="jor-tramo t${i % 2}" style="left:${pct(aMin(t.desde))}%;width:${pct(aMin(t.hasta)) - pct(aMin(t.desde))}%"></span>`).join("")}
        ${ahora >= ini && ahora <= fin ? `<b class="jor-ahora" style="left:${pct(ahora)}%"></b>` : ""}
      </div>
      <div class="jor-turnos">
        ${turnos.map((t, i) => `<div class="jor-turno t${i % 2}${ahora >= aMin(t.desde) && ahora < aMin(t.hasta) ? " ahora" : ""}">
          ${icono(/desayuno/i.test(t.nombre) ? "taza" : "olla")}
          <p><b>${esc(t.nombre)}</b><span>${corta(t.desde)} – ${corta(t.hasta)}</span></p></div>`).join("")}
      </div>`;
  }
  function pintarEstado() {
    const e = estadoAbierto();
    ["#estado-abierto", "#estado-abierto-2"].forEach((s) => { const el = $(s); el.textContent = e.texto; el.classList.toggle("abierto", e.abierto); });
    pintarJornada(); pintarFeriado();
  }

  /* ---------- Logo ---------- */
  function pintarLogo() {
    if (R.logoChico) $$(".marca-logo, .pie-logo").forEach((i) => { i.src = R.logoChico; });
    if (R.logo) $(".hero-logo img").src = R.logo;
  }

  /* ---------- Portada en carrusel ---------- */
  function iniciarPortada() {
    // mientras se ven los botones de la portada, los flotantes se esconden en celular (css .en-portada)
    if ("IntersectionObserver" in window) {
      const vistos = new Set();
      const ojo = new IntersectionObserver((es) => { es.forEach((e) => vistos[e.isIntersecting ? "add" : "delete"](e.target)); document.body.classList.toggle("en-portada", vistos.size > 0); });
      [$(".hero-textos"), $(".hero-botones"), $(".hero-puntos")].forEach((x) => ojo.observe(x));
    }
    const diapos = R.portada && R.portada.length ? R.portada : [{ titulo: R.nombre, texto: R.lema }];
    const dur = (R.segundosPorDiapositiva || 6) * 1000;
    const hero = $(".hero"), caja = $("#hero-diapos"), textos = $("#hero-textos"), puntos = $("#hero-puntos");
    hero.style.setProperty("--dur", dur / 1000 + "s");
    diapos.forEach((d, i) => {
      const div = document.createElement("div");
      div.className = "diapo";
      div.setAttribute("role", "group"); div.setAttribute("aria-roledescription", "diapositiva"); div.setAttribute("aria-label", `${i + 1} de ${diapos.length}`);
      media(div, d.foto, d.titulo.replace(/\s*\|\s*/g, " "), "", 0, { eager: i === 0 });
      caja.appendChild(div);
      const t = document.createElement("div");
      t.className = "hero-texto";
      const Tag = i === 0 ? "h1" : "p";
      t.innerHTML = `<p class="hero-antetitulo">${esc(d.antetitulo || R.tipo)}</p>
        <${Tag} class="hero-titulo">${esc(d.titulo).replace(/\s*\|\s*/g, "<br>")}</${Tag}>
        <p class="hero-bajada">${esc(d.texto)}</p>`;
      textos.appendChild(t);
      const b = document.createElement("button");
      b.className = "punto"; b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", `Ir a la diapositiva ${i + 1}`);
      b.innerHTML = "<span><i></i></span>";
      b.onclick = () => ir(i, true);
      puntos.appendChild(b);
    });
    let actual = -1, temporizador = null, pausado = menosMovimiento;
    const diapEls = $$(".diapo", caja), textEls = $$(".hero-texto", textos), puntEls = $$(".punto", puntos);
    function ir(n, manual) {
      n = (n + diapos.length) % diapos.length;
      if (n === actual) return;
      actual = n;
      diapEls.forEach((el, i) => el.classList.toggle("activa", i === n));
      textEls.forEach((el, i) => { el.classList.toggle("activa", i === n); el.setAttribute("aria-hidden", String(i !== n)); });
      puntEls.forEach((el, i) => {
        el.classList.toggle("visto", i < n);
        el.classList.remove("activo"); void el.offsetWidth; // reinicia la barrita
        el.classList.toggle("activo", i === n);
        el.setAttribute("aria-selected", String(i === n));
      });
      programar(manual);
    }
    function programar() {
      clearTimeout(temporizador);
      if (!pausado && diapos.length > 1) temporizador = setTimeout(() => ir(actual + 1), dur);
    }
    const btnPausa = $("#hero-pausa");
    function ponerPausa(v) {
      pausado = v;
      hero.classList.toggle("pausado", v);
      btnPausa.innerHTML = icono(v ? "play" : "pausa");
      btnPausa.setAttribute("aria-label", v ? "Reproducir carrusel" : "Pausar carrusel");
      if (v) clearTimeout(temporizador); else { puntEls[actual].classList.remove("activo"); void puntEls[actual].offsetWidth; puntEls[actual].classList.add("activo"); programar(); }
    }
    btnPausa.onclick = () => ponerPausa(!pausado);
    $("#hero-ant").onclick = () => ir(actual - 1, true);
    $("#hero-sig").onclick = () => ir(actual + 1, true);
    // Deslizar con el dedo
    let x0 = null;
    hero.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1), true);
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(temporizador); else programar(); });
    ir(0);
    if (pausado) ponerPausa(true);
    if (diapos.length < 2) $(".hero-controles").hidden = true;
  }

  /* ---------- Cinta con nombres de platos ---------- */
  function pintarCinta() {
    const nombres = [...new Set(R.platos.map((p) => p.nombre.replace(/\s*\(.*\)/, "")))];
    const bloque = nombres.map((n) => `<span>${esc(n)} ${icono("hoja")}</span>`).join("");
    $("#cinta").innerHTML = bloque + bloque;
  }

  /* ---------- Bento "por qué venir" ---------- */
  function pintarBento() {
    const clases = ["bloque-grande bloque-foto", "bloque-amarillo", "bloque-fucsia", "bloque-palma", "bloque-foto"];
    const cont = $("#bento");
    R.destacados.forEach((d, i) => {
      const art = document.createElement("article");
      const clase = clases[i] || (d.foto ? "bloque-foto" : "");
      art.className = `bloque revela ${clase}`;
      art.style.setProperty("--retraso", i * 0.08 + "s");
      art.innerHTML = `<span class="bloque-icono">${icono(d.icono || "hoja")}</span><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p>`;
      if (clase.includes("bloque-foto")) media(art, d.foto, d.titulo, "", i + 1);
      cont.appendChild(art);
    });
  }

  /* ---------- Cifras animadas ---------- */
  function pintarCifras() {
    const cont = $("#cifras");
    (R.cifras || []).forEach((c, i) => {
      const div = document.createElement("div");
      div.className = "cifra revela";
      div.style.setProperty("--retraso", i * 0.1 + "s");
      div.innerHTML = `<p class="cifra-numero" data-hasta="${c.numero}" data-dec="${c.decimales || 0}" data-pre="${esc(c.prefijo || "")}">${esc(c.prefijo || "")}0</p><p class="cifra-texto">${esc(c.texto)}</p>`;
      cont.appendChild(div);
    });
    const contar = (el) => {
      const hasta = +el.dataset.hasta, dec = +el.dataset.dec, pre = el.dataset.pre, t0 = performance.now(), d = 1400;
      const paso = (t) => {
        const k = Math.min(1, (t - t0) / d), v = hasta * (1 - Math.pow(1 - k, 3));
        el.textContent = pre + v.toFixed(dec);
        if (k < 1) requestAnimationFrame(paso);
      };
      if (menosMovimiento) el.textContent = pre + hasta.toFixed(dec); else requestAnimationFrame(paso);
    };
    const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { contar(e.target); obs.unobserve(e.target); } }), { threshold: .6 });
    $$(".cifra-numero", cont).forEach((el) => obs.observe(el));
  }

  /* ---------- Visor de fotos (platos y galería) ---------- */
  const visor = { lista: [], i: 0 };
  function abrirVisor(lista, i) {
    visor.lista = lista; visor.i = i;
    pintarVisor();
    const dlg = $("#visor-foto");
    if (!dlg.open) dlg.showModal();
  }
  function pintarVisor() {
    const it = visor.lista[visor.i];
    $("#visor-foto").classList.toggle("solo-foto", !it.esPlato);
    const caja = $("#visor-imagen"); caja.innerHTML = "";
    media(caja, it.foto, it.titulo, it.titulo, visor.i, { eager: true });
    $("#visor-texto").innerHTML = `
      ${it.categoria ? `<p class="visor-cat">${esc(it.categoria)}</p>` : ""}
      <h3>${esc(it.titulo)}</h3>
      ${it.texto ? `<p>${esc(it.texto)}</p>` : ""}
      ${it.esPlato ? chipPrecio(it.precio) : ""}
      <p class="aviso-prueba" style="text-align:left;margin-top:18px">${visor.i + 1} de ${visor.lista.length}</p>`;
    const varios = visor.lista.length > 1;
    $("#visor-ant").hidden = !varios; $("#visor-sig").hidden = !varios;
  }
  function iniciarVisor() {
    const dlg = $("#visor-foto");
    const mover = (d) => { visor.i = (visor.i + d + visor.lista.length) % visor.lista.length; pintarVisor(); };
    $("#visor-ant").onclick = () => mover(-1);
    $("#visor-sig").onclick = () => mover(1);
    $("[data-cerrar]", dlg).onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") mover(-1); if (e.key === "ArrowRight") mover(1); });
    let x0 = null;
    dlg.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1); });
  }
  const comoItem = (p) => ({ foto: p.foto, titulo: p.nombre, texto: p.descripcion, precio: p.precio, categoria: p.categoria, esPlato: true });

  /* ---------- Carrusel de favoritos ---------- */
  function pintarFavoritos() {
    let favs = R.platos.filter((p) => p.destacado);
    if (favs.length < 3) favs = R.platos.slice(0, 6);
    const pista = $("#favoritos-pista");
    const items = favs.map(comoItem);
    favs.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tarjeta-plato";
      b.setAttribute("aria-label", `Ver ${p.nombre} en grande`);
      b.innerHTML = `${chipPrecio(p.precio)}<div class="tarjeta-plato-texto"><span class="tarjeta-plato-numero">N.° ${String(i + 1).padStart(2, "0")}</span><h3>${esc(p.nombre)}</h3><p>${esc(p.descripcion)}</p></div>`;
      media(b, p.foto, p.nombre, "", i);
      b.onclick = () => abrirVisor(items, i);
      pista.appendChild(b);
    });
    activarCarrusel(pista, $("#favoritos-progreso"));
  }
  function activarCarrusel(pista, barra) {
    // Flechas
    $$(`[data-carrusel="${pista.id}"]`).forEach((b) => {
      b.onclick = () => {
        const tarjeta = pista.firstElementChild; if (!tarjeta) return;
        pista.scrollBy({ left: (+b.dataset.dir) * (tarjeta.offsetWidth + 22), behavior: menosMovimiento ? "auto" : "smooth" });
      };
    });
    // Barra de avance
    const actualizar = () => {
      const max = pista.scrollWidth - pista.clientWidth;
      const visible = pista.clientWidth / pista.scrollWidth;
      barra.style.width = Math.max(12, visible * 100) + "%";
      barra.style.transform = `translateX(${max > 0 ? (pista.scrollLeft / max) * (1 / Math.max(visible, .12) - 1) * 100 : 0}%)`;
    };
    let pendiente = false;
    pista.addEventListener("scroll", () => {
      if (pendiente) return; pendiente = true;
      requestAnimationFrame(() => { pendiente = false; actualizar(); });
    }, { passive: true });
    window.addEventListener("resize", actualizar);
    actualizar();
    // Arrastrar con el mouse
    let abajo = false, x0 = 0, s0 = 0, movio = false;
    pista.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; abajo = true; movio = false; x0 = e.clientX; s0 = pista.scrollLeft; });
    let xUlt = 0, tUlt = 0, vel = 0, cuadro = null, destino = 0;
    window.addEventListener("pointermove", (e) => {
      if (!abajo) return; const dx = e.clientX - x0;
      if (Math.abs(dx) > 5 && !movio) { movio = true; pista.classList.add("arrastrando"); }
      const t = performance.now(); vel = (e.clientX - xUlt) / Math.max(1, t - tUlt); xUlt = e.clientX; tUlt = t;
      destino = s0 - dx;
      if (!cuadro) cuadro = requestAnimationFrame(() => { cuadro = null; pista.scrollLeft = destino; });
    }, { passive: true });
    pista.addEventListener("pointerdown", (e) => { xUlt = e.clientX; tUlt = performance.now(); vel = 0; });
    window.addEventListener("pointerup", () => {
      if (!abajo) return; abajo = false;
      pista.classList.remove("arrastrando");
      // inercia: sigue un poco en la dirección del gesto y el "snap" acomoda la tarjeta
      if (movio && Math.abs(vel) > .2) pista.scrollBy({ left: -vel * 260, behavior: "smooth" });
    });
    pista.addEventListener("click", (e) => { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);
    pista.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") pista.scrollBy({ left: 300, behavior: "smooth" });
      if (e.key === "ArrowLeft") pista.scrollBy({ left: -300, behavior: "smooth" });
    });
  }

  /* ---------- Carta: filtros + mosaico ---------- */
  let categoria = "Todo";
  function pintarFiltros() {
    const cats = ["Todo", ...R.categorias.filter((c) => R.platos.some((p) => p.categoria === c))];
    const cont = $("#filtros"); cont.innerHTML = "";
    cats.forEach((c) => {
      const n = c === "Todo" ? R.platos.length : R.platos.filter((p) => p.categoria === c).length;
      const b = document.createElement("button");
      b.className = "filtro"; b.type = "button"; b.setAttribute("role", "tab");
      b.innerHTML = `${esc(c)}<small>${n}</small>`;
      b.setAttribute("aria-selected", String(c === categoria));
      b.onclick = () => { categoria = c; pintarFiltros(); pintarPlatos(); b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); };
      cont.appendChild(b);
    });
  }
  function pintarPlatos() {
    const cont = $("#platos"); cont.innerHTML = "";
    const lista = R.platos.filter((p) => categoria === "Todo" || p.categoria === categoria);
    const items = lista.map(comoItem);
    let grandeUsado = false;
    lista.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      const grande = p.destacado && !grandeUsado && lista.length > 3;
      if (grande) grandeUsado = true;
      b.className = "mosaico-item" + (grande ? " grande" : "");
      b.style.animationDelay = Math.min(i, 10) * 0.04 + "s";
      b.setAttribute("aria-label", `${p.nombre}, ver en grande`);
      b.innerHTML = `${p.destacado ? `<span class="etiqueta-fav">${icono("estrella")} Favorito</span>` : ""}
        <span class="mosaico-lupa">${icono("expandir")}</span>
        <div class="mosaico-texto"><h3>${esc(p.nombre)}</h3>${chipPrecio(p.precio)}</div>`;
      media(b, p.foto, p.nombre, "", i);
      b.onclick = () => abrirVisor(items, i);
      cont.appendChild(b);
    });
  }

  /* ---------- Recorrido 360 ---------- */
  function panoramaDePrueba(titulo) {
    const c = document.createElement("canvas"); c.width = 4096; c.height = 2048;
    const g = c.getContext("2d");
    const cielo = g.createLinearGradient(0, 0, 0, 1024); cielo.addColorStop(0, "#3d0a1f"); cielo.addColorStop(1, "#c2185b");
    g.fillStyle = cielo; g.fillRect(0, 0, 4096, 1024);
    const piso = g.createLinearGradient(0, 1024, 0, 2048); piso.addColorStop(0, "#f8e8cc"); piso.addColorStop(1, "#9c6b43");
    g.fillStyle = piso; g.fillRect(0, 1024, 4096, 1024);
    g.strokeStyle = "rgba(61,10,31,.16)"; g.lineWidth = 6;
    for (let x = 0; x <= 4096; x += 128) { g.beginPath(); g.moveTo(x, 1024); g.lineTo(x, 2048); g.stroke(); }
    g.fillStyle = "#ffc23d"; g.fillRect(0, 1004, 4096, 34);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
    [["FRENTE", 2048], ["DERECHA", 3072], ["ATRÁS", 0], ["ATRÁS", 4096], ["IZQUIERDA", 1024]].forEach(([t, x]) => { g.font = "800 110px Karla, sans-serif"; g.fillText(t, x, 840); });
    g.font = "150px Lobster, Georgia, serif"; g.fillText(titulo, 2048, 600);
    g.font = "800 58px Karla, sans-serif"; g.fillStyle = "#3d0a1f"; g.fillText("Foto 360 de prueba · aquí irá la foto real", 2048, 1250);
    return c.toDataURL("image/jpeg", .85);
  }
  async function iniciarRecorrido() {
    const conf = R.recorrido360;
    if (!conf || !conf.escenas.length || typeof pannellum === "undefined") { $("#recorrido").hidden = true; return; }
    await document.fonts.ready.catch(() => {});
    const existen = await Promise.all(conf.escenas.map((e) => existeImagen(e.foto)));
    if (existen.some((x) => !x)) $("#aviso-360").hidden = false;
    const panos = conf.escenas.map((e, i) => (existen[i] ? e.foto : panoramaDePrueba(e.titulo)));
    const escenas = {};
    conf.escenas.forEach((e, i) => {
      escenas[e.id] = {
        title: e.titulo, type: "equirectangular", panorama: panos[i], yaw: e.anguloInicial || 0,
        hotSpots: (e.enlaces || []).map((l) => ({ type: "scene", sceneId: l.haciaEscena, text: l.texto, yaw: l.angulo || 0, pitch: l.inclinacion || 0 })),
      };
    });
    const ajustar = location.search.includes("ajustar");
    const v = pannellum.viewer("visor-360", {
      default: { firstScene: conf.escenaInicial || conf.escenas[0].id, autoLoad: true, sceneFadeDuration: 900, compass: false,
                 showFullscreenCtrl: false, autoRotate: ajustar || menosMovimiento ? 0 : -2, autoRotateInactivityDelay: 4000, hotSpotDebug: ajustar },
      scenes: escenas,
      strings: { loadButtonLabel: "Toca para ver en 360°", loadingLabel: "Cargando…" },
    });
    const pista = $("#visor-pista");
    const ocultarPista = () => pista.classList.add("oculta");
    ["mousedown", "touchstart"].forEach((ev) => $("#visor-360").addEventListener(ev, ocultarPista, { once: true, passive: true }));
    $("#visor-pantalla").onclick = () => v.toggleFullscreen();

    const cont = $("#escenas");
    conf.escenas.forEach((e, i) => {
      const b = document.createElement("button");
      b.className = "escena-boton"; b.type = "button"; b.setAttribute("role", "tab"); b.dataset.id = e.id;
      b.innerHTML = `<span class="escena-mini" style="background-image:url('${panos[i]}')"></span><span><b>${esc(e.titulo)}</b><small>Ambiente ${i + 1} de ${conf.escenas.length}</small></span>`;
      b.onclick = () => v.loadScene(e.id);
      cont.appendChild(b);
    });
    const marcar = () => {
      const id = v.getScene();
      $$(".escena-boton", cont).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === id)));
      const esc0 = conf.escenas.find((e) => e.id === id);
      $("#visor-titulo").textContent = esc0 ? esc0.titulo : "";
    };
    v.on("scenechange", marcar); v.on("load", marcar); marcar();
  }

  /* ---------- Galería ---------- */
  function pintarGaleria() {
    const cont = $("#galeria");
    const items = R.galeria.map((g) => ({ foto: g.foto, titulo: g.texto }));
    R.galeria.forEach((g, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "galeria-item revela";
      b.style.setProperty("--retraso", i * 0.06 + "s");
      b.setAttribute("aria-label", `${g.texto}, ver en grande`);
      b.innerHTML = `<span class="leyenda">${esc(g.texto)}</span>`;
      media(b, g.foto, g.texto, g.texto, i + 1);
      b.onclick = () => abrirVisor(items, i);
      cont.appendChild(b);
    });
  }

  /* ---------- Opiniones ---------- */
  function pintarOpiniones() {
    const g = R.google || {};
    $("#puntaje-grande").textContent = (g.puntaje || 5).toFixed(1);
    $("#puntaje-texto").textContent = `Puntaje en Google · ${g.opiniones || 0} opiniones`;
    $("#ver-opiniones").href = R.enlaceGoogleMaps;
    $("#opiniones-lista").innerHTML = (R.opiniones || []).map((o) => `
      <figure class="opinion revela">${icono("comillas")}
        <blockquote>${esc(o.texto)}</blockquote>
        <figcaption><cite>— ${esc(o.autor)}</cite> · ${"★".repeat(o.estrellas || 5)}</figcaption>
      </figure>`).join("");
    const ins = $("#insignia-google");
    ins.href = R.enlaceGoogleMaps;
    ins.innerHTML = `${icono("estrella")} ${(g.puntaje || 5).toFixed(1)} en Google`;
  }

  /* ---------- Horarios y ubicación ---------- */
  function pintarVisita() {
    const { dia } = ahoraLima();
    // si todos los días tienen el mismo horario, basta una línea: "Todos los días"
    const iguales = ORDEN_DIAS.every((d) => JSON.stringify(turnosDe(d)) === JSON.stringify(turnosDe(ORDEN_DIAS[0])));
    $("#lista-horarios").hidden = iguales; $("#horario-dias").textContent = iguales ? "Todos los días, de lunes a domingo" : "Horario de hoy";
    $("#lista-horarios").innerHTML = ORDEN_DIAS.map((d) => {
      const t = turnosDe(d);
      const turnos = t.length ? t.map((x) => `<span><small>${esc(x.nombre)}</small>${hora12(x.desde)} – ${hora12(x.hasta)}</span>`).join("") : "<span>Cerrado</span>";
      return `<li class="${d === dia ? "hoy" : ""}"><span class="dia">${DIAS[d]}</span><span class="turnos">${turnos}</span></li>`;
    }).join("");
    const { lat, lng } = R.ubicacion;
    $("#mapa").src = `https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`;
    const ruta = R.enlaceGoogleMaps || `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    $("#como-llegar").href = ruta; $("#como-llegar-2").href = ruta;
    const sv = R.streetView || { lat, lng, angulo: 0 };
    $("#street-view").href = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${sv.lat},${sv.lng}&heading=${sv.angulo}`;
    $("#ir-waze").href = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
    $("#copiar-direccion").onclick = async () => {
      const t = $("#copiar-texto");
      try { await navigator.clipboard.writeText(`${R.nombre} - ${R.direccion}`); t.textContent = "¡Copiada!"; }
      catch { t.textContent = R.direccion; }
      t.classList.add("ver");
      setTimeout(() => { t.textContent = "la dirección"; t.classList.remove("ver"); }, 2200);
    };
    $("#direccion").textContent = R.direccion;
  }

  /* ---------- Pie ---------- */
  function pintarPie() {
    $("#pie-direccion").textContent = R.direccion;
    $("#pie-tipo").textContent = R.descripcion;
    const tel = $("#pie-telefono"); tel.innerHTML = `${icono("wa")} ${esc(R.telefono)}`; tel.href = enlaceWa("Hola, quisiera más información.");
    $("#anio").textContent = new Date().getFullYear();
    $("#pie-redes").innerHTML = Object.entries(R.redes || {}).filter(([, u]) => u)
      .map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}">${icono(n)}</a>`).join("");
  }

  /* ---------- Barra, menú, progreso y apariciones ---------- */
  function iniciarBarra() {
    const barra = $("#barra"), prog = $("#progreso");
    const alBajar = () => {
      barra.classList.toggle("solida", scrollY > 40 || $("#menu").classList.contains("abierto"));
      const max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener("scroll", alBajar, { passive: true }); alBajar();
    const ham = $("#hamburguesa"), menu = $("#menu");
    ham.onclick = () => { const a = menu.classList.toggle("abierto"); ham.setAttribute("aria-expanded", String(a)); alBajar(); };
    $$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.classList.remove("abierto"); ham.setAttribute("aria-expanded", "false"); }));
    // Resalta la sección visible en el menú
    const enlaces = $$("a", menu);
    // Solo se resalta la sección que de verdad está en pantalla; arriba (en la portada) ninguna.
    const secciones = enlaces.map((a) => ({ a, s: $(a.getAttribute("href")) })).filter((x) => x.s);
    let marcado = null;
    const marcar = () => {
      const linea = innerHeight * 0.35;
      const actual = secciones.find((x) => { if (x.s.hidden) return false; const r = x.s.getBoundingClientRect(); return r.top <= linea && r.bottom > linea; });
      const id = actual ? actual.a : null;
      if (id === marcado) return;
      marcado = id;
      enlaces.forEach((a) => a.classList.toggle("activo", a === id));
      if (id && menu.scrollWidth > menu.clientWidth) id.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    };
    let pendienteMarca = false;
    addEventListener("scroll", () => { if (pendienteMarca) return; pendienteMarca = true; requestAnimationFrame(() => { pendienteMarca = false; marcar(); }); }, { passive: true });
    marcar();

    // Manito que indica que las secciones se deslizan (celular). Se va cuando la persona desliza el menú.
    const pista = $("#menu-pista");
    if (pista) {
      let vista = false; try { vista = localStorage.getItem("menuDeslizado") === "1"; } catch {}
      if (vista) pista.remove();
      else menu.addEventListener("scroll", () => {
        if (menu.scrollLeft > 20) { pista.classList.add("oculta"); try { localStorage.setItem("menuDeslizado", "1"); } catch {} setTimeout(() => pista.remove(), 400); }
      }, { passive: true });
    }
  }
  function iniciarApariciones() {
    if (menosMovimiento || !("IntersectionObserver" in window)) { $$(".revela").forEach((el) => el.classList.add("visible")); return; }
    const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); } }), { threshold: .12 });
    $$(".revela").forEach((el) => obs.observe(el));
    $$(".titulo-seccion").forEach((el) => { el.classList.add("revela"); obs.observe(el); });
  }
  function saludoWhatsApp() {
    const b = $(".wa-flotante");
    setTimeout(() => { b.classList.add("saluda"); setTimeout(() => b.classList.remove("saluda"), 5000); }, 4000);
  }

  /* ---------- La carta de hoy (lista diseñada desde datos.js) ---------- */
  async function pintarCartaHoy() {
    const fecha = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", weekday: "long", day: "numeric", month: "long" }).format(new Date());
    $("#hoy-fecha").textContent = "Hoy, " + fecha;
    if (R.redes && R.redes.facebook) { const fb = $("#hoy-facebook"); fb.href = R.redes.facebook; fb.hidden = false; }
    // 1) La carta que se lee sola de Facebook cada mañana (data/carta-hoy.json). 2) Si no hay, la de datos.js.
    let c = null;
    try {
      const r = await fetch(`data/carta-hoy.json?d=${hoyLimaISO()}`, { cache: "no-store" });
      if (r.ok) {
        const j = await r.json();
        if (j && j.secciones && j.secciones.length) {
          c = { nota: R.cartaHoy && R.cartaHoy.nota, secciones: j.secciones, fotos: j.fotos };
          if (j.enlace) { const fb = $("#hoy-facebook"); fb.href = j.enlace; fb.hidden = false; }
          if (j.fecha && j.fecha !== hoyLimaISO()) {
            const d = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long" }).format(fechaLima(j.fecha));
            $("#hoy-fecha").textContent = "Última carta publicada: " + d;
          }
        }
      }
    } catch { /* sin archivo: se usa datos.js */ }
    c = c || R.cartaHoy;
    if (!c || !c.secciones || !c.secciones.length) { $("#hoy").hidden = true; return; }
    // Fotos del afiche de Facebook de ese día (las recorta scripts/fotos-afiche.mjs); la primera va grande en la tapa
    const fotos = c.fotos || [];
    // para la imagen descargable de la carta (js/carta-imagen.js)
    window.cartaHoyActual = { secciones: c.secciones, fechaTexto: $("#hoy-fecha").textContent, fotos };
    document.dispatchEvent(new Event("carta-lista"));
    // La primera foto va en la tapa; otras dos, junto a las secciones cortas (solo se ven en PC, css)
    const [estrella, ...otras] = fotos;
    const conFoto = new Map(c.secciones.filter((x) => x.platos.length <= 8).slice(0, 2).map((x, k) => [x, otras[k]]));
    const seccion = (sec) => {
      const f = conFoto.get(sec);
      return `
      <section class="ch-seccion${sec.platos.length > 8 ? " ch-larga" : ""}${f ? " ch-con-foto" : ""}">
        <div>
          <h3>${esc(sec.titulo)}</h3>
          <ul>${sec.platos.map((p) => `<li><span>${esc(p.nombre)}</span>${p.precio > 0 ? `<i aria-hidden="true"></i><b>${solesCorto(p.precio)}</b>` : ""}</li>`).join("")}</ul>
        </div>
        ${f ? `<img class="ch-foto" src="${f.foto}" alt="${esc(f.nombre)}" loading="lazy" />` : ""}
      </section>`;
    };
    // Con precios: nombre a la izquierda, puntitos y precio en su propia columna. Sin precios: como siempre.
    $("#cartahoy").classList.toggle("ch-con-precios", c.secciones.some((x) => x.platos.some((p) => p.precio > 0)));
    $("#cartahoy").innerHTML = `
      <div class="ch-tapa">
        <img src="${R.logo || "img/logo.png"}" alt="" width="960" height="640" />
        <p class="ch-frase"><b>Sazón criolla,</b><span>sabor de casa</span></p>
        <p class="ch-menu">Menú del día</p>
        ${estrella ? `<div class="ch-estrella">
          <img src="${estrella.foto}" alt="${esc(estrella.nombre)}" />
          <p class="ch-hoy">Hoy tenemos</p>
          ${otras[2] ? `<img class="ch-otra" src="${otras[2].foto}" alt="${esc(otras[2].nombre)}" loading="lazy" />` : ""}
        </div>` : ""}
        <div class="ch-contacto">
          <p>Separa tu plato</p>
          <a href="https://wa.me/${R.whatsapp}?text=${encodeURIComponent("Hola, quisiera separar un plato de la carta de hoy.")}" target="_blank" rel="noopener">${icono("wa")} ${esc(R.telefono)}</a>
          <span>${esc((R.direccion || "").replace(/,\s*Lima$/, ""))}</span>
        </div>
      </div>
      <div class="ch-interior">
        <div>${c.secciones.map(seccion).join("")}</div>
        <p class="ch-pie">Sujeto a disponibilidad del día${fotos.length ? " · Fotos referenciales" : ""}</p>
      </div>`;
  }

  /* ---------- Promociones (solo las vigentes) y recuerdos ---------- */
  function hoyLimaISO() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  // "2026-12-24T18:00" en hora de Lima (UTC-5, sin horario de verano) → fecha real
  const fechaLima = (t) => new Date((t.length === 10 ? t + "T00:00" : t) + ":00-05:00");
  function pintarPromociones() {
    const hoy = hoyLimaISO();
    const activas = (R.promociones || []).filter((p) => p.desde <= hoy && hoy <= p.hasta);
    const recuerdos = (R.recuerdos || []).filter((r) => r.fotos && r.fotos.length);
    if (!activas.length && !recuerdos.length) return;
    $("#promociones").hidden = false;
    const menu = $("#menu-promo"); menu.hidden = false;

    if (activas.length) {
      const p = activas[0];
      $("#aviso-promo").textContent = p.etiqueta || "¡Nuevo!";
      const ins = $("#insignia-promo"); ins.hidden = false;
      ins.innerHTML = `${icono("regalo")} ${esc(p.tipo || "Promoción")} activo`;
      const fin = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long" }).format(fechaLima(p.hasta));
      const premios = (p.premios || []).map((x) => typeof x === "string" ? { texto: x, ilustracion: "regalo" } : x);
      const [tituloA, ...tituloB] = (p.titulo || "").replace(/[¡!]/g, "").split(/\s+(?=Navideñ|Navidad|del |de la )/i);
      $("#promo-activa").innerHTML = `
        <article class="rifa">
          <div class="rifa-copos" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--x:${(k * 7.3) % 100}%;--d:${6 + (k % 5)}s;--r:${(k * 0.9) % 6}s;--t:${10 + (k % 4) * 4}px">${icono("copo")}</i>`).join("")}</div>
          <div class="rifa-texto">
            <p class="promo-chip"><span class="punto-vivo"></span> ${esc(p.tipo || "Promoción")} · hasta el ${fin}</p>
            <h2 class="rifa-titulo"><span>${esc(tituloA || p.titulo)}</span>${tituloB.length ? `<em>${esc(tituloB.join(" "))}</em>` : ""}</h2>
            <p class="promo-bajada">${esc(p.bajada || "")}</p>
            ${p.aviso ? `<div class="rifa-aviso">${icono("calendario")}<span>${esc(p.aviso)}</span></div>` : ""}
            ${p.fechaSorteo ? `<div class="cuenta" id="cuenta" aria-live="off">
              <p class="cuenta-titulo">El sorteo es en</p>
              <div class="cuenta-cajas"><span><b data-u="d">0</b><small>días</small></span><span><b data-u="h">0</b><small>horas</small></span><span><b data-u="m">0</b><small>min</small></span><span><b data-u="s">0</b><small>seg</small></span></div>
            </div>` : ""}
            <div class="botones-fila">
              <a class="boton boton-amarillo" data-wa="${esc(p.mensajeWhatsApp || "Hola, quisiera información de la promoción.")}" href="#" target="_blank" rel="noopener">${icono("ticket")} Quiero participar</a>
              ${p.imagen ? `<button type="button" class="boton boton-vidrio" id="ver-flyer">${icono("expandir")} Ver flyer</button>` : ""}
            </div>
          </div>
          <div class="rifa-premios">
            ${p.sello ? `<div class="rifa-sello" aria-label="${esc(p.sello.join(" igual a "))}"><b>${esc(p.sello[0])}</b><i>=</i><b>${esc(p.sello[1])}</b></div>` : ""}
            ${premios.map((x, k) => `
              <figure class="premio-foto escenario premio-${k}" data-k="${k}">
                <span class="escenario-luz" aria-hidden="true"></span>
                <span class="escenario-destellos" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
                <span class="escenario-base" aria-hidden="true"></span>
                <span class="escenario-producto"></span>
                <figcaption>${x.cantidad ? `<b class="premio-cant">${x.cantidad}</b>` : ""}<span class="premio-texto">${esc(x.texto)}</span></figcaption>
              </figure>`).join("")}
          </div>
          ${(p.pasos || []).length ? `<ol class="rifa-pasos">${p.pasos.map((x, k) => `<li class="ticket"><span class="ticket-num">N.° 00${k + 1}</span><span>${esc(x)}</span></li>`).join("")}</ol>` : ""}
        </article>`;
      $$(".premio-foto").forEach((f) => {
        const x = premios[+f.dataset.k], caja = $(".escenario-producto", f);
        const img = new Image(); img.alt = x.texto; img.decoding = "async";
        img.onload = () => { caja.appendChild(img); f.classList.add("con-foto"); };
        img.onerror = () => { caja.innerHTML = `<span class="escenario-pendiente">${icono("camara")}<small>Foto del premio</small></span>`; };
        img.src = x.foto;
      });
      const vf = $("#ver-flyer");
      if (vf) vf.onclick = () => abrirVisor([{ foto: p.imagen, titulo: p.titulo, texto: p.aviso || p.bajada }], 0);
      activarWhatsApp($("#promo-activa"));
      if (p.fechaSorteo) iniciarCuenta(fechaLima(p.fechaSorteo));
    } else {
      $("#aviso-promo").remove();
      $("#promo-activa").innerHTML = `<p class="promo-proxima">${icono("regalo")} Muy pronto nuevas promociones. ¡Síguenos en Facebook!</p>`;
    }

    if (recuerdos.length) {
      $("#recuerdos-bloque").hidden = false;
      const cont = $("#recuerdos");
      recuerdos.forEach((r) => {
        const portada = r.portada || r.fotos[0];
        const resto = r.fotos.filter((f) => f !== portada);
        const abanico = [resto[1], resto[0], portada].filter(Boolean);
        const art = document.createElement("article");
        art.className = "recuerdo-album";
        art.innerHTML = `
          <button type="button" class="abanico" aria-label="Abrir el álbum ${esc(r.titulo)}">
            ${abanico.map((f, k) => `<span class="polaroid p${k}"><img src="${miniDe(f)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${f}'"></span>`).join("")}
            <span class="abanico-num">${r.fotos.length} fotos</span>
          </button>
          <div class="recuerdo-info">
            <p class="recuerdo-etiqueta">${icono("camara")} Recuerdo</p>
            <h4>${esc(r.titulo)}</h4>
            <p>${esc(r.fecha || "")}</p>
            <button type="button" class="boton boton-vidrio boton-chico">${icono("expandir")} Ver álbum</button>
          </div>`;
        $$("button", art).forEach((x) => { x.onclick = () => abrirAlbum(r, 0); });
        cont.appendChild(art);
      });
    }
  }
  /* ---------- Álbum de recuerdos a pantalla completa ---------- */
  const miniDe = (f) => f.replace(/\.(jpe?g|png|webp)$/i, "-mini.$1");
  const album = { r: null, i: 0 };
  function abrirAlbum(r, i) {
    album.r = r;
    const tira = $("#album-tira"); tira.innerHTML = "";
    r.fotos.forEach((f, k) => {
      const t = document.createElement("button");
      t.type = "button"; t.className = "album-mini"; t.setAttribute("role", "tab"); t.setAttribute("aria-label", `Foto ${k + 1}`);
      t.innerHTML = `<img src="${miniDe(f)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${f}'">`;
      t.onclick = () => irAlbum(k);
      tira.appendChild(t);
    });
    $("#album-titulo").textContent = r.titulo; $("#album-fecha").textContent = r.fecha || "";
    const el = $("#album"); el.hidden = false; document.body.classList.add("sin-scroll");
    requestAnimationFrame(() => el.classList.add("abierto"));
    irAlbum(i, true);
    $("#album-cerrar").focus();
  }
  function cerrarAlbum() {
    const el = $("#album"); el.classList.remove("abierto"); document.body.classList.remove("sin-scroll");
    setTimeout(() => { el.hidden = true; $("#album-marco").innerHTML = ""; }, 300);
  }
  function irAlbum(i, inmediato) {
    const r = album.r; const n = r.fotos.length;
    album.i = (i + n) % n;
    const f = r.fotos[album.i];
    const marco = $("#album-marco");
    const img = new Image(); img.alt = `${r.titulo}, foto ${album.i + 1}`; img.className = "album-foto entrando"; img.decoding = "async";
    img.onload = () => {
      if (img.naturalWidth < 700) img.classList.add("chica"); // foto pequeña: no se estira a toda la pantalla
      $$(".album-foto", marco).forEach((v) => { v.classList.add("saliendo"); setTimeout(() => v.remove(), 450); });
      marco.appendChild(img);
      requestAnimationFrame(() => img.classList.remove("entrando"));
    };
    img.src = f;
    $("#album-fondo").style.backgroundImage = `url("${miniDe(f)}"), url("${f}")`;
    $("#album-contador").textContent = `${album.i + 1} / ${n}`;
    $$(".album-mini", $("#album-tira")).forEach((t, k) => {
      t.classList.toggle("activa", k === album.i); t.setAttribute("aria-selected", String(k === album.i));
      if (k === album.i) t.scrollIntoView({ block: "nearest", inline: "center", behavior: inmediato ? "auto" : "smooth" });
    });
    // precarga la siguiente
    const sig = new Image(); sig.src = r.fotos[(album.i + 1) % n];
  }
  function iniciarAlbum() {
    $("#album-cerrar").onclick = cerrarAlbum;
    $("#album-ant").onclick = () => irAlbum(album.i - 1);
    $("#album-sig").onclick = () => irAlbum(album.i + 1);
    document.addEventListener("keydown", (e) => {
      if ($("#album").hidden) return;
      if (e.key === "Escape") cerrarAlbum();
      if (e.key === "ArrowLeft") irAlbum(album.i - 1);
      if (e.key === "ArrowRight") irAlbum(album.i + 1);
    });
    let x0 = null;
    const esc0 = $(".album-escena");
    esc0.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    esc0.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) irAlbum(album.i + (dx < 0 ? 1 : -1)); });
    $(".album-escena").addEventListener("click", (e) => { if (e.target === e.currentTarget) cerrarAlbum(); });
  }

  function iniciarCuenta(meta) {
    const cajas = {}; $$("#cuenta [data-u]").forEach((b) => { cajas[b.dataset.u] = b; });
    const pintar = () => {
      let r = Math.max(0, meta - Date.now());
      if (r === 0) { $("#cuenta .cuenta-titulo").textContent = "¡Hoy es el sorteo!"; }
      const d = Math.floor(r / 864e5); r -= d * 864e5;
      const h = Math.floor(r / 36e5); r -= h * 36e5;
      const m = Math.floor(r / 6e4); r -= m * 6e4;
      const s = Math.floor(r / 1e3);
      cajas.d.textContent = d; cajas.h.textContent = String(h).padStart(2, "0");
      cajas.m.textContent = String(m).padStart(2, "0"); cajas.s.textContent = String(s).padStart(2, "0");
    };
    pintar(); setInterval(pintar, 1000);
  }

  /* ---------- Efectos: aurora, inclinación 3D y foco de luz ---------- */
  function iniciarEfectos() {
    // Cinta en movimiento solo mientras se ve
    const vis = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("en-pantalla", e.isIntersecting)), { rootMargin: "120px 0px" });
    $$(".cinta, #promociones").forEach((x) => vis.observe(x));
    if (menosMovimiento || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const objetivos = ".bloque, .tarjeta-plato, .mosaico-item, .galeria-item, .tarjeta, .opinion";
    let ultimo = null, esperando = false;
    document.addEventListener("pointermove", (ev) => { ultimo = ev; if (esperando) return; esperando = true; requestAnimationFrame(() => { esperando = false; mover(ultimo); }); }, { passive: true });
    const mover = (e) => {
      const el = e.target.closest && e.target.closest(objetivos);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", x * 100 + "%");
      el.style.setProperty("--my", y * 100 + "%");
      if (!el.matches(".tarjeta, .opinion")) el.style.setProperty("--tilt", `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg)`);
    };
    document.addEventListener("pointerout", (e) => {
      const el = e.target.closest && e.target.closest(objetivos);
      if (el && !el.contains(e.relatedTarget)) el.style.removeProperty("--tilt");
    });
  }

  /* ---------- Inicio ---------- */
  pintarLogo();
  pintarEstado();
  iniciarPortada();
  pintarCinta();
  pintarBento();
  pintarCifras();
  iniciarVisor();
  pintarFavoritos();
  pintarFiltros();
  pintarPlatos();
  pintarGaleria();
  pintarOpiniones();
  pintarVisita();
  pintarPie();
  iniciarBarra();
  activarWhatsApp();
  iniciarApariciones();
  saludoWhatsApp();
  iniciarRecorrido();
  pintarCartaHoy();
  iniciarAlbum();
  pintarPromociones();
  iniciarEfectos();
  setInterval(pintarEstado, 60000);
})();

/* iOS ignora user-scalable=no: se bloquea el gesto de pellizcar y el doble toque para agrandar */
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
let ultimoToque = 0;
document.addEventListener("touchend", (e) => { const t = Date.now(); if (t - ultimoToque < 300 && !e.target.closest("a, button, input")) e.preventDefault(); ultimoToque = t; }, { passive: false });


/* =====================================================================
   Efecto revista: platos uno por uno, números que cuentan y profundidad en la portada
   ===================================================================== */
(function () {
  "use strict";
  const menos = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const contar = (el, hasta) => {
    if (menos) { el.textContent = hasta; return; }
    const t0 = performance.now(), dur = 1100;
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(hasta * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
    el.textContent = "0"; requestAnimationFrame(paso);
  };
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; obs.unobserve(el);
    el.classList.add("visible");
    const n = el.querySelector(".premio-cant");
    if (n && /^\d+$/.test(n.textContent.trim())) contar(n, +n.textContent.trim());
  }), { threshold: 0.2 });
  const vigilar = () => {
    document.querySelectorAll(".premio-foto:not(.visible)").forEach((el) => obs.observe(el));
  };
  // los premios se dibujan después de cargar datos: se vigila al rato
  vigilar(); setTimeout(vigilar, 900); setTimeout(vigilar, 2500);

  // (sin efecto de profundidad: movía el carrusel de la portada)
})();
