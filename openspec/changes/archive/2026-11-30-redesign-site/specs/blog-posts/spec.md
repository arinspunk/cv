# Spec Delta

## MODIFIED Requirements

### Requirement: Cabecera del post generada
La cabecera del post SHALL generarse a partir de `title`, `date` y las traducciones del post: el título como `h1` y, debajo, en líneas de texto pequeño, la fecha de publicación en formato `DD MM AAAA`, los otros idiomas en los que se puede leer (ver `site-i18n`) y el enlace a la versión Markdown. El cuerpo no repite ninguno de ellos.

#### Scenario: Título en la cabecera
- **WHEN** se genera un post con `title`
- **THEN** la página muestra ese título como único `h1`, antes del cuerpo

#### Scenario: Fecha en la cabecera
- **WHEN** se genera un post con `date: 2025-10-13`
- **THEN** bajo el título aparece `<time datetime="2025-10-13">13 10 2025</time>`, sin texto delante

### Requirement: Enlace de descarga en Markdown
Todo post SHALL publicarse también como fichero Markdown en su misma ruta con extensión `.md`, y su cabecera SHALL enlazarlo con el texto «versión markdown» (es), «markdown version» (en) o «versão markdown» (pt). El fichero contiene el título como `#` y el cuerpo tal como está en la fuente, sin front matter.

#### Scenario: Descarga disponible
- **WHEN** se genera el post con `url: /blog/oneshot-vs-dialogo.html`
- **THEN** existe `/blog/oneshot-vs-dialogo.md`, que empieza por `# ¿One-shot prompting? Prefiero conversar con mi IA` y sigue con el cuerpo Markdown del post
- **AND** la cabecera del post enlaza a esa URL

#### Scenario: Sin JavaScript
- **WHEN** el lector abre el enlace con JavaScript desactivado
- **THEN** obtiene el fichero Markdown

#### Scenario: Tipo de contenido
- **WHEN** se sirve un `.md` publicado
- **THEN** se envía como `text/markdown; charset=utf-8`

### Requirement: Bloques de código con botón de copiar
Todo bloque de código de un post SHALL renderizarse como una caja con una cabecera, que muestra el lenguaje del bloque si lo declara y un botón para copiar, y el código desplazable en horizontal, sin marcado especial en el Markdown.

#### Scenario: Bloque cercado en Markdown
- **WHEN** un post contiene un bloque cercado con ```` ```html ````
- **THEN** se genera una caja cuya cabecera muestra «html» y un `button` de copiar, seguida de un `pre` con un `code` que contiene el código

#### Scenario: Bloque cercado sin lenguaje
- **WHEN** un post contiene un bloque cercado con ```` ``` ```` sin lenguaje
- **THEN** la cabecera solo muestra el botón de copiar

#### Scenario: Etiqueta accesible por idioma
- **WHEN** el post está en inglés
- **THEN** el botón dice «copy» y ese es su nombre accesible; en español y portugués, «copiar»

#### Scenario: Sin JavaScript
- **WHEN** se abre un post con código con JavaScript desactivado
- **THEN** la caja muestra el lenguaje y el código, pero no el botón de copiar

#### Scenario: Copiar contenido
- **WHEN** el lector pulsa el botón de copiar
- **THEN** el contenido del bloque se copia al portapapeles y el botón dice durante unos segundos «copied» (en) o «copiado» (es, pt)

### Requirement: Imágenes del cuerpo
Toda imagen del cuerpo SHALL publicarse dentro de un `figure`, con carga diferida, su texto alternativo y la proporción real del fichero, para que el build fije su alto a la baseline sin esperar a que cargue.

#### Scenario: Imagen en Markdown
- **WHEN** un post contiene `![Theodore pensando](/img/x.jpg)` en su propio párrafo
- **THEN** se genera un `figure` con un `img` que tiene `loading="lazy"`, `alt="Theodore pensando"` y la proporción ancho/alto de `/img/x.jpg` declarada en el `figure`

