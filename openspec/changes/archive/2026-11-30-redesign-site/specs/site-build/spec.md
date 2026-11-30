# Spec Delta

## MODIFIED Requirements

### Requirement: Recursos estáticos publicados
Los recursos estáticos públicos SHALL copiarse a la salida en sus rutas actuales: `img/`, `fonts/`, `js/`, `favicon.ico`, `humans.txt` y `robots.txt`.

#### Scenario: Recurso estático disponible
- **WHEN** se genera el sitio
- **THEN** `img/icons/site.webmanifest`, `fonts/commit-mono-latin-400-normal.woff2`, `fonts/novela-regular-webfont.woff2` y `js/cielo.js` existen en la salida con contenido idéntico al del repositorio

#### Scenario: Recursos del diseño anterior retirados
- **WHEN** se genera el sitio
- **THEN** la salida no contiene las fuentes Sawton, `js/application.js`, `js/application.min.js` ni `js/markdown-converter.js`

#### Scenario: Ficheros internos no publicados
- **WHEN** se genera el sitio
- **THEN** la salida no contiene `openspec/`, `scss/`, `drafts/`, `.cursor/`, `.claude/`, `README.md`, `tokens.json` ni ficheros `.psd`

#### Scenario: Recursos del web component
- **WHEN** se genera el sitio
- **THEN** existen `vendor/atproto-comments.js` (empaquetado desde `jsr:@arinspunk/atproto-comments` en la versión fijada) y `vendor/atproto-comments.css` (idéntico a `src/atproto-comments.css` de esa versión en JSR)
- **AND** la salida no contiene `vendor/atproto-comments.ts`

## REMOVED Requirements

### Requirement: Equivalencia con el sitio anterior
**Reason**: el rediseño cambia a propósito el HTML de todas las páginas, así que la comparación con el sitio anterior a Lume deja de tener sentido. El contenido de los posts sigue protegido por «Posts antiguos en Markdown» en `blog-posts`.
**Migration**: se retiran `deno task compare` y `scripts/compare.ts`. La conservación de las URLs sigue cubierta por «Conservación de URLs públicas».
