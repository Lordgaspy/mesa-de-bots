# 📈 Mesa de bots

🇬🇧 [English version](README.en.md)

[![Pruebas](https://github.com/Lordgaspy/mesa-de-bots/actions/workflows/pruebas.yml/badge.svg)](https://github.com/Lordgaspy/mesa-de-bots/actions/workflows/pruebas.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-sin%20frameworks-f7df1e?logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-0.147-black?logo=threedotjs)
![Tests](https://img.shields.io/badge/tests-motor%20122%20·%20navegador%2032-brightgreen)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)](LICENSE)

**Juego de gestión de una empresa de trading** para el navegador, mezcla de _tycoon_, _idle_ y _clicker_:
empiezas con 1.000 € ficticios y un ordenador viejo en tu habitación y acabas dirigiendo una torre
financiera. Escenas 3D isométricas con personajes en pixel art, hecho en JavaScript sin frameworks.

![Un día en la oficina a cámara rápida: el equipo trabaja mientras corre el reloj](media/juego.gif)

### ▶ [Juégalo en el navegador](https://lordgaspy.github.io/mesa-de-bots/) · o [descárgalo](../../releases/latest) y ábrelo sin instalar nada

Funciona en el ordenador y en el móvil, sin conexión, y guarda la partida en el navegador o en un archivo.
Todo el dinero es ficticio y los precios son simulados: no es una herramienta de inversión.

---

## Sobre el proyecto

Soy estudiante de **1.º de Desarrollo de Aplicaciones Multiplataforma (DAM)** y este es **mi segundo juego**,
después de [Vortex Arena](https://github.com/Lordgaspy/vortex-arena), un juego de combates de peonzas en Java 21.
Mesa de bots nació de un
vídeo de una oficina 3D llena de bots de trading: quería saber si se podía convertir en un juego que
enganchara y que, a la vez, enseñara cómo funciona de verdad el trading con bots.

La idea que lo mueve es que **ganar dinero no basta**. Cada cliente tolera una pérdida distinta, cada
operación cuesta, y siempre ves cómo te habría ido si solo hubieras comprado y esperado. Empezó como un
prototipo de una habitación y acabó en cinco fases con historias, un rival y un taller para inventar bots,
con **un motor puro y probado, más de 100 pruebas automáticas e integración continua**. En
[la historia del proyecto](docs/HISTORIA.md) cuento cada etapa, los fallos que encontré y cómo los resolví.

## Qué tiene el juego

|                               |                                                                                                                                                                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🏢 **Cinco fases**            | Habitación, garaje, oficina, planta corporativa y torre. Cada una tiene su escena 3D, sus reglas y sus objetivos para pasar a la siguiente.                                                                          |
| 🤝 **Clientes con carácter**  | Cada cliente trae su dinero, una pérdida que tolera y lo que espera ganar. Si lo haces mal, pierde la confianza y se va. En la planta llegan fondos con contrato.                                                    |
| 👥 **Un equipo con historia** | Nueve personas, cada una con su forma de operar, su cansancio y una relación contigo que cambia según cómo la trates.                                                                                                |
| 🧪 **Taller de bots**         | Inventas una regla de compra y venta y la pruebas con 20 días de precios conocidos y 10 que no había visto. Casi ninguna funciona en los dos: es la misma trampa (el sobreajuste) en la que caen los bots de verdad. |
| 🦈 **Un rival**               | Nimbia crece cuando flojeas, te quita clientes y quizá acabe en venta. O quiera comprarte.                                                                                                                           |
| 📜 **Decisiones que vuelven** | Dilemas con consecuencias: si le prometes un puesto al inspector, vendrá a por él. Cuatro finales según tu estilo de empresa y lo que hiciste por el camino.                                                         |
| 👀 **Ver solo**               | La empresa trabaja sola a cámara rápida y se para cuando hay un dilema que te toca resolver. No compra ni contrata por ti.                                                                                           |
| 🧭 **Guía del primer día**    | En el garaje, cuatro pasos te llevan de la mano: atender al primer cliente, repartirlo, trabajar y cerrar el día.                                                                                                    |
| 📱 **Móvil y sin conexión**   | Se adapta a la pantalla del móvil y funciona sin internet. Se puede descargar y abrir con doble clic, sin instalar nada.                                                                                             |
| 💾 **Tu partida es tuya**     | Se guarda sola en el navegador y puedes exportarla a un archivo para seguir en otro dispositivo. Una partida dañada o manipulada se aparta y no rompe el juego.                                                      |

## Cómo se juega

|                                                          |                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------- |
| ![Pantalla de inicio](media/01-inicio.jpg)               | ![Habitación](media/02-habitacion.jpg)                        |
| **Inicio**: empezar, seguir o cargar tu partida          | **Habitación**: operas tu dinero, estudias y programas tu bot |
| ![Garaje con la guía](media/03-garaje-guia.jpg)          | ![Oficina](media/04-oficina.jpg)                              |
| **Garaje**: la guía del primer día te lleva de la mano   | **Oficina**: repartes clientes entre tu equipo y los bots     |
| ![Planta](media/05-planta.jpg)                           | ![Torre](media/06-torre.jpg)                                  |
| **Planta**: fondos con contrato y jefes que deciden      | **Torre**: repartes presupuesto entre seis plantas            |
| ![Taller de bots](media/07-taller.jpg)                   | ![Control](media/08-control.jpg)                              |
| **Taller**: inventas un bot y lo pruebas antes de fiarte | **Control**: auditorías, gráficos y riesgo                    |

![El juego en el móvil](media/movil.jpg)

**En el móvil**: un cliente nuevo en el garaje, las cuentas de la oficina y la torre.

**Objetivo:** cumplir los objetivos de cada fase para dar el salto a la siguiente, sin quebrar por el camino.

| Fase                                    | Qué haces                                                  | Para pasar                                       |
| --------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------ |
| [1. Habitación](juego/Fase1/habitacion) | Operas tu dinero, estudias y programas tu primer bot       | 100 de reputación                                |
| [2. Garaje](juego/Fase2/garaje)         | Repartes clientes entre tú, tu equipo y los bots           | 3 clientes contentos y 420 € en caja             |
| [3. Oficina](juego/Fase3/oficina)       | Contratas especialistas y te preparas para las auditorías  | 2 auditorías limpias, 65 de reputación y 9.000 € |
| [4. Planta](juego/Fase4/planta)         | Firmas contratos con fondos y nombras jefes que deciden    | 2 fondos en positivo y 75.000 € para el edificio |
| [5. Torre](juego/Fase5/torre)           | Repartes presupuesto entre seis plantas y pasas una crisis | 20 M€ gestionados, 80 de reputación y una crisis |

### Controles

| Dónde               | Qué hacer                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| Escena              | Toca o haz clic en los rótulos de las mesas y las plantas para repartir el trabajo             |
| Botón grande        | **Estudiar** o **Trabajar**: ganas experiencia con cada toque                                  |
| Arriba a la derecha | ♪ música · ⏸ pausa · x1 / x3 velocidad                                                         |
| Abajo               | **Ver solo** (la empresa trabaja sola) y **Cerrar el día** al acabar la sesión de bolsa        |
| **Pruebas**         | Saltar a una fase de ejemplo, acelerar el reloj o provocar una noticia, un dilema o una crisis |
| Teclado             | `Tab` y `Enter` llegan a todos los botones                                                     |

## Cómo ejecutarlo

**Sin instalar nada:** descarga el zip de la [última versión](../../releases/latest), descomprímelo y abre
`index.html` con Chrome, Edge o Brave.

**Desde el código**, con Node 20 o Java 21:

```bash
git clone https://github.com/Lordgaspy/mesa-de-bots.git
cd mesa-de-bots
npm run jugar            # servidor local: http://localhost:8000 (o: jwebserver -p 8000, con Java 21)
npm install              # solo para las pruebas y las herramientas
npm run comprueba        # formato, ESLint y las 122 pruebas del motor y de seguridad
npm run test:navegador   # 32 pruebas en Chrome, en móvil y en escritorio
npm run equilibrio       # cuánto dura y cómo acaba cada fase con jugadores simulados
npm run empaqueta        # deja en dist/ solo lo necesario para jugar
```

### Publicar una versión

- **Descarga:** `git tag v1.2.0 && git push origin v1.2.0`. GitHub pasa todas las pruebas, empaqueta el
  juego y crea la versión con el zip.
- **Web:** en GitHub, _Settings → Pages → Source: GitHub Actions_, y luego _Actions → Web → Run workflow_.

## Tecnología

- **JavaScript** moderno sin frameworks ni _bundler_: scripts clásicos que se cargan en orden y funcionan
  también abriendo el archivo, sin servidor.
- **Three.js 0.147** para las escenas 3D, con cámara ortográfica isométrica, sombras de contacto y un
  ajuste de color propio. Los personajes son pixel art dibujado en un `canvas`.
- **Web Audio** para la música y los efectos, generados por código.
- Tipografías Pixelify Sans y Nunito (licencia OFL) alojadas en el propio juego: **la página no pide nada
  a otros dominios**.
- **Node** solo para las pruebas (`node --test`), **Playwright** para recorrer el juego en Chrome, y
  **ESLint** y **Prettier** para el estilo.
- **GitHub Actions**: en cada subida pasa formato, ESLint, auditoría de dependencias y todas las pruebas;
  al subir una etiqueta crea la versión con el zip. **Dependabot** mantiene las dependencias al día.

### Arquitectura

```
juego/                  Todo lo que se juega: es lo que se publica y se descarga
├── index.html          Portada: muestra una fase cada vez
├── Comun/
│   ├── js/escena.js    Motor gráfico: cámara, luces, brillo y piezas 3D
│   ├── js/dibujos.js   Personajes en pixel art
│   ├── js/sonido.js    Música y efectos
│   ├── js/guardado.js  La partida: un único JSON, revisado al cargar
│   ├── js/copia.js     Guardar la partida en un archivo y cargarla
│   ├── js/portada.js   Cambia de fase sin tener dos escenas en memoria
│   ├── js/pruebas.js   Panel de pruebas (se abre con ?pruebas)
│   └── js/empresa/     Fases 2 a 5
│       ├── motor.js        Reglas: Motor.aplica(estado, acción) → estado nuevo
│       ├── mercado.js      Precios simulados, detrás de una interfaz
│       ├── datos.js        Clientes, fondos, personas, mejoras y dilemas
│       ├── historias.js    Arcos con memoria, rival y finales
│       ├── taller.js       Bots inventados por el jugador y su prueba
│       ├── automatico.js   El encargado de «Ver solo»
│       ├── guia.js         La guía del primer día
│       ├── sala.js         Lo común de las escenas: luces, gestos y paseos
│       ├── juego.js        La pantalla: estado, bucle y menú
│       └── pantalla-*.js   Una por pestaña: cuentas, mercado, equipo, sede, control, rótulos, cierre
└── Fase1/ … Fase5/     El decorado de cada fase (la habitación tiene su propio motor puro)
pruebas/                Motor, habitación, seguridad, guía, taller y recorrido en el navegador
herramientas/           Servidor local, páginas, equilibrio y empaquetado
docs/                   Contrato de datos, seguridad e historia del proyecto
media/                  Capturas y GIF de este README
```

```mermaid
flowchart LR
  portada[portada.js<br/>una fase cada vez] --> fase[FaseN/index.html]
  fase --> juego[juego.js<br/>bucle y menú]
  juego --> pantallas[pantalla-*.js<br/>una por pestaña]
  juego --> escena[escena.js + sala.js<br/>Three.js]
  juego -->|acción| motor[motor.js<br/>Motor.aplica]
  motor -->|estado nuevo + eventos| juego
  motor --> mercado[mercado.js<br/>precios simulados]
  motor --> historias[historias.js<br/>arcos, rival, finales]
  motor --> taller[taller.js<br/>reglas del jugador]
  automatico[automatico.js<br/>Ver solo] -->|propone acciones| juego
  juego --> guardado[guardado.js<br/>JSON revisado]
```

Las dependencias van en un solo sentido: la pantalla pide acciones y el motor devuelve un estado nuevo.
El motor no sabe que existe una pantalla, y por eso se puede probar y simular sin navegador.

**Patrones y técnicas que he aplicado:**

| Técnica                                 | Dónde                                         | Para qué                                                                              |
| --------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Reductor puro**                       | `Motor.aplica`, `Habitacion.aplica`           | Estado + acción → estado nuevo, sin tocar el de entrada. Fácil de probar y de repetir |
| **Azar con semilla**                    | `mulberry32` en el motor                      | Misma semilla y mismas acciones dan la misma partida: pruebas deterministas           |
| **Validación en la frontera**           | `REVISA`, `Motor.valida`, `Guardado.encaja`   | Cada acción y cada partida guardada se revisan antes de entrar                        |
| **Interfaz para el mercado**            | `mercado.js`: `crea()` y `avanza()`           | Hoy es un simulador; mañana puede ser otra fuente sin tocar el motor                  |
| **Datos en vez de código**              | `datos.js`, `historias.js`, reglas del taller | Añadir un cliente, un dilema o un final es añadir datos                               |
| **Módulos con dependencias explícitas** | `pantalla-*.js` reciben `J`                   | Cada pestaña ve solo lo que necesita y solo puede cambiar lo que se le deja           |
| **Una escena en memoria**               | `portada.js`                                  | Al cambiar de fase se descarga la anterior entera: el móvil no se queda sin memoria   |

## IA y algoritmos (curso de IA)

Entre septiembre y noviembre de 2026 hice el curso **IFCT155PO, _Introducción a la Inteligencia
Artificial y los Algoritmos_** (180 h). En Mesa de bots lo apliqué a lo que hace un bot de trading y a
cómo se evalúa si de verdad funciona.

| Tema del curso                 | Dónde está en el código                                                                   | Qué hace                                                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agentes**                    | [`automatico.js`](juego/Comun/js/empresa/automatico.js)                                   | «Ver solo» es un agente: mira el estado, decide y propone acciones, sin cambiar nada él mismo. Sabe cuándo parar y dejarte decidir a ti.                                                           |
| **Reglas**                     | [`taller.js`](juego/Comun/js/empresa/taller.js)                                           | Un bot del taller es una regla declarativa (_si ha bajado más de X % en una hora, compra; vende al ganar Y % o perder Z %_). Se guarda como datos y se interpreta; no es código.                   |
| **Algoritmos y su evaluación** | `Taller.prueba`                                                                           | Cada regla se prueba en 20 días de precios conocidos y 10 nuevos, y se compara con no hacer nada. Enseña el **sobreajuste**: lo que acierta en el pasado casi nunca lo hace en lo que no ha visto. |
| **Estrategias**                | [`motor.js`](juego/Comun/js/empresa/motor.js)                                             | Los bots siguen estrategias de tendencia y de rebote. El acierto de cada persona del equipo depende de su talento, su formación y su cansancio: agotada, acierta como al azar.                     |
| **Simulación**                 | [`pruebas/jugador.js`](pruebas/jugador.js), [`equilibrio.js`](herramientas/equilibrio.js) | Tres jugadores simulados (cuidadoso, temerario y dejado) juegan miles de días con semilla para medir cuánto dura cada fase y quién gana. Con ellos ajusto la dificultad antes de tocar un número.  |
| **Métodos numéricos**          | [`mercado.js`](juego/Comun/js/empresa/mercado.js)                                         | Los precios siguen un paseo aleatorio con tendencia, volatilidad y noticias que los mueven, reproducible con su semilla.                                                                           |

**Lo que midió el simulador** (`npm run equilibrio`): con el jugador cuidadoso el garaje pasa de unos 44 a
unos 30 minutos tras ajustar la meta, y quien arriesga de más quiebra en la oficina 8 de cada 10 veces. En
el taller, solo alrededor del **6 %** de las reglas inventadas ganan en los dos tramos.

## Calidad

- **122 pruebas del motor** con `node --test`: reglas de cada fase, historias, taller, guía, jugadores
  simulados y seguridad.
- **32 pruebas en un navegador de verdad** (Chrome con Playwright): recorren las cinco fases en móvil y en
  escritorio, guardan y cargan partidas, y juegan el paquete descargado abriéndolo como archivo. **Fallan si
  aparece un solo error en la consola.**
- **Pruebas con datos al azar**: 3.000 acciones absurdas por fase contra el motor. Encontraron fallos que yo
  no había visto, como una estrategia de bot inventada que rompía la habitación.
- **Refactorizaciones con red**: al partir `juego.js` (de 1.700 a unas 750 líneas) o pasar la habitación a
  un motor puro, todas las pruebas tenían que seguir pasando sin cambiarlas.

## Seguridad

El motor revisa cada acción y cada partida guardada, los nombres que escribe el jugador se limpian antes de
pintarse, todas las páginas tienen una política CSP sin código en línea y el servidor local no sale de la
carpeta del juego. La portada solo acepta mensajes de su propio marco. `npm run seguridad` lo comprueba todo,
incluido que no haya secretos en el historial; el detalle está en [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## Decisiones técnicas

- **JavaScript primero, Java después.** Quería saber si el juego enganchaba antes de escribir un servidor.
  El estado es un JSON serializable pensado para pasar el motor a **Java 21, Spring Boot y PostgreSQL**; en
  [docs/ESTADO.md](docs/ESTADO.md) están los campos, las acciones y una propuesta de tablas.
- **Sin frameworks ni _bundler_.** Scripts clásicos que se abren con doble clic. Cada pestaña vive en su
  archivo y recibe lo que necesita a través de un objeto con _getters_.
- **Fases en un marco y mensajes entre ellas.** La portada carga cada fase en un `iframe` y se comunican con
  `postMessage`: así funciona también sin servidor (`file://`), donde el navegador no deja tocar la otra página.
- **Dificultad medida, no adivinada.** Cada cambio de números pasa por el simulador de equilibrio antes de
  entrar.
- **Siempre ves la alternativa.** El juego compara tu resultado con _comprar y mantener_: ganar dinero no
  basta si no ganas a no hacer nada.

## Evolución

| Fecha       | Qué añadió                                                                                                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16 dic 2026 | La habitación y el garaje, la base común 3D, el motor puro de la empresa y las cinco fases jugables con pruebas en el navegador                                                    |
| 17 dic 2026 | Dificultad realista, «Ver solo», cierre del día resumido, historias con memoria, el rival Nimbia, estilos de empresa con cuatro finales y el taller de bots                        |
| 18 dic 2026 | Más vida en la torre y la habitación, y una auditoría de seguridad completa con CSP, partidas revisadas y servidor endurecido                                                      |
| 20 dic 2026 | **v1.0.0**: garaje más corto, guía del primer día, motor puro en la habitación, `juego.js` partido, partida en un archivo y descarga sin instalar nada ([CHANGELOG](CHANGELOG.md)) |

👉 Detalle, fallos y soluciones en **[docs/HISTORIA.md](docs/HISTORIA.md)** · [CHANGELOG](CHANGELOG.md) · [Hoja de ruta](ROADMAP.md)

## Cómo lo he desarrollado

Este proyecto es el resultado de trabajar mano a mano con Claude (la IA de Anthropic) bajo una dinámica de
pair programming y revisión de código.

He liderado la idea, el diseño del juego, las decisiones y las pruebas de cada fase en el ordenador y en el
móvil, apoyándome en Claude para escribir y revisar el código, refactorizar y pulir la arquitectura. Juntos
hemos aterrizado conceptos clave como el reductor puro, la validación en la frontera, el azar con semilla
para tener pruebas deterministas y la medición de la dificultad con jugadores simulados.

Ha sido una forma práctica de simular el ritmo de un equipo real: cada cambio en su rama, con sus pruebas, y
solo se fusiona cuando todo está en verde.

## Licencia

[MIT](LICENSE) © 2026 Lordgaspy. Proyecto educativo y sin ánimo de lucro. Three.js (MIT) y las tipografías
Pixelify Sans y Nunito (OFL) conservan sus licencias.
