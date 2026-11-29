# Tasks

## 1. Línea base de la salida actual

- [x] 1.1 Generar el sitio con los `.html` actuales (`deno task build`) y copiar `_site/` a un directorio fuera del repo (D5); verificar que `deno task compare --old <copia> --new _site --verbose` informa de 0 diferencias de cualquier tipo y que `deno task compare` contra `pre-lume` pasa como hoy

## 2. Ajustes del procesador

- [x] 2.1 En el procesador de `_config.ts`, desenvolver los `p` cuyo único hijo es un `img` (D4); verificar que el fixture publica la imagen como hijo directo del cuerpo y que `compare --old <copia>` sigue con 0 diferencias con los `.html`
- [x] 2.2 En el mismo procesador, quitar el único `\n` final del `code` de los bloques de código (D4); verificar que el bloque del fixture ya no termina en salto de línea y que `compare --old <copia>` sigue con 0 diferencias con los `.html` (si algún post antiguo tenía ese salto, limitar el ajuste para no tocarlo y anotarlo en D4)

## 3. Convertidor HTML → Markdown

- [x] 3.1 Crear `scripts/html-to-markdown.ts` con la lectura de cada `src/posts/<id>/<lang>.html`, la copia byte a byte del front matter y la escritura de `<lang>.md` al lado; incluir un modo `--post <id>` para trabajar con uno solo; verificar que en un post de prueba el `.md` tiene el front matter idéntico y el cuerpo entero como HTML (todavía sin convertir)
- [x] 3.2 Añadir la comprobación por bloque de D3: renderizar con markdown-it 14.1.1, `markdown-it-attrs` 4.5.0 y `markdown-it-deflist` 3.0.0 con las opciones de Lume, quitar a los dos lados lo que añade el build salvo los `id` de encabezado, comparar el árbol y el texto con los espacios colapsados, y dejar en HTML el bloque que no coincida; comprobar también los bloques que se quedan en HTML y terminar con error si no coinciden (D1, D3); verificar con un bloque cuya conversión se fuerce a perder un espacio junto a un enlace (debe detectarlo y caer a HTML)
- [x] 3.3 Convertir párrafos con su contenido en línea (`a` con `title`, `code`, `em`, `br`, y `small`/`cite`/`span` como HTML en línea) y encabezados con `{#id}`/`{.clase}` solo cuando no coinciden con el automático, calculado sobre el post entero con el mismo `slugify` y las mismas colisiones que el procesador (D2, D3); verificar sobre `oneshot-vs-dialogo` que esos bloques pasan la comprobación y no aparecen `target` ni `rel` en el `.md`
- [x] 3.4 Convertir listas (incluidas las anidadas y las de elementos de varias líneas), citas de párrafos, `hr` y tablas (dejando como HTML el `div.c-post__table` que las envuelve, con líneas en blanco a su alrededor, D7); verificar sobre `como-hablar-con-chatgpt` y `guia-integrar-figma-con-ia` que pasan la comprobación o caen a HTML con su motivo en el informe
- [x] 3.5 Convertir los bloques de código a bloques cercados sin lenguaje, sin botón ni clases, e imágenes a `![alt](/img/…){width=…}` con rutas desde la raíz (D2); verificar sobre `construir-pwa-con-chatgpt` que no queda `c-post__prompt`, `c-post__copy-btn`, el SVG ni `c-post__body-img` en imágenes Markdown
- [x] 3.6 Serializar el resto (figuras, epígrafes, iframes, gists, separadores, notas) como HTML sin líneas en blanco internas fuera de `pre`, y los elementos que markdown-it no reconoce como bloque con la apertura y el cierre en líneas separadas (D7); corregir el `href` roto (D6); añadir el informe final por post con el número de bloques que quedan en HTML y su tipo; verificar sobre `resarcimiento` y `atproto-comments` que el separador y el componente no quedan dentro de un `<p>`, y que el script termina sin errores sobre los 48 posts

## 4. Migración y verificación

- [x] 4.1 Ejecutar el convertidor sobre los 48 posts y revisar el informe; si un tipo de bloque convertible cae a HTML de forma repetida, mejorar el convertidor y repetir; verificar que se generan 48 `.md` y anotar en D1 el recuento final de bloques en HTML
- [x] 4.2 Borrar los 48 `.html` de `src/posts/` y generar el sitio; verificar que `find src/posts -name '*.html'` no devuelve nada y que el build termina sin errores
- [x] 4.3 Ejecutar `deno task compare --old <copia> --new _site --verbose`; verificar que solo aparece la diferencia declarada en D6 (el `href` corregido) y, para cualquier otra, corregir el convertidor o el procesador, o declararla en D6 con su motivo
- [x] 4.4 Ejecutar `deno task compare` contra `pre-lume`; verificar que termina con 0 URLs ausentes y que su salida coincide con la guardada en 1.1 (las 229 diferencias previas de los 3 posts `atproto-comments` más la corrección de D6, ver D5)
- [ ] 4.5 Comprobar en `deno task serve` un post con código, uno con CodePen, uno con gist, `atproto-comments` y `resarcimiento`: el botón de copiar copia, los embeds cargan, los comentarios se muestran (y `atproto-comments` no está dentro de un `<p>`), el separador se ve como antes y la descarga «como markdown» funciona
- [ ] 4.6 Hacer un solo commit con los `.md`, el borrado de los `.html`, los ajustes de `_config.ts` y el script; verificar con `git show --stat` que no incluye nada más
- [ ] 4.7 Sincronizar el delta de `blog-posts` con `openspec/specs/blog-posts/spec.md` y archivar el cambio; verificar que el spec principal recoge los dos requisitos modificados
