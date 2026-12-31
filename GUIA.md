# Guía de la página web — La Ramadita de Grau

## 1. Cómo ver la página en tu PC

Doble clic en **`ver-pagina.bat`**. Se abre el navegador en `http://localhost:8787`.
Deja la ventana negra abierta mientras miras la página; ciérrala para terminar.

> Si abres `index.html` directamente con doble clic, casi todo funciona, pero el recorrido 360° con
> fotos reales puede no cargar (el navegador lo bloquea por seguridad). Usa `ver-pagina.bat`.

Después de cambiar algo, guarda el archivo y recarga la página con **Ctrl + F5**.

## 2. Qué archivo se edita

Solo **`js/datos.js`** (ábrelo con el Bloc de notas o VS Code). Ahí están:

| Qué | Dónde en `datos.js` |
|---|---|
| WhatsApp y teléfono | `whatsapp` (con 51 delante, sin espacios) y `telefono` |
| **La carta de hoy** (cada mañana) | `cartaHoy`: entradas y segundos, con `precio` si quieres. Normalmente los platos llegan solos de Facebook (sin precios) y los precios los manda el generador de cartas directo a la web |
| Carrusel grande del inicio (fotos y frases) | `portada` (en el título, `\|` = salto de línea) |
| Logo | `logo` y `logoChico` |
| Horarios | `horarios` (un renglón por día; 0 = domingo, 1 = lunes…) |
| Feriados o días con otra hora | `feriados` (fecha, motivo y `turnos: []` si cierran); la web avisa una semana antes |
| Platos, precios y descripciones | `platos` (`destacado: true` = sale en "Favoritos de la casa") |
| Categorías de la carta | `categorias` |
| Tarjetas "Un lugar para volver en familia" | `destacados` |
| Cifras animadas (5.0, 2 pisos, +15 platos) | `cifras` |
| Opiniones de clientes | `opiniones` y `google` |
| Recorrido 360° | `recorrido360` |
| Fotos del local | `galeria` |
| Facebook / Instagram / TikTok | `redes` |

### Dónde va cada foto (mapa rápido)

| Sección de la página | Carpeta y archivo | Formato ideal |
|---|---|---|
| Carrusel del inicio | `img/local/portada-1.jpg`, `portada-2.jpg`, `portada-3.jpg` | Horizontal, 1600 px de ancho |
| Tarjetas "Zona de juegos" y "Dos pisos" | `img/local/juegos.jpg`, `img/local/comedor-2.jpg` | Horizontal |
| Favoritos y carta | `img/platos/<nombre>.jpg` (el nombre que dice `foto`) | Cuadrada o vertical, 900 px |
| Galería "Así se vive la Ramadita" | `img/local/fachada.jpg`, `comedor-1.jpg`, `juegos.jpg`, `comedor-2.jpg` | Horizontal |
| Recorrido 360° | `img/360/entrada.jpg`, `primer-piso.jpg`, `zona-juegos.jpg`, `segundo-piso.jpg` | Panorámica 2:1 |
| Logo | `img/logo.jpg` y `img/logo-chico.jpg` (ya están hechos a partir de `img/icono.png`) | — |

Basta con **copiar la foto con ese nombre** en esa carpeta: la página la toma sola. Mientras no
exista, se ve un fondo de color con el nombre del plato.

Si cambias `datos.js` y no ves el cambio, presiona **Ctrl + F5**.

Todo lo marcado **[CONFIRMAR]** son datos que puse de ejemplo (horarios, pollería, desayunos):
revísalos con tu mamá.

Reglas para no romper nada:
- Los textos van entre comillas: `"Ceviche"`.
- Cada elemento termina en coma.
- Precio: un número (`25` o `12.5`). Si pones `null`, la página dice "Consultar precio".
- Si la página queda en blanco después de editar, casi siempre falta una coma o una comilla.

## 3. Fotos de los platos

**Dónde se guardan:** `img/platos/`, con el **mismo nombre** que dice `foto` en `datos.js`
(ej. `img/platos/ceviche.jpg`). Si cambias el nombre del archivo, cámbialo también en `datos.js`.

**Cómo tomarlas (con el celular):**
1. **Luz natural**, cerca de una ventana o afuera en la sombra. Nada de flash.
2. **Plato recién servido**, limpio en los bordes, sobre una mesa ordenada.
3. **Ángulo de 45°** (como lo ve quien se sienta) para casi todo; **desde arriba** para el ceviche
   o platos planos.
4. Foto **cuadrada o vertical** (en el celular, modo "1:1" o normal en vertical). La página la
   recorta: deja el plato al centro con algo de espacio alrededor. En los favoritos el nombre va
   escrito sobre la parte de abajo de la foto, así que no pongas lo más importante abajo.
5. Toca la pantalla sobre el plato para enfocar y baja un poco el brillo si sale "quemado".
6. Toma 3–4 de cada plato y elige la mejor.

