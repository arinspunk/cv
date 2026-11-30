# Design

## Context

Ver `proposal.md` (Why). Estado de partida:

- **Prototipo** (`drafts/prototipo/`): `index.html` (post con cuerpo en Commit Mono, que es el layout del CV), `blog.html` (post con cuerpo en Novela), `blog-lista.html` (índice) y `css/styles.css`, en CSS plano con tokens. Hay cinco scripts:
  - `cielo.js`: SunCalc, colores, panel, simulador con ← → y `?t=`.
  - `cabecera.js`: se oculta al bajar.
  - `pie.js`: oculta el panel cuando el pie se ve.
  - `prototipo.js`: rejilla con `G`, ajuste de línea base medido en el navegador y alto de la barra de scroll del código.
  - `vendor/suncalc.js`: SunCalc 1.9.0, BSD-2.
- **Sitio**: Lume 3.2.5.
  - `base.vto` lleva cabecera, contenido y pie dentro de un `article`. Hay layouts `post`, `blog-index` y `cv`, y parciales `header`, `footer` y `head-metas`.
  - SCSS ITCSS en `src/scss/` (unas 2300 líneas), fuentes Sawton y `application.min.js`: año del pie, cabecera, animaciones, historial del CV, descarga Markdown y botón de copiar. Además, `markdown-converter.js`.
  - El procesador de `_config.ts` añade a los posts las clases `c-post__*`, el botón SVG de copiar, `target`/`rel`, los `id` de encabezado y los recursos de `atproto-comments`.
- **Fuentes de los posts**: 48 `.md` más el fixture, todos en Markdown. Quedan clases de presentación en el HTML en línea:

  | Clase | Usos |
  |---|---|
  | `c-post__body-iframe` | 16 |
  | `c-post__body-img c-post__body-img--figure` | 15 |
  | `figure-img` | 9 |
  | `div.c-post__table` | 3 |
  | `{.c-post__body-title}` | 3 |
  | `{.c-post__body-highlight}` (fixture) | 1 |

  Además hay 6 `span.separator[role=separator]`.
  - Imágenes: 79 JPG, 39 PNG, 9 GIF, 6 JPEG y 3 WebP, todas locales. Algunas rutas son relativas (`../../img/…`).
  - Ningún bloque cercado declara lenguaje.
  - Hay 10 líneas con negrita en los posts en español.
- **CV**: `src/cv/{es,en,pt}.html`, 326 líneas cada uno.
  - Primera parte: `h1` con `<br>`, cita, párrafos, lista y bloque de conocimientos.
  - Historial en cuatro bloques (Diseño, Front-end, Back-end, IA), con decoración (sol, olas SVG, clase `appears`).
  - El año en curso lo pone JS (`.c-history__current-year`).
- **atproto-comments 2.0.0**: su CSS expone `--atproto-color-text`, `--atproto-color-muted`, `--atproto-color-border`, `--atproto-color-surface`, `--atproto-font-family`, `--atproto-font-size` y las variables del avatar.

## Goals / Non-Goals

**Goals:**
- Que el HTML publicado sea el del prototipo, sin JS para nada que pueda resolver el build: año, proporción de las imágenes, ajuste de línea base y versión Markdown.
- Que el JS que queda sea pequeño, sin bundler y prescindible (spec `site-design`, «Contenido sin JavaScript»).

**Non-Goals:**
- Diseño móvil: se publica el comportamiento de reserva de menos de 900 px del prototipo tal cual.
- Reescribir el contenido del CV, añadir lenguaje a los bloques de código existentes o corregir textos.
- Estilos de impresión.
- Página 404.

## Decisions

### D1. Estilos: el CSS del prototipo, repartido en parciales SCSS

