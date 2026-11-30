# Spec Delta

## MODIFIED Requirements

### Requirement: Selector de idioma generado
El header de cada página SHALL mostrar enlaces a las traducciones disponibles en los otros idiomas, generados a partir de la relación por `id`, con el código del idioma en minúscula («es», «en», «pt») separados por « · », y cada enlace SHALL declarar el idioma de destino en `hreflang`.

#### Scenario: Selector en un post
- **WHEN** se abre la versión en español de un post traducido a inglés y portugués
- **THEN** el header muestra «en · pt», con enlaces a las URLs de esas traducciones y `hreflang="en"` y `hreflang="pt"`

#### Scenario: Selector en el CV
- **WHEN** se abre `en/cv.html`
- **THEN** el header enlaza a la portada (es) y a `pt/cv.html`

#### Scenario: Selector en un índice del blog
- **WHEN** se abre `en/blog.html`
- **THEN** el header enlaza a `blog.html` (es) y a `pt/blogue.html`

### Requirement: Avisos de otras versiones del post
La cabecera de cada post SHALL mostrar una línea con el nombre de cada traducción disponible, escrito en su propio idioma («español», «english», «português»), separados por « · » y enlazados a esa traducción.

#### Scenario: Avisos generados
- **WHEN** se abre un post en español con traducciones en inglés y portugués
- **THEN** bajo la fecha aparece «english · português», con cada nombre enlazado a su traducción y con su `lang` y `hreflang`

### Requirement: Traducción ausente
Si a una página le falta la traducción a algún idioma, SHALL omitirse el enlace de ese idioma en el selector y en la línea de idiomas del post, sin enlaces rotos.

#### Scenario: Post solo en español
- **WHEN** un post solo existe con `lang: es`
- **THEN** el build no falla, su página no tiene selector ni línea de idiomas y no se genera ningún enlace a páginas inexistentes