**Tamaño:** que pese menos de 400 KB. Si salen muy pesadas, pásalas por
[squoosh.app](https://squoosh.app) (formato JPG, calidad 75, ancho 1200 px).

## 4. Fotos del local

En `img/local/`:
- `portada-1.jpg`, `portada-2.jpg`, `portada-3.jpg` — el carrusel del inicio (horizontal, 1600 px).
  Ideas: 1) una mesa llena de platos vista desde arriba, 2) la zona de juegos con niños jugando
  (con permiso de los padres), 3) un plato del menú del día. La foto se oscurece un poco a la
  izquierda para que se lea el texto y a la derecha aparece el logo: mejor que lo principal
  esté al centro o a la derecha.
- `fachada.jpg`, `comedor-1.jpg`, `juegos.jpg`, `comedor-2.jpg` — galería y tarjetas.

## 5. Fotos 360° del recorrido

### Qué es una foto 360
Una sola imagen que cubre todo alrededor (y arriba y abajo). Debe tener proporción **2:1**
(ej. 6000 × 3000 o 8000 × 4000). La página la muestra para que la gente la arrastre y "mire".

### Con qué tomarla (de mejor a más simple)
1. **Cámara 360** (Insta360 X3/X4, Ricoh Theta): un solo disparo, la mejor calidad. Se alquilan.
2. **Celular con app de panorama 360:** por ejemplo *Panorama 360* o la app de cámara del
   celular si trae "Esfera" o "Photo Sphere". Toma varias fotos girando y las une sola.

### Cómo tomarla bien (con el celular)
1. Ponte en el **punto central** del ambiente (no pegado a la pared).
2. **No te desplaces**: gira sobre el celular, no sobre tu cuerpo. Imagina que el celular es el
   centro de un círculo y tú das la vuelta a su alrededor. Si tienes trípode o palo de selfie, mejor.
3. Celular a la **altura de los ojos** (~1,5 m).
4. Que **nadie se mueva** durante la toma (mejor antes de abrir o sin gente).
5. **Luces prendidas** y cortinas abiertas; evita contraluz fuerte de la puerta.
6. Sigue los puntos que marca la app hasta completar arriba, al medio y abajo.

### Qué puntos tomar (ya están configurados)
| Archivo | Dónde pararte |
|---|---|
| `img/360/entrada.jpg` | Justo pasando la puerta, mirando hacia adentro |
| `img/360/primer-piso.jpg` | Centro del comedor del primer piso |
| `img/360/zona-juegos.jpg` | Frente a la zona de juegos |
| `img/360/segundo-piso.jpg` | Centro del comedor del segundo piso |

Guarda cada foto con ese nombre exacto. Si quieres más o menos puntos, me pasas las fotos y
ajusto `recorrido360` en `datos.js`.

### Las flechas para "caminar"
Cada escena tiene `enlaces` (las flechas). El `angulo` dice hacia dónde apunta la flecha:
`0` = frente, `90` = derecha, `-90` = izquierda, `180` = atrás. Con las fotos reales se ajusta
mirando dónde está la puerta o la escalera. Para saber el ángulo exacto: abre
`http://localhost:8787/?ajustar`, presiona **F12** (pestaña *Console*) y haz clic en la foto 360
justo sobre la puerta o escalera: aparecen `Pitch` (= `inclinacion`) y `Yaw` (= `angulo`).
O pásame las fotos y yo lo dejo listo.

## 6. Publicar en internet (cuando esté lista)

La página no necesita servidor ni base de datos; se puede publicar **gratis** en Netlify,
Cloudflare Pages o GitHub Pages arrastrando esta carpeta. Un dominio propio (ej.
`laramaditadegrau.pe`) cuesta aprox. S/ 50–100 al año y es opcional.

Después de publicarla, agrega el enlace en el **Perfil de Google** del restaurante
(opción "Agregar sitio web").

## 7. La carta de hoy (todos los días)

En `js/datos.js`, busca `cartaHoy` y cambia los platos del día:

```js
{ titulo: "Segundos", platos: [
  { nombre: "Ají de gallina" },
  { nombre: "Seco de cordero" },
] },
```

