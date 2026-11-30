# site-sky Specification

## Purpose

Mostrar en las columnas 1–5 de cada página el cielo de Vitoria-Gasteiz en el momento de la visita: el sol y la luna a su altura real, el color de la página según la altura del sol y un panel con la hora, el lugar y los detalles.

## Requirements

### Requirement: Sol y luna a su altura real
En anchos de 900 px o más, cada página SHALL mostrar el sol y la luna en el centro de las columnas 1–5, fijos en pantalla, a una altura proporcional a su altura real sobre el horizonte en Vitoria-Gasteiz (42,85° N, 2,67° O). El borde inferior de la ventana es el horizonte; lo que está por debajo no se ve.

#### Scenario: Mediodía de verano
- **WHEN** se abre una página con `?t=2026-06-21T14:00`
- **THEN** el sol está cerca de la parte alta del área y la luna en su altura correspondiente o fuera de la vista

#### Scenario: Astro bajo el horizonte
- **WHEN** el sol está por debajo del horizonte
- **THEN** el sol no se ve

#### Scenario: Se actualiza solo
- **WHEN** la página sigue abierta varios minutos
- **THEN** las posiciones, los colores y la hora se actualizan al menos cada minuto sin recargar

### Requirement: Fase de la luna
La luna SHALL dibujarse con su fracción iluminada y la inclinación de su lado iluminado en ese momento, y SHALL ocultarse mientras toca al sol.

#### Scenario: Luna llena
- **WHEN** la fracción iluminada es cercana al 100 %
- **THEN** la luna se ve como un disco completo

#### Scenario: Luna junto al sol
- **WHEN** los discos del sol y la luna se superponen
- **THEN** la luna no se ve hasta que se separan

### Requirement: Color de la página según el sol
El color de fondo de la página SHALL depender de la altura del sol (noche, crepúsculos, salida o puesta, hora dorada y día), y el color del texto SHALL ser el claro o el oscuro, el que más contraste dé con ese fondo.

#### Scenario: Noche
- **WHEN** el sol está a más de 18° bajo el horizonte
- **THEN** el fondo es azul noche (`#000118`) y el texto blanco

#### Scenario: Día
- **WHEN** el sol está a más de 25° sobre el horizonte
- **THEN** el fondo es blanco y el texto azul noche

#### Scenario: Contraste suficiente
- **WHEN** se abre una página a cualquier hora
- **THEN** el contraste entre el texto del cuerpo y el fondo es de al menos 4,5:1

### Requirement: Panel de hora y lugar
El cielo SHALL mostrar abajo a la izquierda la hora local de Vitoria-Gasteiz y el nombre del lugar, y un botón «[+]» que despliega la salida y la puesta del sol de ese día, la próxima salida y la próxima puesta de la luna (algunos días la luna no sale o no se pone), la altura de ambos y la fase lunar. El panel SHALL ocultarse mientras el pie está en pantalla.

#### Scenario: Desplegar detalles
- **WHEN** el lector pulsa «[+]»
- **THEN** aparecen los detalles, el botón pasa a «[−]» y su `aria-expanded` vale `true`

#### Scenario: Día sin salida de la luna
- **WHEN** se despliegan los detalles con `?t=2026-11-30T16:00`, un día en que la luna no sale
- **THEN** la luna muestra su próxima salida (`↑ 00:14`, del día siguiente) y su próxima puesta, nunca `--:--`

#### Scenario: Pie a la vista
- **WHEN** el pie de la página entra en pantalla
- **THEN** el panel se oculta, y vuelve a mostrarse al dejar de verse el pie

### Requirement: Textos del cielo en el idioma de la página
Los textos del panel (sol, luna, fases) SHALL estar en el idioma de la página.

#### Scenario: Página en inglés
- **WHEN** se despliegan los detalles en una página con `lang="en"`
- **THEN** las fases y las etiquetas están en inglés (p. ej. «full moon», «sun», «moon»)

### Requirement: Hora simulada por URL
Una página abierta con `?t=AAAA-MM-DDTHH:MM` SHALL mostrar el cielo de ese momento en la hora local de Vitoria-Gasteiz y seguir avanzando desde ahí. No hay atajos de teclado que cambien la hora.

#### Scenario: Puesta de sol
- **WHEN** se abre una página con `?t=2026-06-21T21:45`
- **THEN** la hora del panel es `21:45` y los colores son los de la puesta

#### Scenario: Teclas de flecha
- **WHEN** el lector pulsa ← o → en una página
- **THEN** la hora del cielo no cambia

### Requirement: Movimiento reducido
Con `prefers-reduced-motion: reduce`, el sol, la luna, los colores de la página y la cabecera SHALL cambiar sin transiciones animadas; el cielo sigue visible y actualizándose.

#### Scenario: Movimiento reducido activado
- **WHEN** el sistema pide movimiento reducido y el cielo se actualiza
- **THEN** los astros y los colores pasan a su nuevo estado sin animación

### Requirement: Sin cielo en pantallas estrechas ni sin JavaScript
Por debajo de 900 px de ancho el cielo no SHALL mostrarse. Sin JavaScript, la página SHALL mostrarse con los colores de noche y sin astros.

#### Scenario: Sin JavaScript
- **WHEN** se abre una página con JavaScript desactivado
- **THEN** el fondo es azul noche, el texto blanco y no se ven el sol, la luna ni el panel
