# Historia del proyecto

Cómo pasó Lucrum (hasta diciembre de 2026, «Mesa de bots») de una idea a una versión 1.0, con los fallos que encontré por el camino y cómo los
resolví.

## La idea

Es mi segundo juego, después de [Vortex Arena](https://github.com/Lordgaspy/vortex-arena). Vi un vídeo de una oficina 3D llena de bots de trading y me pregunté si se podía convertir en un juego.
Lo contrasté también con otras IA y lo concreté así: un juego _idle_ / _tycoon_ / _clicker_ en el que
empiezas con 1.000 € ficticios en tu habitación y acabas dirigiendo una firma financiera, con dilemas y
dinero ficticio. Quería que no fuera solo de bitcoin y que se pareciera a la vida real: asociarte con un
amigo, comprar ordenadores mejores y contratar brókers que te pasen chivatazos.

Decidí empezar en **JavaScript** para probar en el navegador si enganchaba antes de escribir un servidor,
pero dejándolo preparado para pasar el motor a **Java 21 con Spring Boot y PostgreSQL**.

## 16 de diciembre: de una habitación a cinco fases

- **La habitación**: tu dinero, estudiar para ganar experiencia, comprar muebles (cafetera, ducha) y
  programar tu primer bot.
- **El garaje**: el primer socio, los primeros clientes y repartir el trabajo entre tú, tu equipo y los bots.
- **Una base común**: la cámara isométrica, las luces, los personajes en pixel art, el sonido y la partida
  guardada pasaron a `Comun/` para no repetirlos en cada fase.
- **El motor de la empresa**: `Motor.aplica(estado, acción)` devuelve un estado nuevo sin tocar el anterior,
  con el azar controlado por una semilla. Con esto, oficina, planta y torre se construyeron encima.

**Problema:** con cinco escenas 3D el móvil se quedaba sin memoria. **Solución:** una portada que carga
cada fase en un marco y descarga la anterior al cambiar.

## 17 de diciembre: que tenga gracia

- **Dificultad**: con los primeros números se ganaba siempre. Escribí jugadores simulados (cuidadoso,
  temerario y dejado) que juegan miles de días con semilla, y ajusté aciertos, cobros y auditorías hasta que
  el cuidadoso ganara y el temerario no.
- **«Ver solo»**: la empresa trabaja a cámara rápida y se para cuando hay un dilema que te toca resolver.
- **Historias con memoria**: decisiones que vuelven días después, un rival (Nimbia), tres estilos de empresa
  y cuatro finales.
- **Taller de bots**: inventas una regla y la pruebas en 20 días conocidos y 10 nuevos. Solo alrededor del
  6 % gana en los dos, y esa es la lección: el sobreajuste.

**Problema:** un evento de historia salía justo al entrar en una fase y tapaba la pantalla. **Solución:** las
historias empiezan a partir de cierta hora del primer día.

## 18 de diciembre: vida y seguridad

- Tráfico, ascensor y paseos en la torre; un gato, polvo y vapor del café en la habitación.
- **Auditoría de seguridad.** Una prueba que lanza 3.000 acciones absurdas por fase rompió el motor en todas.
  **Solución:** una capa que revisa cada acción antes de aplicarla (`REVISA`).
- Una partida guardada manipulada podía romper el juego o colar HTML en el nombre de un bot. **Solución:**
  revisar la partida al cargarla, limpiar los nombres y apartar la partida dañada con un aviso.
- El servidor local se caía con direcciones mal formadas y dejaba leer `.git`. **Solución:** endurecerlo y
  probarlo.
- Una política CSP en todas las páginas, sin código en línea.

## 20 de diciembre: versión 1.0

- **Un fallo que solo salía en GitHub**: al saltar de fase con el panel de pruebas se perdían los últimos
  segundos de partida, porque la copia se hacía antes de guardar. En mi ordenador no se veía; en la
  integración continua tumbó 8 pruebas. **Solución:** guardar antes de copiar y cerrar siempre los
  navegadores de las pruebas aunque fallen.
- **Ritmo**: el garaje duraba unos 44 minutos. Con el simulador lo bajé a unos 30.
- **Guía del primer día** en el garaje, con su propio módulo y sus pruebas.
- **Motor puro en la habitación**, que era lo único que aún cambiaba su propio estado. La prueba con datos
  al azar encontró que una estrategia de bot inventada lo rompía.
- **`juego.js` partido**: de 1.700 a unas 750 líneas, con una pantalla por pestaña. Lo hice con el análisis
  de ámbitos de ESLint para no confundir variables con palabras dentro de los textos, y las 16 pruebas del
  navegador comprobaron que nada cambiaba.
- **Probándolo en mi iPhone** encontré dos cosas: el pronóstico de la pizarra no se veía y los botones de
  velocidad tapaban la escena. Arreglados.
- **Descargar y jugar sin instalar nada**: abriendo `index.html` como archivo, el navegador no deja que una
  página toque a otra, así que salía «no se ha podido abrir» y no se cambiaba de fase. **Solución:** que las
  fases y la portada se hablen con mensajes (`postMessage`), aceptando solo los del propio marco.
- Versión **1.0.0** creada desde GitHub Actions, con el zip para descargar.

## Lo que me llevo

- Separar las reglas de la pantalla hace que todo lo demás sea fácil: probar, simular, equilibrar y, más
  adelante, llevar el motor a un servidor.
- Las pruebas con datos al azar encuentran fallos que yo nunca habría buscado.
- La dificultad se mide, no se adivina.
- Hay que probar en el dispositivo de verdad: el móvil enseñó fallos que el ordenador no.
