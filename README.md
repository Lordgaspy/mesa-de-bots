# Mesa de bots

**De tu habitación a una torre financiera, con 1.000 € ficticios y un ordenador viejo.**

Mesa de bots es un juego de gestión para el navegador, mezcla de tycoon, idle y clicker. Empiezas
operando solo en tu cuarto. Si la gente confía en ti, llegan los primeros clientes, un equipo,
los auditores, los fondos con contrato y, al final, un edificio entero que dirigir.

![Las cinco fases del juego](docs/capturas/fases.jpg)

<p align="center">
  <img src="docs/capturas/oficina.gif" alt="Un día en la oficina: el equipo trabaja mientras corre el reloj" width="300">
</p>

Pensado también para el móvil: un cliente nuevo en el garaje, las cuentas de la oficina y la torre.

![El juego en el móvil](docs/capturas/movil.jpg)

La idea que lo mueve es que **ganar dinero no basta**. Cada cliente tolera una pérdida distinta, cada
operación cuesta, y siempre ves cómo te habría ido si solo hubieras comprado y esperado.

Todo el dinero es ficticio y los precios son simulados. No es una herramienta de inversión.

## Las cinco fases

| Fase                              | Qué haces                                                  | Para pasar                                       |
| --------------------------------- | ---------------------------------------------------------- | ------------------------------------------------ |
| [1. Habitación](Fase1/habitacion) | Operas tu dinero, estudias y programas tu primer bot       | 100 de reputación                                |
| [2. Garaje](Fase2/garaje)         | Repartes clientes entre tú, tu equipo y los bots           | 3 clientes contentos y 420 € en caja             |
| [3. Oficina](Fase3/oficina)       | Contratas especialistas y te preparas para las auditorías  | 2 auditorías limpias, 65 de reputación y 9.000 € |
| [4. Planta](Fase4/planta)         | Firmas contratos con fondos y nombras jefes que deciden    | 2 fondos en positivo y 75.000 € para el edificio |
| [5. Torre](Fase5/torre)           | Repartes presupuesto entre seis plantas y pasas una crisis | 20 M€ gestionados, 80 de reputación y una crisis |

## Lo que lo hace distinto

- **Las decisiones vuelven.** Si le prometes un puesto al inspector, vendrá a por él. Si cubres el primer
  error de Nora, no lo olvidará.
- **Tu equipo tiene historia.** Nueve personas, y una relación contigo que cambia según cómo las trates.
- **Hay alguien enfrente.** Nimbia crece cuando flojeas, te quita clientes y quizá acabe en venta. O quiera comprarte.
- **Puedes inventar tu propio bot.** Escribes la regla y la pruebas en 20 días de precios conocidos y 10 que no había
  visto. Casi ninguna funciona en los dos: es la misma trampa en la que caen los bots de verdad.
- **Cuatro finales**, según tu estilo de empresa y lo que hiciste por el camino.

## Jugar

**Sin instalar nada:** descarga el zip de la última versión en
[Releases](../../releases), descomprímelo y abre `index.html` con Chrome, Edge o Brave. Funciona sin
internet.

**Desde el código**, necesitas Java 21 o Node 20. Desde la carpeta del proyecto, con uno de los dos:

```bash
jwebserver -p 8000   # incluido con Java 21
npm run jugar        # con Node
```

Abre <http://localhost:8000>. La partida se guarda sola en el navegador; desde el menú puedes guardarla
también en un archivo y cargarla en otro navegador. El primer día en el garaje, una guía corta te dice
qué hacer.

¿Solo quieres mirar? Pulsa **Ver solo**: la empresa trabaja por su cuenta a cámara rápida y se para
cuando hay un dilema que resolver. No compra ni contrata por ti.

### Publicar una versión

- **Descarga:** sube una etiqueta (`git tag v1.0.0 && git push origin v1.0.0`). GitHub pasa todas las
  pruebas, empaqueta el juego con `npm run empaqueta` y crea la versión con el zip.
