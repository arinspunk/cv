# Design

## Context

Ver `proposal.md` (Why). Estado actual:

- `src/posts/<id>/<lang>.html`: 48 cuerpos copiados del sitio anterior por `scripts/migrate-posts.ts`. Se cargan con `site.loadPages([".html"])` y se publican sin motor de plantillas.
- Un procesador en `_config.ts` completa el cuerpo de cada post: clases y botón de copiar en los `pre`, `c-post__body-img` y `loading="lazy"` en las imágenes, `target`/`rel` en los enlaces externos, `c-post__table`, el CSS/JS de `atproto-comments` y `id` en los encabezados. Es idempotente: con los `.html` actuales no cambia lo que ya está, y con Markdown lo añade.
- Los `.md` usan el markdown-it de Lume con sus valores por defecto: `html: true`, `markdown-it-attrs` y `markdown-it-deflist`, sin typographer ni linkify. El fixture ya demuestra el recorrido completo.
- `deno task compare` compara `_site/` con la etiqueta `pre-lume` y admite `--old <dir> --new <dir>`. Normaliza espacios, recorta cada nodo de texto (salvo dentro de `pre`/`code`), ordena atributos y clases y convierte las URLs internas en absolutas.

Inventario de los cuerpos:

| Elemento | Cantidad | Observaciones |
|---|---|---|
| `p` | 894 | |
| `li` | 507 | 10 listas con elementos de varias líneas |
| `a` | 465 | la mayoría con `title`; uno con `href` roto (`"""tps://…`) |
| `code` | 390 | 93 dentro de `pre` |
| `pre` | 96 | 69 con `--scroll`, 24 sin él, 3 sin clases; ninguno con lenguaje |
| `img` | 87 | `width` variable: 655, 768, 840, 900, 1200; 6 con `height` |
| `h2` / `h3` / `h4` | 135 / 78 / 27 | 12 con `id` explícito y 3 con clase |
| `figure` | 30 | 15 `c-post__body-img--figure`, 9 `figure-img`, 6 epígrafes con `blockquote` |
| `iframe` | 15 | CodePen |
| `script` | 6 | gists de GitHub |
| `table` | 3 | dentro de `div.c-post__table` |
| `small`, `span.separator`, `br`, `hr`, `cite` | pocos | notas con `id`, separadores |

Ningún cuerpo contiene `{{`.

## Goals / Non-Goals

**Goals:**
- Que la conversión sea verificable automáticamente, sin depender de revisar 48 posts a ojo.
- Que el Markdown resultante sea legible y editable a mano, con HTML solo donde haga falta.

**Non-Goals:**
- Mejorar el contenido: corregir textos, normalizar enlaces o añadir lenguaje a los bloques de código. La única excepción es el `href` roto (D6).
- Reutilizar el script para posts futuros. Es de un solo uso y se queda en `scripts/` como referencia, igual que `migrate-posts.ts`.

## Decisions

### D1. Convertidor propio sobre el DOM, bloque a bloque, con vuelta atrás a HTML

`scripts/html-to-markdown.ts` parsea cada cuerpo con `lume/deps/dom.ts` y recorre los nodos de primer nivel. Si un bloque es de un tipo que sabe convertir (`p`, `h2`–`h4`, `ul`/`ol`, `pre > code`, `img`, `blockquote` de párrafos, `table`, `hr`), emite Markdown. En cualquier otro caso emite el `outerHTML` del bloque tal cual. Dentro de los párrafos convierte `a`, `code`, `em`, `br` e `img`, y deja en HTML en línea lo demás (`small`, `cite`, `span`).

Después de convertir un bloque, lo vuelve a renderizar con la misma configuración de markdown-it que Lume y compara el resultado con el original (D3). Si no coinciden, ese bloque se queda en HTML. Al final, el script informa de cuántos bloques de cada post quedaron en HTML y por qué.

Quedarse en HTML no garantiza por sí solo que el bloque se publique igual: markdown-it solo deja pasar tal cual lo que reconoce como bloque HTML (tipos 1 a 7 de CommonMark), y un elemento en línea suelto en el primer nivel acaba dentro de un `<p>`. En los cuerpos actuales pasa con `<span class="separator" role="separator"></span>` (los tres `resarcimiento`) y con `<atproto-comments …>` (los tres `atproto-comments`), cuya etiqueta de apertura ocupa varias líneas y cuyo nombre no está en la lista de bloques. Por eso los bloques que se quedan en HTML se serializan según D7 y pasan la misma comprobación de D3. Si aun así no coinciden, el script termina con un error que señala el bloque, en vez de escribir un `.md` que cambie la salida.