`src/scss/` se vacía y se rehace con el CSS del prototipo, en parciales por tema. Los nombres de las secciones de `styles.css` se mantienen: `_fonts`, `_settings` (las variables; no se llama `_tokens` porque la política de permisos gestionada bloquea los ficheros con «token» en el nombre), `_base`, `_text`, `_prose`, `_code`, `_figure`, `_table`, `_layout`, `_header`, `_footer`, `_sky`, `_blog-list`, `_grid-overlay` y `_motion`. El punto de entrada sigue siendo `css/styles.scss`, así que el requisito «Estilos compilados en el build» de `site-build` no cambia. Si ya no hacen falta, se quitan los `silenceDeprecations` de `_config.ts`.

Del prototipo solo se descartan los estilos de `.hints`. Lo demás pasa tal cual, salvo los ajustes de D2 y D6 y los estilos nuevos que el prototipo no tiene:

- **Tablas**: líneas finas horizontales del color del texto, como las actuales. Commit Mono a 14/32 y celdas de una línea de 32 px, para no salir de la baseline. Las líneas se dibujan sin ocupar alto (`box-shadow: inset 0 -1px` o un fondo con degradado), nunca con `border`, que sumaría 1 px por fila y sacaría de la rejilla todo lo que va después. Las celdas miden al menos 20 caracteres: la tabla de cinco columnas de la guía de Figma se desplaza en su caja en vez de partirse en columnas de siete líneas.
- **Cabecera**: fondo sólido por defecto. `cabecera.js` la hace transparente solo arriba del todo (D4). Así, sin JavaScript se queda sólida y no tapa el texto al hacer scroll.
- **`.layout`**: su alto mínimo se redondea a la rejilla (`min-height: round(down, 100vh - var(--header-h) * 2, var(--bl))`), para que el pie empiece en un múltiplo de 16 aunque la página sea más corta que la ventana.
- **`.separator`**: una línea en blanco de 32 px con «* * *» centrado.
- **`iframe`**: a todo el ancho, con alto múltiplo de 16.
- **`strong`**: peso 700; en Novela es su negrita real, en Commit Mono sintética (ver Riesgos).
- **Menos de 900 px**: el pie baja a 14 px (a 18, «LinkedIn GitHub» no cabe en dos de las cuatro columnas y la página se desplazaba en horizontal, también en el prototipo). Las palabras largas del texto y el código en línea se parten (`overflow-wrap`), para que una AT URI no ensanche la columna.
- **`atproto-comments`**: sus variables apuntan a `--ink`, `--muted` y `--font-mono`, con el avatar de 32 px. Cabecera y botones en Commit a 14 px y el texto de cada comentario en Novela a 18 px, todo en líneas de 32 px. Se quitan los márgenes de 4 y 12 px del componente (12 → 16 entre comentarios) y no se le aplican los ajustes de `.content p` y `.content li`; sus estilos tienen sus propios ajustes (`--nudge-atproto-meta`, −5 px a 14; `--nudge-atproto-text`, −6 px a 18). Los selectores llevan `.content atproto-comments` delante para ganar al CSS del componente, que se carga después.

*Alternativa descartada*: mantener ITCSS/BEM con los nombres antiguos. El prototipo ya trae su propio sistema de nombres (`site-header`, `content`, `prose`, `code`, `sky`…) y traducirlo no aporta nada.

### D2. Línea base: desplazamientos fijos en `em` medidos una vez

El prototipo mide en el navegador cuánto hay que mover cada estilo de texto (`--nudge-*`) para que su línea base caiga en la rejilla de 16 px. Ese valor depende solo de la fuente, el tamaño y el interlineado de cada estilo, no de dónde está el texto, porque todas las cajas empiezan en la rejilla y las líneas miden 32 o 48 px. Así que es una constante por estilo.

1. Se mide una vez con `prototipo.js` en Chrome, con las páginas del prototipo y el tamaño de letra por defecto. Se miden dos variantes donde el cuerpo cambia de fuente: `text` en Commit y en Novela, y `listTitle`.
2. Cada valor se divide por el tamaño de fuente de su estilo y se guarda como variable (`--nudge-h1: -0.1111em`…) en `_settings`. La variante Novela iría dentro de `.body-novela`, pero no hace falta: en `em` vale lo mismo que la de Commit.
3. Las reglas `position: relative; top: var(--nudge-*)` del prototipo se quedan. Solo cambia de dónde sale el valor.

