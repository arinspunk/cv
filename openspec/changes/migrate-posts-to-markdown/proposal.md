# Proposal

## Why

Los 48 posts migrados a Lume siguen guardando el cuerpo como HTML copiado del sitio anterior, con las clases del diseño actual (`c-post__prompt`, `c-post__body-img`, `c-post__copy-btn`…) escritas a mano. El sitio se va a rediseñar por completo con el prototipo de `drafts/prototipo/`, y ese marcado no sirve con el diseño nuevo. Si el contenido se pasa ahora a Markdown limpio, el rediseño solo tendrá que tocar el procesador del build y las plantillas, no los posts. Y hacerlo antes del rediseño permite comprobar con `deno task compare` que la migración no cambia nada visible, cosa que dejará de ser posible cuando cambie el diseño.

## What Changes

- Los cuerpos de los 48 posts (`src/posts/<id>/<lang>.html`) se convierten en `src/posts/<id>/<lang>.md`, con un script de migración de un solo uso.
- El Markdown resultante no lleva clases de presentación: el procesador del build (`_config.ts`) sigue añadiendo el marcado de componentes (bloques de código con botón de copiar, imágenes, tablas, enlaces externos), igual que ya hace con el fixture.
- Lo que Markdown no expresa (epígrafes con `figure > blockquote + figcaption`, iframes, separadores, atributos como `width` de las imágenes y cualquier otro caso que aparezca) se queda como HTML en línea dentro del `.md`.
- La salida del build no cambia: `deno task compare` debe pasar con las mismas diferencias esperadas que hoy, o con nuevas diferencias solo si se justifican una a una.
- Se eliminan los `.html` de los posts migrados.

Fuera de alcance: todo lo visual (estilos, fuentes, layouts, plantillas), el enlace de descarga en Markdown y la retirada de `deno task compare`. Todo eso corresponde al cambio de rediseño posterior.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `blog-posts`: el requisito «Posts antiguos migrados» pasa a exigir que los 48 posts existentes tengan su fuente en Markdown (con HTML en línea solo donde Markdown no llega), además de conservar su contenido y su presentación. El requisito «HTML y clases puntuales en Markdown» se amplía de clases a `id` y atributos (`{#id}`, `{width=655}`), que la migración necesita para conservar los anchos de imagen y los anclajes de las notas.

## Impact

- `src/posts/**`: los 48 `.html` se sustituyen por `.md`.
- `scripts/`: un script nuevo de migración HTML → Markdown, del mismo estilo que `migrate-posts.ts`.
- `_config.ts`: puede necesitar ajustes en el procesador o en markdown-it para que el Markdown genere el mismo HTML que antes (por ejemplo, conservar atributos o clases puntuales).
- `deno task compare` y su lista de diferencias esperadas: es la red de seguridad del cambio.
- No cambian las URLs, los metadatos, los feeds, el sitemap ni la navegación entre idiomas.
