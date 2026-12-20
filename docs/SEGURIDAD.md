# Seguridad

Mesa de bots no maneja dinero real ni datos personales, y no se conecta a internet. Aun así, está pensado
para que su motor acabe en un servidor (Java, Spring Boot y PostgreSQL), donde cualquiera podría mandarle
acciones. Estas son las defensas y las pruebas que las vigilan.

## Defensas

| Riesgo                                                              | Defensa                                                                                                                                                                     | Dónde                                         |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Acciones inventadas o con datos absurdos                            | Cada acción se revisa antes de ejecutarse: tipo conocido, números finitos y en rango, identificadores que existen                                                           | `REVISA` en `juego/Comun/js/empresa/motor.js` |
| Regalarse dinero desde un servidor                                  | `Motor.aplica(estado, accion, { pruebas: false })` desactiva las herramientas de prueba                                                                                     | `motor.js`                                    |
| Contaminar el prototipo de los objetos (`__proto__`, `constructor`) | Solo se buscan claves propias (`Object.hasOwn`) y se rechazan esas claves en las partidas                                                                                   | `motor.js`, `guardado.js`                     |
| Partida manipulada desde el navegador                               | `Motor.valida` y `Guardado.encaja` la revisan al cargar; si no encaja, se guarda aparte (`mesa-de-bots-danada`) y se empieza de nuevo                                       | `juego.js` de cada fase                       |
| Código colado en un texto (XSS)                                     | El diario se escribe como texto; el nombre de los bots pasa siempre por `Taller.limpia`                                                                                     | `taller.js`, `motor.js`                       |
| Scripts ajenos                                                      | Política de seguridad (CSP) en todas las páginas: solo scripts propios, sin código en línea, sin conexiones fuera                                                           | etiqueta `<meta>` de cada página              |
| Servidor local                                                      | Solo escucha en `127.0.0.1`, solo `GET` y `HEAD`, no sale de la carpeta, no enseña `.git` ni `node_modules`, no se cae con direcciones mal formadas, cabeceras de seguridad | `herramientas/servidor.mjs`                   |
| Dependencias                                                        | Solo de desarrollo; el juego no carga nada de `node_modules`. `npm audit` en cada subida y Dependabot cada semana                                                           | `package.json`, `.github/`                    |
| Secretos en el repositorio                                          | Una prueba busca claves y tokens en todo el historial de git                                                                                                                | `pruebas/seguridad/codigo.test.js`            |

## Pruebas

```bash
npm run seguridad
```

- `pruebas/seguridad/motor-fuzz.test.js`: 12.000 acciones al azar con datos absurdos o malintencionados.
- `pruebas/seguridad/partidas.test.js`: partidas manipuladas de las cinco fases.
- `pruebas/seguridad/servidor.test.mjs`: salir de la carpeta, archivos ocultos, peticiones raras.
- `pruebas/seguridad/codigo.test.js`: nada de `eval`, conexiones externas, scripts en línea ni secretos.
- `pruebas/navegador/seguridad.test.mjs`: partidas con código dentro, en Chrome, y la política bloqueando scripts.

## Lo que falta para un servidor de verdad

- Las reglas deben ejecutarse en el servidor. Si el navegador manda el estado, se puede falsear; tiene que mandar solo acciones.
- Autenticación, límite de peticiones por usuario y registro de lo que hace cada uno.
- El dinero con `BigDecimal` en Java y `NUMERIC` en PostgreSQL, y consultas con parámetros, nunca concatenando texto.
- Escaneo de código en GitHub (CodeQL). En repositorios privados necesita GitHub Advanced Security, que es de pago.