Las celdas de las tablas y los `figcaption` usan el valor de su estilo (`small`).

Valores medidos (Chrome, 1440 × 900, tamaño por defecto):

| Estilo | px | em |
|---|---|---|
| `text` (Commit 18 / Novela 21) | −6 / −7 | −0,3333 |
| `small`, `listDate` (14) | −5 | −0,3571 |
| `h1` (36) | −4 | −0,1111 |
| `h2` (24), `h3` (21), `listTitle` (21), `code` (18) | −8 / −7 / −7 / −6 | −0,3333 |
| `codehead`, `header`, `footer` | 0 | 0 |
| `langs` (14) | +1 | +0,0714 |

El `h4` (Commit 18, nuevo) usa el valor de `h3`, que en `em` coincide con el de `text`.

Para que el ajuste no se sume dos veces, lo que va dentro de un texto ya desplazado (`li li`, `li p`, `p small`) no se desplaza. Y los elementos en línea con otra fuente u otro tamaño (código en línea dentro de Novela, `small`, `sup`, `sub`, `kbd`) llevan `line-height: 0`: si no, agrandan la línea un píxel y el desfase se acumula.

El alto mínimo de `.layout` no se redondea a 16 directamente: el contenido normal mide 12 px más que un múltiplo de 16 (el margen bajo la cabecera), así que se redondea lo que queda tras descontar ese margen y se le vuelve a sumar. Así el pie empieza en la misma posición relativa a la rejilla en páginas cortas y largas, y su ajuste es constante.

*Alternativas descartadas*:
- Medir en el navegador en producción: añade JS, provoca un salto al cargar las fuentes y la decisión ya está tomada.
- `text-box-trim`: soporte insuficiente.

Que el valor sea constante exige que todo lo que va en el flujo mida un múltiplo de 16: textos, imágenes (D6), código, tablas (D1), iframes, comentarios del AT Protocol (D1) y el alto mínimo de `.layout` (D1). Los gists de GitHub (dos en cada versión del post de Frontity) tienen un alto que decide GitHub: `embeds.js` les añade un relleno inferior hasta el siguiente múltiplo de 16 (D4). No queda ninguna excepción.

El ajuste es exacto con el tamaño de letra por defecto. El zoom no le afecta, porque escala todo por igual. Si el lector cambia el tamaño base del navegador, se desvía desde el primer bloque, porque la cabecera mide 52 px fijos mientras la rejilla está en `rem`; el texto sigue siendo legible. Se documenta así en `_settings`.

### D3. Fuentes autoalojadas y precargadas

- **Commit Mono** (normal y cursiva, OFL) se copia de `drafts/prototipo/fonts/` a `src/fonts/` con `commit-mono-OFL.txt`. **Novela** viene del kit web completo del autor (`Novela-Complete-Webfont/`, fuera del repo por `.gitignore`): regular, cursiva, negrita y negrita cursiva, en woff2 y woff. Así las cursivas de los posts son reales y no las inclina el navegador; la negrita solo se descarga si una página la usa.
- **Fuera**: Sawton y la petición a Google Fonts (Space Mono).
- **Precarga**: en `<head>` se precarga Commit Mono normal en todas las páginas, y Novela en los posts y los índices, para reducir el salto de fuente en la baseline.

La licencia web de Novela la tiene el autor y no se publica.

### D4. JavaScript: siete scripts pequeños con `defer`, sin bundler

En `src/js/` (los copia `site.copy("js")`):

