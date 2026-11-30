# site-design Specification

## Purpose

Definir el sistema visual común a todas las páginas del sitio (fuentes, escala, baseline, rejilla, cabecera, pie y layouts del CV y del índice del blog) para que se publiquen con el diseño del prototipo y sigan siendo legibles en cualquier ancho.

## Requirements

### Requirement: Fuentes del propio sitio
Las páginas SHALL usar Commit Mono y Novela servidas desde el propio sitio, sin pedir fuentes ni hojas de estilo a otros dominios.

#### Scenario: Sin fuentes externas
- **WHEN** se genera cualquier página
- **THEN** no hay referencias a `fonts.googleapis.com` ni a `fonts.gstatic.com`
- **AND** las fuentes de Commit Mono (normal y cursiva) y Novela existen en la salida

#### Scenario: Licencia de Commit Mono
- **WHEN** se genera el sitio
- **THEN** la licencia OFL de Commit Mono se publica junto a sus ficheros

### Requirement: Fuente del cuerpo por tipo de página
El cuerpo de texto SHALL ir en Novela a 21 px en los posts y en los índices del blog, y en Commit Mono a 18 px en el CV. Títulos, código, texto pequeño, cabecera y pie SHALL ir siempre en Commit Mono.

#### Scenario: Post
- **WHEN** se abre un post
- **THEN** los párrafos del cuerpo se muestran en Novela y los títulos y los bloques de código en Commit Mono

#### Scenario: CV
- **WHEN** se abre el CV en cualquier idioma
- **THEN** los párrafos se muestran en Commit Mono

### Requirement: Texto alineado a una baseline de 16 px
En anchos de 900 px o más y con el tamaño de letra por defecto del navegador, la línea base de cada línea de texto del contenido, la cabecera y el pie SHALL caer en un múltiplo de 16 px. El ajuste de cada estilo no se calcula en el navegador; solo los embeds de alto variable (gists) se completan allí hasta la rejilla.

#### Scenario: Comprobación con la rejilla
- **WHEN** se abre un post, un índice o el CV con `#grid` en la URL, después de cargar las fuentes
- **THEN** se superponen la baseline de 16 px y las 12 columnas, y la línea base de títulos, párrafos, listas, citas, metadatos, pies de figura, código, filas del índice, cabecera y pie coincide con una línea de la rejilla (con una tolerancia de 1 px)

#### Scenario: Página más corta que la ventana
- **WHEN** se abre con `#grid` una página cuyo contenido no llena la ventana
- **THEN** el pie queda al final de la ventana y su línea base coincide con una línea de la rejilla

#### Scenario: Comentarios del AT Protocol
- **WHEN** se abre con `#grid` un post con comentarios, después de cargarlos
- **THEN** la cabecera de cada comentario, su texto (en Novela a 18 px), sus botones y lo que sigue al componente, incluido el pie, coinciden con líneas de la rejilla

#### Scenario: Gist de GitHub
- **WHEN** se abre con `#grid` un post con un gist incrustado, después de cargarlo
- **THEN** el texto que sigue al gist coincide con una línea de la rejilla

#### Scenario: Imágenes en la rejilla
- **WHEN** un post contiene una imagen de cualquier proporción
- **THEN** su alto es un múltiplo de 16 px y el texto que la sigue sigue en la baseline

### Requirement: Rejilla de 12 columnas
En anchos de 900 px o más, el contenido SHALL colocarse en una rejilla de 12 columnas de hasta 1440 px de ancho total, con el texto en las columnas 6–11 y las columnas 1–5 reservadas al cielo (ver `site-sky`).

#### Scenario: Columna de texto
- **WHEN** se abre cualquier página en una ventana de 1440 px
- **THEN** el título y el cuerpo empiezan en la columna 6 y terminan en la 11

### Requirement: Cabecera común
Toda página SHALL tener una cabecera con el logo «XZ» (enlace al CV del idioma de la página), la navegación «CV · Blog» del idioma de la página y el selector de idioma (ver `site-i18n`). El enlace de la sección actual SHALL llevar `aria-current="page"`. La cabecera no incluye ningún botón de LinkedIn.