#### Scenario: Imagen dentro de una figura del sitio
- **WHEN** un post contiene un `figure` en HTML con un `img` y un `figcaption`
- **THEN** el `figure` recibe la proporción de su imagen y el pie se muestra debajo, en texto pequeño

#### Scenario: Imagen que no existe
- **WHEN** una imagen del cuerpo apunta a un fichero de `src/` que no existe o cuyo formato no es PNG, JPEG, GIF ni WebP
- **THEN** el build falla e indica el post y la imagen

### Requirement: Tablas y encabezados
Las tablas del cuerpo SHALL publicarse dentro de un contenedor que se desplaza en horizontal cuando la tabla no cabe, con el estilo de líneas finas del sitio, y los encabezados de sección SHALL tener un `id` derivado de su texto, para poder enlazarlos.

#### Scenario: Tabla ancha
- **WHEN** un post contiene una tabla de cinco columnas más ancha que la columna de texto
- **THEN** la tabla se desplaza dentro de su contenedor y la página no se desplaza en horizontal

#### Scenario: Encabezado enlazable
- **WHEN** un post contiene `### Dev Mode MCP Server`
- **THEN** se genera `<h3 id="dev-mode-mcp-server">`

### Requirement: HTML y clases puntuales en Markdown
Un post SHALL poder incluir HTML en línea (p. ej. embeds de CodePen o `figure` con `figcaption`) y añadir clases, un `id` o atributos a un elemento con la sintaxis de atributos (`{.clase}`, `{#id}`, `{width=655}`); todo ello se publica tal cual.

#### Scenario: Embed en línea
- **WHEN** un post contiene un `iframe` de CodePen
- **THEN** la página publicada contiene ese iframe con sus atributos, a todo el ancho de la columna de texto

#### Scenario: Atributos en una imagen
- **WHEN** un post contiene `![Theodore pensando](/img/x.jpg){width=655}`
- **THEN** el `img` publicado tiene `width="655"`, además de lo que le añada el build

#### Scenario: Id explícito en un encabezado
- **WHEN** un post contiene `## Notas {#notas}`
- **THEN** se genera `<h2 id="notas">` y el build no le asigna otro `id`

## REMOVED Requirements

### Requirement: Posts antiguos migrados
**Reason**: exigía conservar la presentación anterior y que la salida fuera idéntica a la previa a la migración, cosas que el rediseño cambia a propósito.
**Migration**: lo que sigue vigente (fuente en Markdown, sin clases de presentación, contenido y fechas) pasa a «Posts antiguos en Markdown».

## ADDED Requirements

### Requirement: Posts antiguos en Markdown
Los 48 posts existentes SHALL tener su fuente en Markdown y conservar su contenido. Solo lo que Markdown no expresa (epígrafes, embeds, scripts de terceros, separadores, notas) queda como HTML en línea, sin clases de presentación. Las fechas inconsistentes se corrigen.

#### Scenario: Fuente en Markdown
- **WHEN** se revisa `src/posts/`
- **THEN** cada post existente es un fichero `<lang>.md` y no queda ningún `<lang>.html` de post

#### Scenario: Sin clases de presentación en la fuente
- **WHEN** se busca en los `.md` de los posts
- **THEN** no aparecen clases que empiecen por `c-post__`, ni `figure-img`, ni el SVG del botón de copiar

#### Scenario: Contenido conservado
- **WHEN** se compara el texto, los enlaces, las imágenes y los embeds de cada post publicado antes y después del rediseño
- **THEN** son los mismos

#### Scenario: Fecha común a las traducciones
- **WHEN** se migra un post con tres traducciones
- **THEN** las tres tienen el mismo `date`
- **AND** el post de impresoras 3D tiene `date: 2024-02-12`, el de la PWA `2023-04-14` y el de bases de datos vectoriales `2025-03-05`
