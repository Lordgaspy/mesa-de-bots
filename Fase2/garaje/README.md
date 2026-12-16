# Fase 2: el garaje

Segundo nivel. Ya no operas con tu dinero: gestionas el de tus clientes, con un socio y gastos
que pagar cada día.

**Objetivo:** cerrar un día con 3 clientes contentos (70 o más de confianza) y 750 € en caja.

## Jugar

Arranca el juego completo desde la carpeta `JuegoTradding` (mira su README). Al terminar la
habitación llegas aquí con tu dinero, tu socio y algunos muebles. También puedes entrar sin
haberla terminado, con una partida básica.

## Cómo funciona

- **Clientes:** cada uno tiene un límite de pérdida, una ganancia que espera y, a veces, una norma.
- **Ingresos:** una parte fija al día, que no cobras si pasas su límite, y otra de éxito.
- **Quién lleva cada cuenta:** tú, tu socio (dos como mucho) o un bot. Se reparte tocando los
  rótulos sobre las mesas.
- **Socio:** tiene ánimo. Cansado, acierta como al azar.
- **Gastos:** alquiler, luz y sueldo. El banco te presta una vez; la segunda, cierras.

## Qué hay en cada archivo

| Archivo                 | Contenido                                               |
| ----------------------- | ------------------------------------------------------- |
| `js/1-motor.js`         | Reglas: mercado, clientes, socio, bots y cierre del día |
| `js/2-dibujos.js`       | Personajes pixelados                                    |
| `js/3-escena.js`        | Garaje 3D, lluvia, luces y brillo                       |
| `js/4-sonido.js`        | Música y efectos                                        |
| `js/5-juego.js`         | Botones, menús y partida guardada                       |
| `pruebas/motor.test.js` | Pruebas automáticas del motor                           |

## Por dónde empezar a leer

En `js/1-motor.js`: `CLIENTES`, después `avanza()` (un minuto de juego) y `cierraDia()`
(comisiones, confianza y gastos).

## Cambios fáciles para practicar

- Añade un cliente en `CLIENTES` y su dibujo en `W`, dentro de `js/2-dibujos.js`.
- Cambia el alquiler o la meta: `ALQUILER` y `META_CAJA`.

## Pendiente para la segunda parte

- Contratar a otra persona
- Posiciones cortas, para ganar cuando algo baja
- Problemas del garaje: apagones, un rival y clientes en pánico