Agrega o quita renglones copiando una línea `{ nombre: "..." },`. La fecha ("Hoy, viernes 27
de noviembre") cambia sola cada día; los platos se quedan hasta que los cambies.

**Más adelante (opcional):** que la web lea sola la publicación diaria de Facebook. Necesita una
app de desarrollador de Meta con permiso de la página, leer el texto de la imagen y un pequeño
servidor que lo haga cada mañana. Otra opción es que el sistema de caja del restaurante, que ya
registra el "Menú de hoy", publique esa lista para la web.

## 8. Promociones, sorteos y fechas especiales

En `js/datos.js`, parte `promociones`. Cada promoción tiene:

| Campo | Qué es |
|---|---|
| `tipo` | "Sorteo de Navidad", "Día de la Madre", "Fiestas Patrias"... |
| `etiqueta` | El aviso que parpadea en la barra, ej. `"¡Sorteo!"` |
| `desde` / `hasta` | Fechas `"AAAA-MM-DD"`. Fuera de ese rango la promo desaparece sola |
| `fechaSorteo` | (opcional) `"2026-12-24T18:00"` para la cuenta regresiva |
| `imagen` | El flyer, en `img/promociones/` (vertical o cuadrado) |
| `pasos`, `premios` | Listas cortas |
| `mensajeWhatsApp` | El mensaje que se abre al tocar "Quiero participar" |

Para una nueva fecha (ej. Día de la Madre), copia el bloque `{ ... },` completo y cambia los datos.

## 9. Recuerdos (sorteos y fechas pasadas)

En `js/datos.js`, parte `recuerdos`. Pon las fotos en una carpeta, por ejemplo
`img/recuerdos/navidad-2025/`, y lístalas:

```js
{ titulo: "Sorteo de Navidad 2025", fecha: "Diciembre 2025",
  fotos: ["img/recuerdos/navidad-2025/1.jpg", "img/recuerdos/navidad-2025/2.jpg"] },
```

Se muestran pequeñas debajo de la promoción; al tocarlas se abren en grande.

## 10. La carta de hoy se lee sola de Facebook

La web muestra en "La carta de hoy" lo que publicas cada mañana en Facebook. Solo hay que
**escribir los platos en el texto de la publicación** (como ya lo haces):

```
Entradas:
🔸 Huancaína
Almuerzos:
🔸 Pollo Broster
Platos extra:
🔸 Arroz chaufa
```

Los títulos que reconoce son **Entradas**, **Almuerzos** (o Segundos) y **Platos extra**. La
dirección, el horario y la despedida se ignoran solos.

Piezas:
- `scripts/leer-carta.mjs`: convierte el texto en la carta.
- `scripts/actualizar-carta.mjs`: pide la última publicación a Facebook y guarda `data/carta-hoy.json`.
- `.github/workflows/carta-del-dia.yml`: lo ejecuta solo a las 7:30, 9:00 y 11:00 a. m.
- Si no hay carta de hoy, la web muestra la última publicada; si no hay ninguna, usa `cartaHoy` de `datos.js`.

Probar sin Facebook: `node scripts/actualizar-carta.mjs --texto scripts/ejemplo-publicacion.txt`

### Conectar tu página (una sola vez, lo haces tú con tu cuenta)
1. Entra a **developers.facebook.com** → *Mis apps* → **Crear app** → tipo *Empresa*.
2. En la app, abre **Explorador de la API Graph**, elige tu página "Restaurante La Ramadita de
   Grau" y pide el permiso **pages_read_engagement**. Genera el token de la página.
3. Conviértelo en **token de larga duración** (Herramientas → *Depurador de tokens* → *Ampliar*).
   Un token de página obtenido así no vence mientras no cambies tu contraseña.
4. En el repositorio de GitHub de la web: *Settings → Secrets and variables → Actions* y crea:
   - `FB_PAGE_ID` = `61570904229904`
   - `FB_PAGE_TOKEN` = el token del paso 3
5. Pestaña **Actions** → *Carta del día* → **Run workflow** para probar.

⚠️ El token es como una contraseña: nunca lo pegues en `datos.js`, en la web ni en un chat.

### Forma simple (sin Facebook para desarrolladores) — la que usamos
1. Copia el texto de tu publicación del día en Facebook.
2. Abre (guárdalo en favoritos del celular):
   https://github.com/gzus1204/ramadita-web/edit/main/carta-de-hoy.txt
3. Borra todo, pega el texto nuevo y toca **Commit changes** (dos veces).
4. En 1–2 minutos la web muestra la carta nueva.

### Aviso instantáneo (Cloudflare Worker) — lo que está activo ahora
Cuando publicas en la página de Facebook, Facebook avisa al instante a un pequeño programa en
Cloudflare (`carta-ramadita`, código en `aviso-facebook/worker.js`). Este avisa a GitHub, que
ejecuta *Carta del día* y guarda la carta en `data/carta-hoy.json`. **En 1–2 minutos aparece en la web.**

- App de Meta: **Carta Ramadita Web** (publicada, con la política `privacidad.html`).
- Secretos en Cloudflare: `GITHUB_TOKEN`, `FB_APP_SECRET` y `VERIFY_TOKEN`. En GitHub: `FB_PAGE_TOKEN`.
- Respaldo: GitHub revisa sola cada 30 min de 7:00 a 13:30 (a veces con retraso).
- Si la carta no cambia: *Actions → Carta del día → Run workflow*, o usa la forma simple de arriba.
- Si cambias tu contraseña de Facebook, el token vence: hay que generar uno nuevo y ponerlo en `FB_PAGE_TOKEN`.