- **Web:** en GitHub, _Settings → Pages → Source: GitHub Actions_, y luego _Actions → Web → Run
  workflow_. La web queda pública aunque el repositorio no lo sea, así que solo se lanza a mano.

## Panel de pruebas

El botón **Pruebas**, arriba a la izquierda, sirve para probar el juego sin jugarlo entero:

- **Saltar a una fase**: carga una empresa de ejemplo ya en marcha. Tu partida se guarda aparte.
- **Reloj**: x1, x5 o x20, y pasar un día o una semana de golpe.
- **Provocar**: dinero, experiencia, una noticia, un dilema, una auditoría o una crisis.
- **Volver a mi partida**: recupera la tuya tal como estaba.

## Cómo está hecho

JavaScript sin frameworks, Three.js para las escenas y Web Audio para la música. Nada se descarga de internet.

```
index.html              Portada: muestra una fase cada vez
Comun/
  js/escena.js          Motor gráfico: cámara, luces, brillo y piezas 3D
  js/dibujos.js         Personajes pixelados
  js/sonido.js          Música y efectos
  js/guardado.js        La partida: un único JSON
  js/pruebas.js         Panel de pruebas
  js/empresa/           Fases 2 a 5
    mercado.js          Precios simulados, detrás de una interfaz
    datos.js            Clientes, fondos, personas, mejoras y dilemas
    historias.js        Personas, rival, consecuencias y finales
    taller.js           Bots inventados por el jugador y su prueba
    motor.js            Reglas: Motor.aplica(estado, acción)
    automatico.js       El encargado de «Ver solo»
    guia.js             La guía del primer día en el garaje
    sala.js             Lo común de las escenas: luces, gestos y paseos
    juego.js            La pantalla: estado, bucle, menú y lo que se pinta siempre
    pantalla-*.js       Una por pestaña: cuentas, mercado, equipo, sede y torre,
                        control y diario, rótulos de la escena, cierre del día
  js/copia.js           Guardar la partida en un archivo y cargarla
  js/portada.js         Cambia de fase sin tener dos escenas en memoria
Fase1/ … Fase5/         El decorado y los textos de cada fase
pruebas/                Pruebas del motor y recorrido en el navegador
docs/ESTADO.md          El contrato de datos, campo a campo
```

Tres decisiones que sostienen el resto:

1. **Las reglas no saben que existe una pantalla.** `Motor.aplica(estado, accion)` devuelve un estado
   nuevo y nunca toca el que recibe. Con la misma semilla y las mismas acciones, el resultado es idéntico.
2. **El mercado se puede cambiar.** El motor solo conoce `crea()` y `avanza()`. Hoy detrás hay un
   simulador; mañana puede haber otra fuente.
3. **Una sola escena en memoria.** La portada abre cada fase en un marco y, al cambiar, descarga la
   anterior. En la torre solo se anima la planta elegida.

## Pruebas

```bash
npm install
npm run comprueba        # formato, ESLint y pruebas del motor
npm run test:navegador   # recorre las cinco fases en Chrome, en móvil y en escritorio
npm run equilibrio       # cuánto dura y cuánto se gana en cada fase
```

El recorrido en el navegador falla si aparece un solo error en la consola. GitHub ejecuta todo en cada subida.

## Seguridad

El motor revisa cada acción y cada partida guardada, las páginas solo ejecutan su propio código y el servidor
local no sale de la carpeta del juego. `npm run seguridad` lo comprueba todo; el detalle está en
[docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## Lo siguiente

El estado ya es un JSON serializable pensado para pasar el motor a Java 21, Spring Boot y PostgreSQL.
En [docs/ESTADO.md](docs/ESTADO.md) están los campos, las acciones y una propuesta de tablas.

## Autor

Hecho por [Lordgaspy](https://github.com/Lordgaspy). Tipografías Pixelify Sans y Nunito (licencia OFL) y Three.js (MIT).
