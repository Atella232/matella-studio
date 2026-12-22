# Mejoras de la web (plan de diciembre de 2026)

Lo que rodea a las unidades: portada, menú, páginas comunes. Plan por bloques, en el orden recomendado:

1. **Arreglos visibles** (hecho y publicado el 2026-12-22)
2. **Encontrar y retomar** (hecho y publicado el 2026-12-22): buscador, «Sigue donde lo dejaste», progreso en cada tarjeta, enlace a la unidad siguiente.
3. **Vídeos en las lecciones** (hecho y publicado el 2026-12-22): los 15 en euskera de YouTube (Zenbaki osoak, Zatigarritasuna y Zatikiak de 2.º), cargados solo al pulsarlos.
5. **Herramientas para clase** (hecho y publicado el 2026-12-22): enlaces con idioma, imprimir ejercicios, pasar el progreso a otro dispositivo con un código.
4. **Aparecer en Google** (hecho y publicado el 2026-12-22): una dirección propia por tema e idioma sin romper los enlaces `#/...`.
6. **Limpieza interna** (hecho y publicado el 2026-12-22): textos de `src/i18n/locales` que ya no se usan (~80 %), lint, comprobaciones automáticas en GitHub.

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

## Bloque 2 (publicado el 2026-12-22: `main` d978d3ae, bundle `index-Dbt7zr86.js`)

- **Índice de unidades:** `npm run index` (`scripts/unit-index.mjs`, ~3 s) empaqueta las 108 páginas con esbuild, lee cada `unit` y escribe `src/data/unitIndex.json` (clave de guardado, lecciones y metas) y `src/data/lessons/<idioma>.json` (títulos y palabras clave). Se cargan solo cuando hacen falta: 15 KB el índice y unos 30 KB cada idioma. `tests/find-and-resume.test.ts` falla si no está al día.
- **Progreso:** la cuenta está en un solo sitio, `unit-v2/progress.ts`; la usan el círculo de la unidad y las tarjetas (`unit-v2/overview.ts`). 0 % solo si no hay nada hecho y 100 % solo si está todo. Una unidad solo abierta deja listas vacías en el navegador: eso no es haber empezado.
- **Sigue donde lo dejaste:** `ContinueLearning` en la portada, dos unidades como mucho. El último sitio de cada unidad se guarda en `matella-recent` (`unit-v2/recent.ts`); la página de entrada de la unidad no cuenta. Quien ya tenía progreso de antes ve su primera lección sin hacer. «Reiniciar el progreso» borra también ese sitio. El aviso de privacidad lo dice.
- **Buscador:** `TopicSearch` en la portada y en `/matematika`. Temas en los cuatro idiomas y lecciones en el que se usa; si no encuentra nada, mira los otros idiomas y luego perdona una letra. La lógica está en `search.ts`, sin React.
- **Unidad siguiente:** `unit-v2/NextUnit.tsx`, al final del resumen; no se imprime. El orden es el de `src/data/courses.ts`.
- **Desplazamiento:** `Layout/usePageScroll.ts`. Una página nueva empieza arriba y Atrás vuelve al punto exacto; dentro de una unidad no interviene.
- **Menú a 375 px:** los tres botones de la portada caben en los cuatro idiomas (también a 360). En la página de temas con nombre de curso largo la fila sigue deslizándose.

## Bloque 3 (publicado el 2026-12-22: `main` 70fb0854, bundle `index-DcjBqKaF.js`)

- **Dónde sale:** `unit-v2/LessonVideo.tsx`, debajo del objetivo, en la primera lección de cada etapa y solo en el idioma que habla el vídeo. No se imprime.
- **Privacidad:** hasta que se pulsa solo se ve nuestra portada (`public/bideoak`, 10 KB cada una). Al pulsar se abre `youtube-nocookie.com`. El aviso de privacidad lo dice en los cuatro idiomas.
- **Añadir un vídeo:** una línea en `unit-v2/videos.ts` (unidad → etapa → idioma) y su portada de 288 × 512 en webp, hecha desde `promo/instagram/cuenta-<idioma>/portadas-reels` con Pillow (el `ffmpeg` de Pinokio no escribe webp). `tests/lesson-videos.test.ts` comprueba etapa, portada y longitud; si es otra unidad, hay que decirle dónde están sus etapas.
- **Título de Zatikiak 5:** en YouTube se llamaba «Zenbat da 120ren 3/8?», pero el vídeo pregunta por 80 y el %35. Corregido el 2026-12-22: «Zenbat da 80ren %35? · Zatikiak 5/5 · 2. DBH». En la web lleva el título de su portada.
- **Buscador:** un tema cuyo nombre entero encaja va antes que otro que solo tiene la palabra dentro («zatiki» → Zatikiak).

