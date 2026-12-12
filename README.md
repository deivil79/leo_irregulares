# Irregular Quest · Leo (1.º de ESO)

Aplicación de estudio **sin servidor y sin dependencias externas** para practicar los 128 verbos de la lista PDF «IRREGULAR VERBS - COMPLETE LIST» (9 páginas).

**Web:** https://deivil79.github.io/leo_irregulares/

## Funciones
- 128 entradas agrupadas en los **17 bloques** de la hoja de clase: 1–5, 6A–6B, 7A–7B, 8–10, 11A–11B y 12–14.
- Tarjetas giratorias y lectura de voz en inglés cuando el navegador ofrece la función.
- Práctica escrita de pasado y participio, con corrección inmediata y repetición de errores.
- Exámenes tipo test de 10 o 20 preguntas con temporizador y revisión de respuestas.
- Seguimiento por verbo, bloques dominados, errores pendientes y días de práctica.
- Buscador, favoritos, filtro por bloque, impresión de la tabla y modo claro/oscuro.
- El progreso se almacena en el **almacenamiento local del navegador** de ese dispositivo. No se envían datos a ningún servidor ni se sincronizan entre móviles.
- Service worker para que pueda funcionar sin conexión tras la primera carga. En algunos navegadores se puede añadir a la pantalla de inicio.

## Despliegue en GitHub Pages
1. Abrir **Settings → Pages** en este repositorio.
2. En **Build and deployment**, seleccionar **Deploy from a branch**.
3. Elegir **main**, carpeta **/(root)** y pulsar **Save**.
4. Abrir https://deivil79.github.io/leo_irregulares/.

No se necesita Node.js, compilación, GitHub Actions ni configurar rutas absolutas.

## Nota sobre el material de clase
Las formas y significados siguen la hoja original, salvo pequeñas erratas detectadas en la extracción del PDF y corregidas contrastando la página visual (fit; mean/significar; fly/flew/flown; shoot/filmar).

- **Can** y **may** se mantienen como aparecen en la hoja, pero son verbos modales y no tienen un participio propio equivalente a los verbos comunes. Por eso la práctica escrita solo pregunta su columna de pasado.
- La hoja indica **bear · bore · born = soportar/aguantar**; en el uso corriente de «soportar» corresponde generalmente **borne**, mientras que **born** se usa en «be born» («nacer»). Conservamos la forma de la hoja para no contradecirla silenciosamente; conviene contrastarlo con el profesor.
- En **be**, la columna de pasado incluye tanto **was** como **were**, y se acepta cualquiera de las dos (o ambas).
- Con formas dobles como **burnt/burned** se acepta cualquiera de las dos.
- **Read** se escribe igual en las tres columnas, pero el pasado y el participio se pronuncian /red/.

## Archivos
- `index.html`: estructura de la web
- `style.css`: diseño adaptable, claro y oscuro
- `data.js`: transcripción de los 128 verbos
- `app.js`: actividades, progreso, examen y accesibilidad
- `sw.js`, `manifest.webmanifest`, `icon.svg`: funcionamiento offline e icono

La aplicación es una ayuda complementaria de estudio, no un sustituto de la lista oficial del centro.