| Script | Qué hace | Dónde |
|---|---|---|
| `vendor/suncalc.js` | SunCalc 1.9.0 con su cabecera BSD-2 | todas las páginas |
| `cielo.js` | el de prototipo, con los cambios de abajo | todas las páginas |
| `cabecera.js` | como en el prototipo, pero con el fondo al revés: la cabecera es sólida por defecto y el script la hace transparente solo arriba del todo (D1) | todas las páginas |
| `pie.js` | igual que en el prototipo | todas las páginas |
| `codigo.js` | muestra el botón de copiar (el build lo publica con `hidden`) y lo hace funcionar, con su texto en el idioma de la página, y mide `--sb` de la barra de scroll de cada `pre` (de `prototipo.js`) | solo posts con código; el build lo añade igual que con `atproto-comments` |
| `embeds.js` | da a cada `.gist` un relleno inferior que completa su alto hasta un múltiplo de 16 (con `ResizeObserver` sobre el content-box, para no entrar en bucle) | solo posts con gists; el build lo añade como `codigo.js` |
| `rejilla.js` | `#grid` en la URL añade `.show-grid` al `body`; sin tecla | todas las páginas; pocas líneas, útil para comprobar D2 en producción |

Cambios en `cielo.js` respecto al prototipo:
- Sin simulador de teclado. `?t=` se queda (spec `site-sky`).
- Lee `document.documentElement.lang` y toma de un diccionario interno los textos de sol, luna y fases, y el formato de hora.
- Al arrancar, quita `hidden` de `.sky__info`. Sin JS, el panel sigue oculto y los astros quedan bajo el horizonte (`--alt` por defecto −1), con los colores de noche del CSS.
- Se actualiza cada 30 s.
- La luna muestra su próxima salida y su próxima puesta desde ahora (búsqueda de 48 h), no las del día: algunos días no sale o no se pone y el panel enseñaba `--:--`. El sol sigue con las de ese día.

**Movimiento reducido**: lo resuelve el CSS. Bajo `prefers-reduced-motion: reduce`, `_motion` pone a `none` las transiciones de `body`, `.sky__body`, `.moon-*`, `.site-header`, `.site-footer` y `.sky__info`. El JS no cambia.

`application.js`, `application.min.js`, `markdown-converter.js` y el `copy-button.svg` se borran.

### D5. Plantillas

**`base.vto`**: estructura del prototipo.
- `html[lang]`, con la clase `body-novela` si `type === "post"` o la página es un índice del blog.
- `head-metas` sin cambios, más las precargas de D3.
- Partes: parcial `header` → parcial `sky` → `div.layout > <main|article>.content.prose` → parcial `footer` → `div.cols-overlay` → scripts.
- El `article` que hoy envuelve toda la página desaparece: el post usa `article.content`, y el CV y los índices, `main.content`.

**Parcial `header`**:
- Logo «XZ» (enlace a `t.cvUrl`).
- `nav` con «CV» y `t.blogLabel`, con `aria-current="page"` según la sección: `variant` `cv` o `blog`.
- `span.langs` con los enlaces a las traducciones, como hoy (`alternates`). Cada enlace lleva `i18n[other].code` como texto, `hreflang` y `lang`, en el orden de `headerLanguages`, unidos por « · ».

**Parcial `footer`**: `© {{ year }} {{ site.author }}`, LinkedIn y GitHub. El email desaparece, como en `pie.js`.

**`post.vto`**: `h1`, y cada `p.meta` por separado:
1. `<time>` con el filtro nuevo `dmyDate` (`DD MM AAAA` en UTC).
2. La línea de idiomas: `i18n[l].name`, con `lang` y `hreflang`, en el orden de `messageLanguages`.
3. El enlace a la versión Markdown (D7).

Después, el cuerpo.

**`blog-index.vto`**: el texto de presentación del `.vto` de cada idioma (igual que hoy, sin clases) y `section.post-list` con un `article.post-list__item` por post, con `h2.post-list__title > a` y `time.post-list__date`. Sigue a `blog-lista.html`.

**`cv.vto`**: `main.content.prose` con el contenido.

**`i18n.yml`**:
- Claves nuevas: `code` (`es`/`en`/`pt`), `name` (`español`/`english`/`português`), `mdLabel`, `copyLabel` (`copiar`/`copy`/`copiar`) y `copiedLabel`.
- Se borran las que ya no se usan: `message`, `langTitle`, `langLabel`, `linkedin*`, `emailFooterTitle`, `downloadText`, `downloadLink`, `datePrefix` y `readPost`.

### D6. Procesador del cuerpo de los posts