## Bloque 5 (publicado el 2026-12-22: `main` 70fb0854, bundle `index-DcjBqKaF.js`)

- **Enlace con idioma:** `?lang=eu|es|en|ar` antes de la almohadilla (`https://matella.net/?lang=ar#/matematika/...`). `src/i18n/language.ts` lo lee, `src/i18n/index.ts` lo guarda como si se hubiera elegido a mano y lo quita de la dirección antes de que arranque el router. Sin él, la primera visita sigue en euskera. Es el enlace que conviene poner en cada cuenta de Instagram.
- **Copiar el enlace de la página:** `components/common/ShareLink`, al final de cada sección de las unidades y en el pie. No sale en Natura ni en `/progreso`.
- **Imprimir ejercicios:** `unit-v2/PrintExercises.tsx`. Imprime lo que se ve (tema y dificultad elegidos), con hueco para trabajar según la dificultad; las soluciones son una casilla aparte y van en otra hoja. La hoja cuelga de `body` y la página se pliega con altura 0: con `display: none` se perderían piezas que los dibujos comparten.
- **Llevar el progreso:** página `/progreso` y `unit-v2/progressCode.ts`. El código (`M1~control~unidad~…`) lleva lecciones, ejercicios, retos, laboratorio y juegos hechos; nunca nombres, respuestas ni récords. Solo suma: no borra nada del otro dispositivo, y un enlace enseña lo que trae antes de añadirlo. **Las unidades y lecciones van con un nombre corto calculado de su clave y su id: no cambies esos ids** (un código antiguo dejaría de encontrarlos). Un test vigila que no se repitan.
- **QR:** `src/utils/qrCode.ts`, propio (sin paquetes), hasta 858 letras: unas cinco unidades terminadas (más grande, la cámara de un móvil no distinguiría los cuadritos). Con más, la página da solo el enlace y el código. Comprobado con el lector del Mac; no con un móvil de verdad.
- **Tests:** `tests/class-tools.test.ts`.

## Bloque 4 (publicado el 2026-12-22: `main` 70fb0854, bundle `index-DcjBqKaF.js`)

- **Qué hay:** 472 páginas de solo lectura, una por tema, curso e idioma (`https://matella.net/es/matematika/dbh2/zatikiak/`), más `sitemap.xml`, `robots.txt` y `404.html`. Las escribe `scripts/static-pages.mjs` en `dist/` al final de `npm run build` (~4 s, 15 MB); no se guardan en git.
- **Los enlaces de siempre no cambian:** la web sigue detrás de la almohadilla. Google no ve lo que va detrás de `#`, y por eso existen estas páginas. Cada una abre la unidad en su idioma con `/?lang=es#/...`; no redirigen a nadie.
- **Qué cuentan:** lo mismo que el resumen de la unidad (objetivo, definiciones, idea clave y error típico). Las explicaciones se quedan fuera porque muchas dicen «en el dibujo». Sin JavaScript y con las fórmulas en MathML: unos 30 KB por página.
- **Carga de unidades para scripts:** `scripts/load-units.mjs`, compartido con `npm run index`.
- **Fórmulas:** `MathText/mathHtml.ts` tiene ahora la parte sin React. De paso se corrigió `\parallel`, que salía en rojo («\paral ≤ l») en cinco unidades: la recuperación de «le» y «ge» sueltos se comía la palabra.
- **Accesibilidad:** la página dice ahora que ejercicios y resumen se imprimen, y que los vídeos están solo en euskera y sin descripción. Las páginas de lectura tienen también «Saltar al contenido».
- **Google Search Console:** propiedad `https://matella.net/` creada y verificada el 2026-12-22 con la cuenta de Google del canal de YouTube; `sitemap.xml` enviado ese día. Se verifica con `public/google7b17a728cd748e79.html`, que **no se puede borrar**: sin él se pierde la verificación.
- **Tests:** `tests/static-pages.test.ts` (títulos y descripciones únicos, los cuatro idiomas enlazados, ningún enlace roto, ninguna fórmula en rojo). `vite preview` enseña la portada cuando falta un archivo: para probarlas hace falta un servidor que dé 404.
- **Lo que tiene que hacer el dueño:** dar de alta matella.net en Google Search Console y enviar `https://matella.net/sitemap.xml`. Google tarda días o semanas.

