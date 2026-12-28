# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Sin publicar]

### Cambiado

- El juego pasa a llamarse **Lucrum** («ganancia» en latín). Antes era Mesa de bots. La dirección, el
  repositorio y las partidas guardadas siguen igual.

## [1.2.0] - 2026-12-22

Segunda revisión: los fallos que quedaban al intentar romper el juego. 122 pruebas del motor y 32 en Chrome.

### Añadido

- Después de cargar un archivo, el menú permite volver a la partida que tenías antes.
- Si te quedas sin clientes, los que rechazaste o se fueron hace diez días vuelven a llamar, con más recelo.

### Cambiado

- La habitación ya no se gana durmiendo: una revisión solo suma si has operado desde la anterior, o si
  tienes el bot en marcha.
- Si no devuelves el dinero a tu primo en cuatro horas, vende por ti y pierdes 15 de reputación.
- En «Ver solo» se aprende a la mitad de ritmo.
- No se puede despedir a alguien sin dinero para su indemnización.

### Corregido

- Una partida guardada a la que le faltan campos se completa, y una con datos cambiados se rechaza antes de
  sustituir a la tuya. Antes dejaba la pantalla vacía.
- Recargar con un dilema abierto en la habitación ya no lo pierde.
- El menú no se abre a mitad de una animación: el reloj seguía corriendo detrás y se podía llegar al garaje
  sin ganar.
- El registro de la habitación apunta cada cosa a la hora en que pasó, también de noche.
- El símbolo del euro se distingue en las cifras pixeladas.
- La guía llama «Clientes» a la pestaña de clientes.

## [1.1.0] - 2026-12-22

Revisión después de jugar la partida entera. 113 pruebas del motor y 30 en Chrome.

### Añadido

- README con la misma estructura que Vortex Arena: insignias, galería de capturas, tabla de funciones,
  arquitectura, aplicación del curso de IA y versión en inglés.
- La experiencia siempre tiene en qué gastarse: formar a cada gestor hasta el nivel 12 y preparar el día.
- Ocho dilemas nuevos, cinco de ellos para la torre.
- El final de la torre se puede volver a ver, copiar y usar para empezar de nuevo.
- La tarjeta para contratar dice cuánto cobra cada persona.
- El cierre muestra lo que has gastado o ganado durante el día.
- Licencia MIT, este CHANGELOG, la hoja de ruta y la historia del proyecto.

### Cambiado

- El panel de pruebas ya no se ve al jugar: se abre añadiendo `?pruebas` a la dirección.
- En un móvil apaisado, la escena y el panel van uno al lado del otro.
- La reputación cuesta más de subir cuanto más alta es, y por encima de 75 se desgasta sola.
- Las multas por algo ilegal dependen de lo que tengas en caja y crecen si reincides.
- No se repite ninguno de los ocho últimos dilemas (antes, cuatro).
- El rival llega a la torre con fuerza y aguanta al menos cuatro días.

### Corregido

- Volver a la habitación y entrar otra vez en la empresa ya no la borra: se vuelve a la fase en la que
  estabas.
- «Partida nueva» borra también la empresa anterior, y avisa antes si la hay.
- Insistir con Esc ya no cierra un diálogo sin responder ni deja el reloj parado.
- Con una conexión lenta, el juego aparece al terminar de cargar aunque ya hubiera salido el aviso de error.
- Las llamadas y quejas de quien ya no está desaparecen de la cola en vez de bloquear el día.
- Un doble clic en «Dormir», «Trabajar» o «Ducharte» ya no repite la acción.
- El cierre del día cuenta el contrato en la confianza, explica cuándo un fondo no llega al objetivo y avisa
  si se marcha.
- Tus gastos y sueldos en la habitación ya no cambian lo que le debes a tu primo.
- Quien vuelve a disculparse es el cliente que gritó, no otro. Si ya no está, la historia se acaba.
- A Sara no la intentan fichar cuando ya es socia.
- El rival espera ocho días entre llamadas y no insiste con el mismo cliente.
- El fondo que quiere irse tiene nombre, y si le cobras la penalización se marcha.
- Irene solo denuncia a clientes con empleados.
- El rumor de Kilovento y el chivatazo de Pixunte esperan a que abra la bolsa.
- Los bots respetan el máximo de operaciones que pide un cliente.
- Riesgos corta pérdidas también de noche. Sin nadie de riesgos, un aviso recuerda que Bitcoin no cierra.
- No se puede elegir una opción que la caja no paga. Las multas llegan igual.
- La gestora en venta solo aparece si queda algún fondo por llegar, y un fondo que se marcha tarda diez días en
  poder volver.
- En pausa no se gana experiencia, y los límites de una compra se borran al vender.
- La torre ya no pide «dar el salto» después de ganar.
- El reloj marca la hora nueva al despertar, y los cargos concuerdan: «Jefa de operaciones».
- La habitación recuerda qué noticias han salido al volver a abrir la partida.

## [1.0.0] - 2026-12-20

Primera versión para descargar. 90 pruebas del motor (`node --test`) y 16 en Chrome con Playwright.

### Añadido

- Guía del primer día en el garaje: cuatro pasos que resaltan el botón que toca y se pueden saltar.
- Guardar la partida en un archivo y cargarla, desde el menú de cada fase.
- Descarga sin instalar nada: el juego se abre con doble clic en `index.html`. `npm run empaqueta` y una
  versión con el zip en GitHub al subir una etiqueta.
- Flujo para publicar la web en GitHub Pages, que se lanza a mano.
- Pronóstico de la pizarra como etiqueta de color junto a cada activo.

### Cambiado

- El garaje pide 420 € en vez de 660 € (de unos 44 a unos 30 minutos) y el talento pesa menos frente al
  azar: arriesgar de más acaba en quiebra.
- La habitación tiene un motor puro, como el resto: `Habitacion.aplica(estado, acción)`.
- `juego.js` partido en una pantalla por pestaña (de 1.700 a unas 750 líneas).
- En el móvil, la torre se ve entera y los botones de sonido y velocidad son más pequeños.

### Corregido

- Una estrategia de bot inventada rompía el motor de la habitación (lo encontró la prueba con datos al azar).
- El consejo del primer bot decía que faltaba experiencia cuando ya había de sobra.
- Abriendo el juego como archivo salía «El juego no se ha podido abrir aquí» y no se podía cambiar de fase.
- La copia del panel de pruebas perdía los últimos segundos de partida.

### Seguridad

- La portada solo acepta mensajes de su propio marco.
- Los archivos de partida se revisan antes de cargarse y la partida anterior se guarda aparte.

## [0.4.0] - 2026-12-18

- Más vida en la torre (tráfico, ascensor, paseos) y en la habitación (gato, polvo, vapor del café).
- Seguridad: revisión de cada acción y partida, política CSP en todas las páginas, servidor local
  endurecido y pruebas con datos al azar.

## [0.3.0] - 2026-12-17

- Dificultad realista, «Ver solo», cierre del día resumido y alarma en las crisis.
- Historias con memoria, el rival Nimbia, tres estilos de empresa con cuatro finales y el taller de bots.

## [0.2.0] - 2026-12-16

- Las cinco fases jugables sobre una base común: motor puro de la empresa, mercado aislado, panel de
  pruebas, ESLint, recorrido en el navegador y pruebas en GitHub.

## [0.1.0] - 2026-12-16

- La habitación y el garaje.

[Sin publicar]: https://github.com/Lordgaspy/mesa-de-bots/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Lordgaspy/mesa-de-bots/releases/tag/v1.0.0
