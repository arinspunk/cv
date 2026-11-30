# Tasks

## 1. Preparación

- [x] 1.1 Crear la rama `feat/redesign-site` desde `main`, generar el sitio actual (`deno task build`) y copiar `_site/` a un directorio fuera del repo (D9); verificar que la copia contiene los 48 posts (16 × 3 idiomas), los 3 CV y los 3 índices

## 2. Fuentes y estilos

- [x] 2.1 Copiar Commit Mono (normal, cursiva y `commit-mono-OFL.txt`) y Novela (woff2 y woff) de `drafts/prototipo/fonts/` a `src/fonts/` y borrar las Sawton (D3); verificar que tras el build están en `_site/fonts/` y que no queda ninguna Sawton
- [x] 2.2 Sustituir `src/scss/` por los parciales de D1 con el CSS del prototipo (sin `.hints` ni el simulador) y añadir los estilos nuevos de tablas (líneas sin `border`), `.separator`, `iframe`, `strong` y variables de `atproto-comments`, la cabecera sólida por defecto y el alto mínimo de `.layout` redondeado a la rejilla (D1); quitar los `silenceDeprecations` que sobren; verificar que el build compila `css/styles.css` sin avisos y sin otros `.css`, y que una fila de tabla mide exactamente 32 px
- [x] 2.3 Añadir `_motion` con las transiciones a `none` bajo `prefers-reduced-motion: reduce` (D4); verificar en Chrome DevTools (emulación de movimiento reducido) que el cielo y la cabecera cambian sin animar
- [x] 2.4 Medir con `drafts/prototipo/js/prototipo.js` en Chrome los desplazamientos de cada estilo (cuerpo Commit y Novela), convertirlos a `em` y guardarlos como variables `--nudge-*` en `_settings`, con la variante de `.body-novela` si difiere (D2); anotar los valores medidos en D2

## 3. Plantillas e i18n

- [x] 3.1 Actualizar `src/_data/i18n.yml` con las claves nuevas de D5 y borrar las que ya no se usan; añadir el filtro `dmyDate` en `_config.ts`; verificar que `grep` de cada clave borrada en `src/` no devuelve nada
- [x] 3.2 Reescribir `base.vto` y los parciales `header`, `footer` y `sky` (nuevo) según D5, con las precargas de D3; verificar en un post, un índice y el CV de cada idioma que el logo y «CV · Blog» enlazan al idioma de la página, que la sección actual lleva `aria-current`, que el selector muestra los códigos en minúscula con `hreflang`, que el pie dice «© <año> Xúlio Zé» con LinkedIn y GitHub, y que no hay botón de LinkedIn ni referencias a Google Fonts
- [x] 3.3 Reescribir `post.vto` (cabecera con `h1`, fecha `DD MM AAAA`, línea de idiomas y enlace a la versión Markdown) y aplicar `body-novela` a posts e índices; verificar en `oneshot-vs-dialogo` (es) que aparece `<time datetime="2025-10-13">13 10 2025</time>`, «english · português» enlazados, y que el fixture (solo en español, generado con `LUME_DRAFTS=true`) no tiene línea de idiomas
- [x] 3.4 Reescribir `blog-index.vto` y los textos de `src/blog-index/*.vto` sin clases (D5); verificar que los tres índices listan sus posts por fecha descendente con título enlazado y fecha `DD MM AAAA`, y que siguen enlazando su feed

## 4. JavaScript

- [x] 4.1 Añadir `src/js/vendor/suncalc.js`, `cielo.js` (sin teclado, con `?t=`, textos por idioma, `hidden` del panel), `cabecera.js`, `pie.js` y `rejilla.js` (D4); verificar con `?t=2026-06-21T14:00`, `?t=2026-06-21T21:45` y a medianoche que el sol, la luna, los colores y el panel son los esperados, que ← → no cambian la hora, que los detalles se despliegan con «[+]» y `aria-expanded`, que el panel se oculta con el pie a la vista y que `#grid` muestra la rejilla
- [x] 4.2 Comprobar el contraste: muestrear con un script de un solo uso la altura del sol de −20° a 30° en pasos de 0,5° con la paleta y la regla de `cielo.js`; verificar que el contraste texto/fondo nunca baja de 4,5:1
- [x] 4.3 Comprobar las páginas con JavaScript desactivado; verificar que se leen el título, la fecha, el cuerpo y el pie, que los enlaces funcionan, que el fondo es azul noche, que no se ven astros ni panel, que la cabecera tiene fondo sólido y no tapa el texto al bajar, y que no se ve ningún botón de copiar

## 5. Procesador del cuerpo