Resultado sobre los 48 posts (1479 bloques de primer nivel): 1408 en Markdown; 8 en Markdown con HTML en línea (5 párrafos con un `<em>` que termina en espacio, en `contexto-extendido`, y 3 listas con `<code>` de varias líneas, en `frontity-custom-page-templates`); 63 en HTML, todos de tipos que D2 deja en HTML (30 `figure`, 15 `iframe`, 6 `script`, 6 `span.separator`, 3 `atproto-comments`), más 3 `<p>` vacíos en `impresoras-3d-muerte-simetria`. Las 48 comprobaciones de post entero pasan.

Alternativas descartadas:
- **turndown u otra librería HTML→Markdown:** no garantiza una vuelta sin pérdidas y habría que escribirle reglas para casi todo. Además, no sabe cuándo rendirse y dejar HTML.
- **Convertir todo o nada por post:** un solo elemento raro dejaría el post entero en HTML.

### D2. Qué se quita y qué se conserva en la fuente

Se quita lo que el build ya añade: las clases `c-post__prompt*` y `c-post__body-img` de las imágenes Markdown, `loading="lazy"`, el `button.c-post__copy-btn` con su SVG, `target="_blank"` y `rel="noopener"` de los enlaces externos, y los `id` de encabezado que coinciden con el que generaría el build.

Se conserva, con la sintaxis de atributos: el `width`/`height` de cada imagen (`{width=655}`), los `id` de encabezado que no coinciden con el automático (`{#nota}`) y las clases de los encabezados (`{.clase}`). Las figuras, los epígrafes, los iframes, los gists, los separadores y las notas quedan como HTML con sus clases, porque esas clases no las añade el build.

Las rutas `../img/x.jpg` pasan a `/img/x.jpg`. `compare` las normaliza igual, y así el `.md` funciona fuera del sitio.

### D3. Equivalencia «módulo build»

Para el control de cada bloque, se aplican a los dos lados las mismas reglas que D2: se quitan las clases y atributos que añade el build y el botón de copiar, se normalizan las URLs y se ordenan los atributos. Se compara el árbol resultante y, además, el `textContent` de cada bloque con los espacios colapsados pero sin recortar. Esto último cubre un punto ciego de `compare`, que recorta cada nodo de texto y no detectaría la pérdida de un espacio junto a un enlace o un `code`. La única excepción son los nodos de texto formados solo por espacios dentro de un elemento sin más texto (como el salto de línea que deja D7 dentro del separador), que se ignoran porque no se ven.

Los `id` de los encabezados no se quitan en la comparación, porque D2 conserva los que no coinciden con el automático y quitarlos ocultaría su pérdida. El script calcula el `id` automático de cada encabezado sobre el post entero, con el mismo `slugify` y la misma resolución de colisiones (`-2`, `-3`…) que el procesador, partiendo de los `id` que ya existen en el cuerpo, y solo borra de la fuente los que coinciden con ese cálculo. Como el `id` final depende también de los `id` de la plantilla, la garantía completa la da D5.

### D4. Dos ajustes en el procesador para que Markdown dé el mismo HTML

- **Imagen sola en un párrafo:** markdown-it envuelve en `<p>` una imagen que ocupa una línea, mientras que en los posts actuales el `img` es hijo directo del cuerpo. El procesador desenvuelve los `p` cuyo único hijo es un `img`. También afecta al fixture, sin consecuencias visibles, y el rediseño convertirá esas imágenes en `figure` de todos modos.
- **Salto final de los bloques de código:** markdown-it termina el contenido de un bloque cercado con `\n`, y `compare` mira el texto de los `pre` literalmente. El procesador quita ese único salto final del `code` de los bloques generados.

La alternativa era dejar las 87 imágenes y los 93 bloques como HTML en línea, lo que vaciaría el cambio de sentido.

### D5. Verificación en dos niveles

