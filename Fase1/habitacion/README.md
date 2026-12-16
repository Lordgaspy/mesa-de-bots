# Fase 1: la habitación

Primer nivel del juego. El objetivo es llegar a 100 de reputación y alquilar el garaje.

## Jugar

Lo normal es arrancar el juego completo desde la carpeta `JuegoTradding` (mira su README).
Si lo abres solo desde aquí, el botón para ir al garaje no funcionará.

No necesita internet.

La partida se guarda en el navegador. Si cambias de navegador, o pasas de doble clic a
`localhost`, verás una partida distinta.

## Probar

```bash
node --test pruebas/motor.test.js
```

Necesita Node 18 o superior.

## Qué hay en cada archivo

| Archivo                 | Contenido                                          |
| ----------------------- | -------------------------------------------------- |
| `index.html`            | Estructura de la página                            |
| `css/estilos.css`       | Aspecto                                            |
| `js/1-motor.js`         | Reglas, mercado, bot, noticias, asesores y boletín |
| `js/2-dibujos.js`       | Personajes pixelados                               |
| `js/3-escena.js`        | Habitación 3D, luces y brillo                      |
| `js/4-sonido.js`        | Música y efectos                                   |
| `js/5-juego.js`         | Botones, menús y partida guardada                  |
| `pruebas/motor.test.js` | Pruebas automáticas del motor                      |
| `lib/`, `fuentes/`      | Three.js y tipografías, con sus licencias          |

Los números indican el orden de carga. El motor no toca la pantalla: solo cambia el estado `S`.

## Por dónde empezar a leer

En `js/1-motor.js`, por este orden:

1. `A`: los cuatro mercados, con precio inicial y volatilidad.
2. `fresh()`: cómo es una partida nueva.
3. `step()`: qué pasa en cada minuto de juego. Es el corazón de todo.
4. `STR`: las dos estrategias del bot. Solo opinan; nunca tocan el dinero.
5. `review()`: cómo se gana la reputación.

## Cambios fáciles para practicar

- Sube la volatilidad de Bitcoin: el valor `v` en `A`.
- Añade un titular en `NEWS`: `[mercado, sentido, texto]`.
- Cambia el precio de un mueble en `CASA`.

Después, pasa las pruebas para comprobar que no has roto nada.

## Limitaciones conocidas

- Precios simulados, no reales.
- El dinero usa `Number`, no decimales exactos. En un backend Java sería `BigDecimal`.
- Pixunte, Galeón y Kilovento se han inventado para el juego, sin comprobar a fondo que esos nombres estén libres.