## Bloque 6 (publicado el 2026-12-22: `main` 70fb0854, bundle `index-DcjBqKaF.js`)

- **Textos comunes:** `src/i18n/locales` pasa de 346 a 28 KB; se descargaban enteros en la primera visita. `tests/locales.test.ts` falla si sobra o falta alguno. Los textos de una página concreta van en su propio archivo, no aquí.
- **Código antiguo:** fuera 32 archivos anteriores a las unidades de ahora (`HomePage`, `TheoryPage`, `LabPage`, `MissionPage`, diez laboratorios y `GamesHub`) y su test (`missions-and-decimals`). Ninguna dirección llegaba a ellos; las direcciones antiguas (`/laboratorio`, `/retos`…) siguen llevando a la unidad. Se recuperan con git.
- **Comprobaciones en GitHub:** `.github/workflows/comprobaciones.yml` pasa tests, lint y build en cada cambio de `main` y en cada pull request. No publica nada. Primera vez en verde el 2026-12-22 (70fb0854), en unos seis minutos. Se ve con `gh run list`.
- **Copias de trabajo antiguas** (`git worktree list`, 27): no se ha borrado ninguna. 22 están limpias y ya en `main`. Las otras: `teoria-dbh1-ec106f` guarda sin confirmar `revision-teoria-dbh1.html`; `teoria-dbh4ak-d45b04` y `teoria-dbh4ap-1975c1`, un archivo de configuración cada una; `funtzioak-batx1g-6b58a8` tiene un commit que no está en `main` (e8a08497, juego «¿indeterminada o no?» solo con su primer nivel). `tanda` es solo un nombre: su carpeta ya no existe y su rama (`feat/batx1g-tanda2`) está en `main`; se quita con `git worktree prune`.

## Trucos

- En árabe, un porcentaje detrás de una palabra se ve al revés (%35): `formatPercent` lo aísla.
- Con el panel del navegador oculto casi no llegan los avisos de desplazamiento: para probarlo hay que mirar la posición, no esperar al evento.

- Para revisar las hojas impresas: Chrome sin ventana, `Page.printToPDF` y el PDF pasado a imagen. Se midieron las 532 hojas en castellano y ninguna fórmula se sale de su columna.
- `npm run lint` ya no entra en `.claude` ni en `promo`: antes tardaba más de 7 minutos por las copias de trabajo antiguas.
- No lances a la vez el build, los tests y varias partes del lint: el build pasó de 17 s a 2 min 22 s.
- En las capturas de Chrome sin ventana, una ventana de menos de 500 px de ancho sale mal: dibuja en grande y reduce con `sips`.

## Pendiente del dueño

- Poner en `@matellastudio` el enlace `https://matella.net/?lang=eu`: Instagram solo deja cambiar los enlaces del perfil en la app del móvil. El 2026-12-22 no aparecían `@matella_es`, `@matella_en` ni `@matella_ar`; cuando existan, sus enlaces son `?lang=es`, `en` y `ar`.
- Decidir si quiere una dirección de contacto en la página de accesibilidad.
- Decidir qué hacer con las copias de trabajo antiguas (lista en el bloque 6).
- Sin probar: imprimir en Safari y en iPhone, y leer el QR con un móvil de verdad.