1. **Por bloque**, dentro del script (D1 y D3): decide qué se convierte y qué se queda en HTML.
2. **Por sitio**, con lo que hay ya: antes de migrar se guarda una copia de `_site/` generada desde los `.html`, fuera del repo. Después de migrar se ejecuta `deno task compare --old <copia> --new _site --verbose`, y el criterio es **cero diferencias salvo las declaradas en D6**: por lo demás, la salida debe ser idéntica tras la normalización. Además, `deno task compare` contra `pre-lume` debe seguir dando el mismo resultado que hoy, porque es requisito de `site-build`. Hoy (rama `main`, antes de este cambio) no termina limpia: da 229 diferencias inesperadas, todas en los 3 posts `atproto-comments`, cuyo contenido se editó a propósito después de la migración a Lume. El criterio es que su salida coincida con la guardada antes de migrar: las mismas diferencias y en las mismas páginas, más la corrección de D6, que también aparece aquí porque `pre-lume` tenía el enlace roto (230 en total).

### D6. Diferencias declaradas

Solo una de partida: el `href` roto `"""tps://github.com/sonnylazuardi/cursor-talk-to-figma-mcp` pasa a `https://…`, porque en Markdown no se puede representar tal cual y era un error. Cualquier otra diferencia que aparezca en D5 se corrige en el convertidor o en el procesador. Si se decide aceptarla, se añade aquí con su motivo antes de cerrar el cambio.

### D7. Formato del Markdown

Párrafos en una sola línea, sin cortar a un ancho fijo. Listas con `-` y `1.`. Bloques cercados con ``` sin lenguaje. El front matter se copia byte a byte del `.html`. Una línea en blanco entre bloques y, alrededor de cada bloque HTML, una línea en blanco antes y otra después. Dentro de un bloque HTML no queda ninguna línea en blanco salvo dentro de `pre`, porque markdown-it termina el bloque HTML en la primera línea en blanco.

Los elementos que markdown-it no reconocería como bloque HTML (elementos en línea o personalizados en el primer nivel) se escriben con la etiqueta de apertura completa sola en su línea y el cierre en la línea siguiente, para que cumplan la condición del tipo 7:

```html
<span class="separator" role="separator">
</span>

<atproto-comments thread-uri="…" strings='…'>
</atproto-comments>
```

## Risks / Trade-offs

- [El `markdown-it` del script no es exactamente el de Lume: otra versión u otros plugins] → El script importa markdown-it y los plugins con las mismas versiones que `deno.lock` (14.1.1, attrs 4.5.0, deflist 3.0.0) y las mismas opciones. Si aun así difiere, D5 lo detecta.
- [Escapado de caracteres especiales (`*`, `_`, `[`, `|`, `#` o `1.` a principio de línea) que cambie el texto] → D3 compara el texto. Un bloque mal escapado se queda en HTML y aparece en el informe.
- [Demasiados bloques acaban en HTML y el cambio pierde valor] → El informe por post lo hace visible. Si un tipo de bloque cae a menudo, se mejora el convertidor en lugar de aceptarlo.
- [Un bloque HTML con línea en blanco interna rompe el parseo del Markdown que lo sigue] → D7 lo evita al serializar, y D3 lo detecta si se escapa.
- [Las listas anidadas o con elementos de varias líneas se reinterpretan como listas sueltas, con `<p>` en cada `li`] → D3 compara el árbol. Si cambia, la lista se queda en HTML.
- [Un bloque que se queda en HTML se publica distinto porque markdown-it no lo reconoce como bloque y lo mete en un `<p>`] → D7 lo serializa como bloque de tipo 7 y D3 también comprueba los bloques en HTML; si no coinciden, el script falla (D1).
- [La comprobación por bloque no ve las interacciones entre bloques: un bloque HTML de tipo 7 que se traga las líneas siguientes hasta la primera en blanco, la continuación perezosa de una lista, los `id` de encabezado que dependen del documento entero] → D7 deja una línea en blanco alrededor de cada bloque HTML, y D5 compara el sitio completo.
- [`markdown-converter.js` (la descarga en Markdown del navegador) depende del HTML publicado] → El HTML publicado no cambia (D5), así que la descarga tampoco.

## Migration Plan

1. Generar `_site/` con los `.html` actuales y copiarlo fuera del repo.
2. Ajustar el procesador (D4) y comprobar que `compare --old <copia>` sigue sin diferencias con los `.html`: los ajustes no deben cambiar nada todavía.
3. Ejecutar el convertidor, que escribe los `.md` junto a los `.html`, y revisar el informe.
4. Borrar los `.html`, generar el sitio y ejecutar las dos comparaciones de D5.
5. Un solo commit con los `.md`, el borrado de los `.html` y los ajustes del procesador. Para deshacerlo basta revertir el commit.