- [x] 5.1 Ampliar `readImageSize` a GIF y WebP (D6); verificar con `bifaces-pedra.gif` y `vectorstores-johnny-5-input.webp` que devuelve sus dimensiones reales (comparadas con `sips -g pixelWidth -g pixelHeight`)
- [x] 5.2 Reescribir el procesador según D6: caja de código con cabecera, lenguaje y botón (con `hidden`); figuras con `--ratio` y `loading="lazy"`, y fallo del build si una imagen no existe; tablas en `div.table`; sin clases `c-post__*`; `codigo.js` solo en posts con código; verificar en el fixture (con un bloque ```` ```html ```` añadido) y en `contexto-extendido-v2` (el de la PWA no tiene código) el marcado generado, y que una imagen inexistente en el fixture hace fallar el build con el post y la ruta
- [x] 5.3 Añadir `src/js/codigo.js` (copiar con texto por idioma y medida `--sb`); verificar en `deno task serve` que el botón aparece al cargar el script, que copiar copia el contenido exacto, que el botón muestra «copied»/«copiado» unos segundos y que un bloque con scroll no desplaza el texto siguiente fuera de la baseline

## 6. Versión Markdown

- [x] 6.1 Generar el `.md` de cada post con `Page.create` desde el procesador (D7), o con un `.page.ts` si Lume no publica páginas añadidas en `process`; verificar que existe `_site/blog/oneshot-vs-dialogo.md`, que empieza por `# ¿One-shot prompting? Prefiero conversar con mi IA`, que no lleva front matter y que no aparece en `sitemap.xml` ni en los feeds
- [x] 6.2 Generar `_site/_headers` con `Content-Type: text/markdown; charset=utf-8` para cada `.md`; verificar que lista los 48 `.md` de los posts (16 × 3 idiomas; el fixture es `draft` y no se publica) y nada más

## 7. Limpieza de los posts

- [x] 7.1 Quitar de los `.md` de `src/posts/` las clases de presentación de D9 con un script de un solo uso; verificar que `grep -rE 'c-post__|figure-img' src/posts` no devuelve nada, que siguen los 6 `span.separator` y que el build termina sin errores

## 8. CV

- [x] 8.1 Convertir `src/cv/{es,en,pt}.html` en `.md` según D8, con `templateEngine: [vento, md]` en `src/cv/_data.yml` y `{{ year }}` en las etapas abiertas, y borrar los `.html`; verificar que el CV publicado tiene el año del build en las etapas abiertas, que el fixture sigue mostrando `{{ variable }}` literal y que un script de un solo uso no encuentra diferencias de texto, de `href` ni de `target`/`rel` de los enlaces externos entre el CV de la copia de 1.1 y el nuevo, salvo el año (resultado: texto idéntico; mismos 40 `href`; 3 enlaces externos que antes no tenían `target`/`rel` ahora los tienen, como pide la spec; el año va con dos cifras, «2020–26», como el resto de etapas)

## 9. Retirada de lo antiguo

- [x] 9.1 Borrar `src/js/application.js`, `application.min.js`, `markdown-converter.js`, `src/_includes/partials/copy-button.svg`, `scripts/compare.ts` y la tarea `compare` de `deno.json` (D10); verificar que el build termina sin errores, que `grep -rn "compare\|application.min\|markdown-converter\|copy-button" src _config.ts deno.json` no devuelve nada y que `_site/` no contiene ninguno de esos ficheros

## 10. Verificación integral

- [x] 10.1 Comparar con un script de un solo uso cada post de la copia de 1.1 con el nuevo `_site/` (texto normalizado del cuerpo, `href`, `src` de `img`/`iframe`/`script` y número de bloques de código, D9); verificar que no hay diferencias en ningún post
- [x] 10.2 Revisar con `#grid` en Chrome a 1440 px un post en Novela con imagen, código, lista, cita y tabla (`guia-integrar-figma-con-ia`), un post con epígrafe (`impresoras-3d-muerte-simetria`), `resarcimiento`, `atproto-comments`, un índice y el CV, además de una página más corta que la ventana (o la ventana muy alta); verificar que todas las líneas base caen en la rejilla (±1 px), incluido el pie salvo en los posts con `atproto-comments`, y que el texto ocupa las columnas 6–11 (comprobado en Chrome sin interfaz con un medidor de línea base sobre las 54 páginas: 51 sin desvíos; los 3 `atproto-comments` solo en el pie, la excepción aceptada)
- [x] 10.3 Revisar los mismos posts a 400 px de ancho; verificar que no hay desplazamiento horizontal de la página, que el cielo no se muestra y que el código y la tabla se desplazan dentro de su caja
- [x] 10.4 Comprobar en el navegador que los embeds de CodePen y los gists cargan, que los comentarios de `atproto-comments` se muestran legibles con los colores del sitio, y que la cabecera se oculta al bajar, reaparece al subir y se muestra al tabular hasta ella (gists, comentarios y cabecera comprobados; los CodePen tampoco cargan en producción, xulioze.com, porque Cloudflare de CodePen devuelve 403 al embed: problema externo, mismo iframe que antes)
- [x] 10.5 Validar el cambio con `openspec validate redesign-site --strict`; hacer los commits en la rama y abrir el PR; verificar en la deploy preview de Netlify que `curl -I` de un `.md` devuelve `content-type: text/markdown; charset=utf-8` y que las URLs de `site-build` siguen respondiendo 200

## Workflow follow-up

- Revisión visual del autor en la deploy preview antes del merge.
- Sincronizar los deltas (`blog-posts`, `site-build`, `site-i18n`, y las specs nuevas `site-design` y `site-sky`) y archivar el cambio.
