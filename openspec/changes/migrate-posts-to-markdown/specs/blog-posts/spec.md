## MODIFIED Requirements

### Requirement: HTML y clases puntuales en Markdown
Un post SHALL poder incluir HTML en línea (p. ej. embeds de CodePen o `figure` con `figcaption`) y añadir clases, un `id` o atributos a un elemento con la sintaxis de atributos (`{.clase}`, `{#id}`, `{width=655}`); todo ello se publica tal cual.

#### Scenario: Embed en línea
- **WHEN** un post contiene un `iframe` con clase `c-post__body-iframe`
- **THEN** la página publicada contiene ese iframe sin alterar

#### Scenario: Atributos en una imagen
- **WHEN** un post contiene `![Theodore pensando](/img/x.jpg){width=655}`
- **THEN** el `img` publicado tiene `width="655"`, además de lo que le añada el build

#### Scenario: Id explícito en un encabezado
- **WHEN** un post contiene `## Notas {#notas}`
- **THEN** se genera `<h2 id="notas">` y el build no le asigna otro `id`

### Requirement: Posts antiguos migrados
Los 48 posts existentes SHALL tener su fuente en Markdown y conservar su contenido y presentación. Solo lo que Markdown no expresa (epígrafes, embeds, scripts de terceros, separadores, notas) queda como HTML en línea, sin las clases que añade el build. Los elementos estándar cuyo marcado estaba incompleto (bloques de código sin botón, encabezados sin `id`, enlaces externos sin `target`, tablas sin clase) lo completan, y las fechas inconsistentes se corrigen.

#### Scenario: Post antiguo
- **WHEN** se genera un post migrado
- **THEN** su cuerpo es equivalente al publicado antes de la migración a Lume (etiqueta `pre-lume`), salvo las diferencias esperadas

#### Scenario: Fuente en Markdown
- **WHEN** se revisa `src/posts/`
- **THEN** cada post existente es un fichero `<lang>.md` y no queda ningún `<lang>.html` de post

#### Scenario: Sin marcado de componentes en la fuente
- **WHEN** se busca en los `.md` de los posts
- **THEN** no aparecen `c-post__prompt`, `c-post__prompt-code`, `c-post__copy-btn` ni `c-post__body-img` en imágenes Markdown, ni el SVG del botón de copiar

#### Scenario: Misma salida que antes de pasar a Markdown
- **WHEN** se compara el sitio generado tras la migración con el generado justo antes, a partir de los `.html`
- **THEN** no hay diferencias en ninguna página, salvo las declaradas una a una en el diseño del cambio

#### Scenario: Fecha común a las traducciones
- **WHEN** se migra un post con tres traducciones
- **THEN** las tres tienen el mismo `date`
- **AND** el post de impresoras 3D tiene `date: 2024-02-12`, el de la PWA `2023-04-14` y el de bases de datos vectoriales `2025-03-05`
