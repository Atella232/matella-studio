# Mejoras de la web (plan de diciembre de 2026)

Lo que rodea a las unidades: portada, menú, páginas comunes. Plan por bloques, en el orden recomendado:

1. **Arreglos visibles** (hecho y publicado el 2026-12-22)
2. **Encontrar y retomar:** buscador de temas, «Sigue donde lo dejaste» en la portada, progreso en cada tarjeta (ahora todas dicen «Disponible»), enlace a la unidad siguiente al acabar el resumen.
3. **Vídeos en las lecciones:** empezar por los 15 en euskera de YouTube (Zenbaki osoak, Zatigarritasuna y Zatikiak de 2.º), cargados solo al pulsarlos.
5. **Herramientas para clase:** enlaces con idioma, imprimir ejercicios, pasar el progreso a otro dispositivo con un código.
4. **Aparecer en Google:** una dirección propia por tema e idioma sin romper los enlaces `#/...`.
6. **Limpieza interna** (entre medias): textos de `src/i18n/locales` que ya no se usan (~80 %), lint, comprobaciones automáticas en GitHub.

## Bloque 1 (publicado el 2026-12-22: `main` 876061af, bundle `index-DiOq10cA.js`)

- **Icono:** `public/favicon.svg` (logo con anillo de papel, para pestañas oscuras), `favicon-96.png`, `apple-touch-icon.png`. Fuera `vite.svg`.
- **Al compartir:** `public/og.png` (1200 × 630) sale de `docs/imagen-compartir/og.html`; el comando para regenerarla está dentro. Textos en `index.html`, en euskera y castellano.
- **Título de la pestaña:** `Layout/pageTitle.ts`, en los cuatro idiomas. Las unidades siguen poniendo el suyo.
- **Letras:** ya no se piden a Google. `src/styles/fonts.css` apunta a los paquetes `@fontsource`; Biosfera usa `public/natura/bioaniztasuna/fonts/`. Licencias en `public/licencias/letras.txt`. Los nombres de las familias no cambian.
- **«عربي» en los botones de idioma** usa la letra del dispositivo: con Noto Sans Arabic, esa palabra sola hacía descargar 166 KB a todo el mundo.
- **Natura:** `availableNaturaCourses` da solo los cursos con contenido, y `/natura` abre 1.º directamente mientras haya uno solo. Para enseñar otro tema basta con `active: true` en `naturaCourses.ts`. Su diseño oscuro no se toca (decisión del dueño).
- **Accesibilidad:** textos nuevos en los cuatro idiomas, solo con lo que existe. Si cambia algo de lo que dice (contraste, teclado, impresión), hay que actualizarla. No da contacto: la dirección la elige el dueño.
- **Lectores de pantalla:** botón «Saltar al contenido» (`SkipLink.css`), un solo `<main>` por página, apartados de la lección como encabezados de nivel 2 (`role="heading"`, sin cambio visual), Esc cierra los menús.
- **Tests:** `tests/site-shell.test.ts`.

## Trucos

- `npm run lint` tarda más de 7 minutos en el Mac porque entra en `.claude/worktrees`. Con `npx eslint src/... tests` por partes tarda minuto y medio.
- No lances a la vez el build, los tests y varias partes del lint: el build pasó de 17 s a 2 min 22 s.
- En las capturas de Chrome sin ventana, una ventana de menos de 500 px de ancho sale mal: dibuja en grande y reduce con `sips`.

## En curso

- Bloque 1 cerrado. El siguiente es el 2 (encontrar y retomar), cuando lo pida el dueño.
- Para el bloque 2: en euskera, a 375 px, la flecha del menú «Natura» queda cortada a la derecha.
- Pendiente del dueño: si quiere una dirección de contacto en la página de accesibilidad.
