# Proposal

## Why

El diseño de `drafts/prototipo/` (Commit Mono y Novela, baseline de 16 px, rejilla de 12 columnas y un cielo con el sol y la luna) sustituye por completo al diseño actual del sitio, que lleva años sin cambiar y depende de fuentes, clases y scripts que el contenido ya no necesita. Con los posts ya en Markdown limpio (cambio `migrate-posts-to-markdown`), el rediseño solo tiene que tocar plantillas, estilos, scripts y el procesador del build.

## What Changes

- **BREAKING (visual)**: todas las páginas (CV, índices del blog y posts, en es/en/pt) pasan al layout del prototipo. La cabecera tiene logo, navegación (CV · Blog) e idiomas, y se oculta al bajar. El pie tiene © y enlaces. El texto va en las columnas 6–11.
- Tipografía nueva: Commit Mono en títulos, código, texto pequeño y el cuerpo del CV, y Novela en el cuerpo de los posts y de los índices. Todo cae en una baseline de 16 px; los ajustes de línea base son valores fijos en `em`, sin JS.
- Nuevo cielo en las columnas 1–5: el sol y la luna a su altura real sobre Vitoria-Gasteiz, y el color de la página según la altura del sol. Con `prefers-reduced-motion` no hay transiciones.
- Por debajo de 900 px se publica el comportamiento de reserva del prototipo: 4 columnas, texto a todo el ancho y sin cielo. El diseño móvil queda para otro cambio.
- El CV pasa a Markdown con su texto actual en los tres idiomas y el mismo layout que un post. El contenido nuevo del CV llegará en otro cambio.
- El índice del blog sigue `prototipo/blog-lista.html`: título y fecha por fila.
- Cabecera del post: `h1`, fecha `13 09 2025`, una línea con los otros idiomas («english · português») y un enlace «versión markdown» al `.md` publicado junto al post. Esto **sustituye** a los avisos `c-message` y a la descarga generada en el navegador por `markdown-converter.js`.
- **BREAKING (marcado)**: el procesador del build deja de emitir las clases `c-post__*` y genera el marcado nuevo: bloques de código con cabecera (lenguaje + copiar), figuras con `--ratio` sacado de las dimensiones reales de la imagen y tablas en un contenedor desplazable. Se quitan de los `.md` las clases de presentación que quedaron de la migración.
- El selector de idioma de la cabecera muestra los códigos en minúscula («en · pt»); el código y las URLs de portugués siguen siendo `pt`.
- Se retira el botón de LinkedIn de la cabecera y el enlace de email del pie.
- Se retiran el SCSS actual, las fuentes Sawton, `application.js`/`application.min.js`, `markdown-converter.js`, la fuente de Google (Space Mono) y `deno task compare` con su script.

Fuera de alcance: diseño móvil propiamente dicho, contenido nuevo del CV, página 404 y cambios de URLs, metadatos, feeds o sitemap.

## Capabilities

### New Capabilities

- `site-design`: sistema visual común a todas las páginas: fuentes, escala y baseline, rejilla de 12 columnas, cabecera y pie con su comportamiento, layout del CV y del índice del blog, y comportamiento de reserva por debajo de 900 px.
- `site-sky`: el cielo de las columnas 1–5: posición del sol y la luna, color de la página según el sol, panel de hora, lugar y detalles, idioma de sus textos y movimiento reducido.

### Modified Capabilities

- `blog-posts`: la cabecera del post (formato de fecha, idiomas, enlace al Markdown), el enlace de descarga (pasa a ser un `.md` publicado), el marcado de bloques de código, imágenes y tablas, y el requisito de posts migrados (deja de exigir la presentación anterior y prohíbe las clases de presentación en las fuentes).
- `site-build`: se retira «Equivalencia con el sitio anterior»; cambian los recursos estáticos publicados (fuentes y scripts nuevos, fuera los antiguos) y se publica el `.md` de cada post.
- `site-i18n`: el selector muestra códigos en minúscula y sin `title` traducido de idioma, y los avisos por traducción se sustituyen por una línea con los nombres de los idiomas en la cabecera del post.

## Impact

- `src/_includes/layouts/*.vto` y `partials/*.vto`: reescritos. `src/_data/i18n.yml`: textos nuevos, fuera los que ya no se usan.
- `src/scss/`: sustituido por los estilos del prototipo, organizados en parciales. `src/fonts/`: Commit Mono (OFL) y Novela; fuera Sawton.
- `src/js/`: `cielo.js`, `cabecera.js`, `pie.js`, un script pequeño para copiar código, y `vendor/suncalc.js` (BSD-2). Fuera `application*.js` y `markdown-converter.js`.
- `src/cv/*.html` → `src/cv/*.md`.
- `src/posts/**/*.md`: se quitan clases de presentación (`c-post__body-iframe`, `figure-img`, `c-post__body-img--figure`, `c-post__table`, `c-post__body-title`).
- `_config.ts`: procesador del cuerpo reescrito, `readImageSize` amplía a GIF y WebP, generación de los `.md` publicados.
- `deno.json` y `scripts/compare.ts`: se retira la tarea `compare`.
- `_headers` generado en el build (D7): tipo de contenido de los `.md` publicados. `netlify.toml` no cambia.
