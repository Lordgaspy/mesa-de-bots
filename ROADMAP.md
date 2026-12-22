# Hoja de ruta

Objetivo: que Mesa de bots se juegue entero desde el navegador (GitHub Pages) y se pueda descargar, que
enganche desde el primer minuto y que sirva como proyecto de portfolio. Cada paso va en su rama, con sus
pruebas, y solo se fusiona con todo en verde.

## Pasos

| #   | Paso                                                                                        | Estado   |
| --- | ------------------------------------------------------------------------------------------- | -------- |
| 1   | Habitación y garaje jugables, con base 3D común                                             | ✅ Hecho |
| 2   | Motor puro de la empresa y las cinco fases                                                  | ✅ Hecho |
| 3   | Dificultad medida con jugadores simulados, «Ver solo» y cierre del día                      | ✅ Hecho |
| 4   | Historias con memoria, rival, estilos de empresa, finales y taller de bots                  | ✅ Hecho |
| 5   | Auditoría de seguridad: acciones y partidas revisadas, CSP y servidor endurecido            | ✅ Hecho |
| 6   | Ritmo del garaje, guía del primer día, motor puro en la habitación y `juego.js` partido     | ✅ Hecho |
| 7   | Partida en un archivo, descarga sin instalar nada y versión 1.0.0                           | ✅ Hecho |
| 8   | README de portfolio ES / EN con la misma estructura que Vortex Arena                        | ✅ Hecho |
| 9   | Repositorio público y web en GitHub Pages                                                   | ✅ Hecho |
| 10  | Partida completa de revisión: 38 mejoras en guardado, historias, reglas, equilibrio y final | ✅ Hecho |

## Siguientes ideas

- **Dividir `motor.js`** por temas (operar, noticias, historias, cierre, torre) sin cambiar sus reglas.
- **Probarlo con jugadores de verdad**: cuánto tardan en el garaje, dónde se atascan y si la guía basta.
- **Sonido**: música menos repetitiva y volumen más bajo por defecto.
- **Instalable (PWA)**: icono en el escritorio y en el móvil, y funcionar sin conexión desde la web.
- **Reto diario**: la misma partida corta para todo el mundo cada día, con puntuación.
- **Motor en Java 21 con Spring Boot y PostgreSQL**: el estado ya es un JSON pensado para ello. Los campos,
  las acciones y una propuesta de tablas están en [docs/ESTADO.md](docs/ESTADO.md).
- **Precios reales**: el mercado está detrás de una interfaz (`crea()` y `avanza()`), así que otra fuente
  puede sustituir al simulador sin tocar el motor.
