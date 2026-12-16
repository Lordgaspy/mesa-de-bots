# Fase 5: la torre

Seis plantas, un solo presupuesto.

## Qué hay

- Seis niveles: servidores, trading, investigación, riesgo y legal, clientes, y tu ático.
- Al tocar una planta, la cámara se acerca y se abre su panel. Solo esa planta se anima.
- Cada planta tiene nivel, presupuesto y carga. Si la carga supera su capacidad, frena a las demás.
- Investigación que desbloquea tecnología, y crisis, compras y expansión a otros países.

## Para completarla

20 millones gestionados, 80 de reputación, todas las plantas en nivel 3 y una crisis superada.

## Archivos

| Archivo        | Contenido                                                    |
| -------------- | ------------------------------------------------------------ |
| `index.html`   | Carga los archivos comunes y los de esta fase                |
| `js/escena.js` | El decorado 3D: muebles, luces y qué aparece con cada compra |
| `js/juego.js`  | Los textos de la fase y el arranque                          |

Las reglas están en `Comun/js/empresa/motor.js`, los clientes y precios en `datos.js` y la pantalla en
`juego.js`. Las comparten las fases 2 a 5. Para probar solo esta fase, usa el botón Pruebas.