Se reescribe el `site.process` de `_config.ts`. Sigue siendo idempotente y actúa sobre `.content.prose` de los posts. La parte de enlaces externos (punto 4) se aplica también al CV (D8).

1. **Código**: cada `pre > code` (o `pre` suelto, que se envuelve) queda así:

   ```html
   <div class="code">
     <div class="code__header">
       <span>{lenguaje}</span>
       <button type="button" class="code__copy" hidden>{copyLabel}</button>
     </div>
     <pre><code>…</code></pre>
   </div>
   ```

   - El lenguaje sale de la clase `language-*` que pone markdown-it. Si no hay, se omite el `span`, y la cabecera alinea el botón a la derecha.
   - Se mantiene el recorte del `\n` final.
   - El botón sale con `hidden`: sin JavaScript no se muestra un botón que no hace nada. `codigo.js` se lo quita.
2. **Figuras**:
   - Un `p` cuyo único hijo es un `img` se sustituye por `figure > img`. Esto sustituye al desenvolvimiento actual.
   - Cada `figure` con un `img` recibe `style="--ratio: W / H"`, con las dimensiones del fichero.
   - En el CSS, `var(--ratio)` va entre paréntesis (`100cqi / (var(--ratio))`): sin ellos la sustitución da `100cqi / W / H`, el alto redondea a 0 y la imagen no se ve.
   - `src` se resuelve contra la URL de la página y se lee de `src/`.
   - Todo `img` recibe `loading="lazy"`.
   - Si el fichero no existe o su formato no se reconoce, el build falla con el post y la ruta.
   - `readImageSize` aprende GIF (cabecera lógica, bytes 6–9, little-endian) y WebP (`VP8 `, `VP8L` y `VP8X`).
   - Un `img` en mitad de un párrafo con texto no se toca. Hoy no hay ninguno; si aparece, se queda en línea.
3. **Tablas**: cada `table` que no esté ya dentro de `div.table` se envuelve en uno, que es el contenedor desplazable.
4. **Enlaces externos, `id` de encabezados y `atproto-comments`**: sin cambios. Además se añade `codigo.js` si hay algún `.code`. Los enlaces externos (`target="_blank"` y `rel="noopener"`) se completan también en el CV, que hoy los lleva escritos a mano en sus 24 enlaces externos y los perdería al pasar a Markdown.
5. **Clases `c-post__*`**: no se emite ninguna.

Las figuras con `blockquote` (epígrafes) no llevan `img`, así que no reciben `--ratio`. Se estilan como cita con pie: el autor (`figcaption`) va con la fuente y el tamaño del cuerpo, alineado a la derecha y con raya, como `blockquote > footer` en el prototipo, no como pie de imagen.

### D7. Versión Markdown como página generada

En el mismo `site.process`, por cada post:
1. Se lee su fuente (`page.sourcePath`) y se quita el front matter.
2. Se crea una página nueva con `Page.create`, en la URL del post con `.md` en lugar de `.html` y con contenido `# {title}\n\n{cuerpo}`.
3. Se añade a `allPages`. Así entra en la salida, aunque no en el sitemap ni en los feeds, que solo consideran `.html`. Esto hay que comprobarlo.

Las rutas relativas de imágenes y enlaces siguen siendo válidas, porque el `.md` está en el mismo directorio que el `.html`.

**Tipo de contenido**: el build genera también un `_headers` de Netlify con una entrada `Content-Type: text/markdown; charset=utf-8` por cada `.md`. Netlify no garantiza comodines de extensión en mitad de una ruta, y listar las rutas es determinista.

*Alternativa descartada*: copiar los `.md` de `src/posts/` con `site.copy`. Publicaría las rutas de las fuentes (`/posts/<id>/es.md`) y no las de los posts, y llevaría el front matter.

### D8. CV en Markdown

Los tres `src/cv/*.html` se convierten a mano, con ayuda puntual de `scripts/html-to-markdown.ts` si sirve, en `src/cv/*.md`:

- **Primera parte**:
  - `# Xúlio Zé,<br>AI & Software Developer`.
  - La cita pasa a párrafo.
  - Párrafos y lista.
  - Los títulos del bloque de conocimiento van como `###`.
- **Historial**:
  - Un `##` por área.
  - `###` para los años.
  - Un párrafo para la empresa y una lista.
- **Se pierde** la decoración: sol, olas y `appears`.
- **Año en curso**: se escribe `{{ year }}`. `src/cv/_data.yml` declara `templateEngine: [vento, md]` para que Vento lo resuelva solo en el CV. Los posts no pasan por Vento: el fixture con `{{` sigue publicándose literal.
- **Comprobación**: con un script de un solo uso (no se commitea), el texto, los `href` y el `target`/`rel` de los enlaces externos del CV publicado antes y después coinciden, salvo el año.

### D9. Limpieza de clases en los posts

Un script de un solo uso (no se commitea, con sustituciones literales) quita de los `.md`:

- el atributo `class="c-post__body-iframe"`;
- las clases de los `figure` (`c-post__body-img c-post__body-img--figure`, `figure-img`);
- el `div.c-post__table` que envuelve las tablas, con sus líneas en blanco;
- `{.c-post__body-title}`;
- `{.c-post__body-highlight}` del fixture.

`span.separator[role=separator]` se queda: es semántico y lo estila D1.

**Comprobación de «Contenido conservado»** (spec `blog-posts`), antes de cambiar nada:
1. Se genera el sitio actual y se guarda fuera del repo.
2. Después del rediseño, un script de un solo uso compara, post a post, el texto normalizado del cuerpo, la lista de `href`, los `src` de `img`/`iframe`/`script` y el número de bloques de código.

### D10. Retirada de `compare`

- Se borran `scripts/compare.ts` y la tarea `compare` de `deno.json`.
- `scripts/migrate-posts.ts` y `scripts/html-to-markdown.ts` se quedan como referencia histórica, si no dependen de `compare.ts`. Ahora no dependen.
- La etiqueta `pre-lume` se conserva.

## Risks / Trade-offs

- **[Negrita sintética en Commit Mono]** Commit Mono solo tiene peso 400, así que su negrita (p. ej. los autores de los comentarios) la engorda el navegador. → Se acepta. Novela tiene cursiva y negrita reales.
- **[El ajuste de baseline no aguanta un tamaño base distinto del de por defecto]** → Se documenta en `_settings`. Sigue siendo legible y el zoom no le afecta.
- **[Tablas anchas en 6 columnas]** La de la guía de Figma tiene 5 columnas con texto largo. → Contenedor desplazable con la barra fina del código. Se revisa a ojo en la tarea de comprobación visual.
- **[Contraste en los crepúsculos]** La interpolación de colores puede acercarse al límite. → El texto elige siempre el color de mayor contraste, y con estos extremos el mínimo teórico es ≈ 4,56:1. Se comprueba muestreando la altura del sol de −20° a 30°.
- **[`Page.create` en `process`]** Que Lume publique páginas añadidas en esa fase no está probado en este repo. → Primera tarea de D7. Si no funciona, se usa un generador de páginas en `src/` (`.page.ts`) que recorre `search.pages("type=post")`.
- **[Primera carga sin fuentes]** Con `font-display: swap`, el texto salta al cargar Novela y deja de estar en la baseline un instante. → Precarga (D3). Se acepta el salto.
- **[Comentarios AT Protocol]** Los estilos dependen de las clases del componente en la versión fijada (2.0.0); si una versión nueva cambia su marcado, los comentarios pueden salir de la rejilla. → Al subir de versión, repetir la comprobación con `#grid` en los tres posts.

## Migration Plan

1. Antes de tocar nada, guardar la salida actual fuera del repo para la comprobación de D9.
2. Trabajar en la rama `feat/redesign-site` y abrir un PR. La deploy preview de Netlify sirve para revisarlo en el navegador y comprobar el `Content-Type` de los `.md`.
3. Merge a `main`. Para volver atrás, `git revert` del merge: las URLs no cambian, así que no hay redirecciones que deshacer.
