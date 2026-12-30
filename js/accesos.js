/* Accesos rápidos: compartir la página y tenerla en la pantalla de inicio. */
(() => {
  const URL_WEB = "https://gzus1204.github.io/ramadita-web/";
  const TEXTO = "Mira la carta de hoy de La Ramadita de Grau en Huaral 🍗🌴";
  const btnApp = document.getElementById("btn-app");
  const pieApp = document.getElementById("pie-instalar"); // en celular, "instalar" va en el pie
  const verApp = (si) => { btnApp.hidden = !si; pieApp.hidden = !si; };
  const guia = document.getElementById("guia-app");
  const aviso = document.getElementById("acceso-aviso");

  const avisar = (msg) => {
    aviso.textContent = msg;
    aviso.classList.add("ver");
    clearTimeout(avisar.t);
    avisar.t = setTimeout(() => aviso.classList.remove("ver"), 2400);
  };

  /* ---------- Compartir ---------- */
  const compartir = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "La Ramadita de Grau", text: TEXTO, url: URL_WEB }); } catch { /* lo cerró */ }
      return;
    }
    try { await navigator.clipboard.writeText(URL_WEB); avisar("¡Enlace copiado! Pégalo donde quieras"); }
    catch { window.prompt("Copia el enlace:", URL_WEB); }
  };
  document.getElementById("btn-compartir").addEventListener("click", compartir);
  document.querySelectorAll("[data-compartir]").forEach((b) => b.addEventListener("click", compartir));

  /* ---------- Tenerla en el inicio ---------- */
  const yaEsApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let pedido = null; // aviso de instalación de Android/Chrome

  if (!yaEsApp) {
    if (esIOS) verApp(true);
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedido = e; verApp(true); });
  }
  window.addEventListener("appinstalled", () => { verApp(false); avisar("¡Listo! Ya está en tu pantalla de inicio"); });

  pieApp.addEventListener("click", () => btnApp.click());
  btnApp.addEventListener("click", async () => {
    if (pedido) {
      pedido.prompt();
      const { outcome } = await pedido.userChoice;
      if (outcome === "accepted") verApp(false);
      pedido = null;
    } else if (guia.showModal) {
      guia.showModal();
    }
  });
  guia.addEventListener("click", (e) => { if (e.target === guia || e.target.closest("[data-cerrar]")) guia.close(); });

  // Al entrar, los letreros "Instalar app" y "Compartir" se muestran un momento (en celular no hay "pasar el mouse")
  const accesos = document.getElementById("accesos");
  setTimeout(() => { accesos.classList.add("saluda"); setTimeout(() => accesos.classList.remove("saluda"), 4500); }, 3500);

  // Necesario para que Android ofrezca instalarla
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
