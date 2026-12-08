# Limiteak eta jarraitutasuna · 1.º Bachillerato Ciencias Sociales

Tercer tema del bloque Funciones de 1.º Sociales: curso `batx1-gizarte`, tema `limites-continuidad`.

- **Carpeta:** `src/pages/batx1-gizarte-limiteak`
- **`storagePrefix`:** `matella-limiteak-batx1g`
- **Rama:** `feat/limiteak-batx1g`, cortada de `feat/esponentzialak-batx1g` (9ec4407)
- **Bloque de ids:** 135000–135999 (diagnóstico 135001–135008, laboratorio propio 1351xx–1353xx, juegos 135401–135899)
- **Puerto de pruebas:** 5192

## Fuentes

- Anaya, Matemáticas Aplicadas a las CCSS I, edición nueva (`Suma_Piezas`), U6 «Límites»: comportamiento en el infinito (x → +∞ y x → −∞: polinomios, cocientes por grados, exponenciales, raíces), comportamiento en un punto (límites laterales, infinitos, 0/0 simplificando), continuidad (tipos de discontinuidad, funciones a trozos con parámetros) y ramas infinitas y asíntotas (vertical, horizontal, oblicua, ramas parabólicas, posición). Problemas: un interés que tiende a un valor, una piscifactoría que se estabiliza, la arena de una playa a trozos. No trae Bolzano ni el número e.
- Del libro solo se saca el alcance; textos y ejercicios son propios.

## Diseño elegido (2026-11-17: «Las recomendadas»)

- V1 lecciones propias (15), A1 sin Bolzano ni el número e.
- Etapas: El infinito · Más límites en el infinito · En un punto · Continuidad · Asíntotas.
- L1 «A largo plazo», L2 «La tarifa que no salta» (propias); M: lupa, agujero 0/0 y carrera de grados de Ciencias.
- J1 «¿Y a la larga?», J2 «Empalma los trozos», J3 detective (propios); J4 carrera, memoria e indeterminaciones, asíntotas y discontinuidades de Ciencias.

## Fases 1–2: lecciones y contenido

- Etapas: `infinity`, `more-infinity`, `point`, `continuity`, `asymptotes`.
- Lecciones: long-run, poly-exp, degrees · minus-infinity, roots-infinity, long-models · one-sided, infinite, zero-zero · continuous, discontinuities, parameter · vertical-horizontal, oblique, branches.
- Figuras propias hechas con `PlotFigure` de Ciencias (`batx1-zientziak-limiteak/figures`); `discontinuities` usa `ContinuityFigure` de 4.º aplicadas.
- Diagnóstico 135001–135008; práctica 1–20; retos 101–115; banco 1–50. Los límites que valen ±∞ van como pregunta abierta.
- Test: `tests/limiteak-batx1g-content.test.ts`.
- Trucos: el «Compruébalo» con una sola fórmula en el enunciado y otra en la respuesta lo evalúa `lesson-checks` (una asíntota y = 4 frente a f(x) falla): añade una segunda fórmula al enunciado. Las figuras con `figureAfterSteps` solo aparecen tras pulsar los pasos: el barrido a 375 px pulsa `.lesson-steps-next-actions button`.

## Fase 3: laboratorio

- 5 herramientas. Propias: `long-run` «A largo plazo» (f(t) = (At + B)/(t + C): empieza en B/C y tiende a A; predicción: el largo plazo frente al comienzo; ▶ y tabla f(1)…f(1000); retos 135101–135105) y `tariff` «La tarifa que no salta» (p₁x hasta L y p₂x + k después; predicción: dónde empieza el segundo trozo frente a dónde acaba el primero; ▶; retos 135201–135205).
- Prestadas de Ciencias con sus ids: `degrees`, `lens`, `hole` (etapas y lecciones de esta unidad).
- Test: `tests/limiteak-batx1g-lab.test.ts`.
- Truco: una fila con cuatro fórmulas no cabe a 375 px; la tabla va en dos filas.

## Fase 4: juegos

- 8 juegos. Propios:
  - `long` «¿Y a la larga?» (`epe-luzera`): una función y hacia dónde va x; cuatro tarjetas (número, 0, ±∞). Niveles: polinomios y aˣ; cocientes y coste medio; −∞ y raíces. 135501–135503.
  - `join` «Empalma los trozos» (`lotu`): cada tarjeta dibuja el segundo trozo con su k y el salto se ve en el tablero. Niveles: dos rectas; parábola y recta (k sumando o coeficiente); tarifas en euros. 135551–135553.
  - `detective` (12 errores de este tema): 135701–135703.
- Carrera 135401–135405 (15 tipos, todos con respuesta numérica) y memoria 135801–135803.
- Prestados de Ciencias: `forms` solo nivel 1 (el dueño lo decidió el 2026-11-18: los otros traen ∞ − ∞, 0·∞ y 1^∞, que las lecciones no explican) 135811; `asymptote` 135821–135823; `discontinuity` solo niveles 1–2 (el 3 trae E(x)) 135831–135832.
- Test: `tests/limiteak-batx1g-games.test.ts` (comprueba «¿Y a la larga?» con el valor de la función en x = ±10⁶).
- Trucos: en el barrido de juegos el botón «Jolastu/العب» de la barra lleva al índice; los niveles son los botones que empiezan por cifra tras `.fraction-v2-game-back`. En árabe, Noto Sans Arabic da cajas altas a los números del SVG: deja 10 px bajo la etiqueta.
- Sin arreglar (pieza prestada): en árabe la «y» del eje del juego de discontinuidades de Ciencias se corta un poco.

## Cierre

- **2026-11-17:** 3340 tests, lint y build en verde; inventario OK (el script cuenta como propios los prestados; de verdad: 2 herramientas y 2 juegos propios más el detective, lo que eligió el dueño).
- **Revisión a 375 px (eu, es, ar), con barridos de JS (anchura, KaTeX, `$` sueltos, cajas de texto de los SVG) y capturas:** portada, las 15 lecciones con sus pasos abiertos, diagnóstico, práctica, retos, ejercicios con soluciones abiertas, las 5 herramientas antes y después de predecir, y los 8 juegos en cada nivel con una tarjeta elegida. La carrera solo se vio al empezar (la cuenta atrás no se probó jugando). Aviso de Ciencias (no se toca): en árabe la «y» del eje de «¿Qué discontinuidad?» se corta un poco.
- **Hoja de euskera:** `hoja-revision.mjs batx1-gizarte-limiteak … --herramientas long-run,tariff --juegos long,join,detective,race,memory`, en la carpeta de notas compartidas (`hoja-euskera-limiteak-batx1g.html`).
- **Para fusionar:** nada especial; registro en `courses.ts` (línea de `limites-continuidad` de `batx1-gizarte`), router y `paths.ts`.
- **2026-12-08 · «¿Indeterminación o no?» con un solo nivel (publicado):** el arreglo e8a08497 se había quedado en la rama `feat/deribatuak-batx1g` sin fusionar. Se copió a `feat/limiteak-batx1g-forms` (f1a0f845), avance rápido en `main` y deploy; bundle `index-DOXUYrQj.js`. El juego solo deja el nivel «En un punto» (0/0, k/0, 0/k): los otros traen ∞ − ∞, 0·∞ y 1^∞, que estas lecciones no enseñan. 4060 tests, lint y build en verde; visto en vivo a 375 px en eu, es y ar. Pendiente menor: la cabecera y la explicación del juego (texto de Ciencias, prestado) siguen nombrando 1^∞, ∞ − ∞ y 0·∞.