#### Scenario: Cabecera de un post en inglés
- **WHEN** se abre un post en inglés
- **THEN** el logo enlaza a `/en/cv.html`, «CV» a `/en/cv.html` y «Blog» a `/en/blog.html`

#### Scenario: Sección actual
- **WHEN** se abre `pt/blogue.html`
- **THEN** el enlace «Blogue» de la cabecera tiene `aria-current="page"`

### Requirement: Cabecera que se oculta al bajar
La cabecera SHALL estar fija arriba: transparente al principio de la página, oculta mientras se baja y visible con fondo sólido al subir. SHALL mostrarse siempre que uno de sus enlaces recibe el foco. Sin JavaScript, SHALL tener fondo sólido y quedarse visible.

#### Scenario: Bajar y subir
- **WHEN** el lector baja por un post y después sube un poco
- **THEN** la cabecera desaparece al bajar y reaparece con el color de fondo de la página al subir

#### Scenario: Cabecera sin JavaScript
- **WHEN** el lector baja por un post con JavaScript desactivado
- **THEN** la cabecera sigue arriba con fondo sólido y el texto no se ve a través de ella

#### Scenario: Navegación con teclado
- **WHEN** el foco llega a un enlace de la cabecera mientras está oculta
- **THEN** la cabecera se muestra

### Requirement: Pie común
Toda página SHALL terminar con un pie que muestra «© <año del build> Xúlio Zé» y enlaces a LinkedIn y GitHub, sin depender de JavaScript para el año.

#### Scenario: Pie generado
- **WHEN** se genera el sitio en 2026
- **THEN** el HTML de cada página contiene «© 2026 Xúlio Zé» y enlaces a `https://www.linkedin.com/in/xulioze/` y `https://github.com/arinspunk`

### Requirement: CV con el layout del post
El CV de cada idioma SHALL publicarse con el mismo layout de texto que un post (título, párrafos, listas y encabezados en la columna de texto), con su texto actual escrito en Markdown.

#### Scenario: CV en Markdown
- **WHEN** se revisa `src/cv/`
- **THEN** hay un `es.md`, un `en.md` y un `pt.md`, y ningún `.html`

#### Scenario: Contenido conservado
- **WHEN** se abre el CV en cualquier idioma
- **THEN** contiene los mismos textos y enlaces que antes del rediseño, con todas las etapas de su historial, y los enlaces externos se abren en una pestaña nueva
- **AND** el año final de las etapas que siguen abiertas es el del build, escrito en el HTML

### Requirement: Índice del blog en filas
El índice del blog SHALL mostrar el título del índice, su texto de presentación y una fila por post con el título enlazado a la izquierda y la fecha a la derecha, en formato `DD MM AAAA`.

#### Scenario: Fila de un post
- **WHEN** se abre `blog.html` y existe un post publicado el 2025-10-13
- **THEN** su fila muestra el título enlazado y `<time datetime="2025-10-13">13 10 2025</time>`

### Requirement: Reserva por debajo de 900 px
Por debajo de 900 px de ancho, las páginas SHALL usar una rejilla de 4 columnas con el texto a todo el ancho, sin cielo, y SHALL seguir siendo legibles sin desplazamiento horizontal de la página.

#### Scenario: Ventana estrecha
- **WHEN** se abre un post en una ventana de 400 px
- **THEN** el texto ocupa todo el ancho menos los márgenes, el cielo no se muestra y la página no se desplaza en horizontal (solo los bloques de código y las tablas, dentro de su caja)

### Requirement: Contenido sin JavaScript
El contenido, la navegación y los enlaces de idioma SHALL funcionar con JavaScript desactivado.

#### Scenario: Sin JavaScript
- **WHEN** se abre un post con JavaScript desactivado
- **THEN** se leen el título, la fecha, el cuerpo y el pie, y los enlaces de la cabecera funcionan
