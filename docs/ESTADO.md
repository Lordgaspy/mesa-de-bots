# Contrato de datos

Este documento describe la partida guardada y las acciones que la cambian. Es lo que tendría que
respetar un motor en Java para sustituir al de JavaScript sin tocar la pantalla.

## La partida

Está en `localStorage`, en la clave `mesa-de-bots`. La gestiona `juego/Comun/js/guardado.js`.

```jsonc
{
  "version": 2,
  "fase": 3, // la que se abre al entrar (1 a 5)
  "alcanzada": 3, // la más alta a la que has llegado
  "habitacion": {}, // estado de la fase 1, o null
  "empresa": {}, // estado de las fases 2 a 5, o null
  "inicioFase": {}, // copia de `empresa` al entrar en la fase, para "empezar esta fase de nuevo"
  "guiaGaraje": true, // ya se vio o se saltó la guía del primer día en el garaje
}
```

`mesa-de-bots-respaldo` tiene la misma forma: es tu partida real mientras usas el panel de pruebas
(se abre añadiendo `?pruebas` a la dirección).

## `empresa`

Los importes son euros. Los porcentajes de clientes y contratos van en puntos (`2` es 2 %);
las comisiones, en tanto por uno (`0.12` es 12 %). `minuto` cuenta desde la medianoche del día 1.

```jsonc
{
  "version": 1,
  "fase": 4, // 2 a 5
  "semilla": 1363666651, // estado del generador de azar (entero de 32 bits)
  "minuto": 510,
  "dia": 1,
  "momento": "abierto", // abierto | cerrado
  "final": "", // "" | ganado | visto | quiebra | vendida
  "vistas": { "2": true }, // introducciones ya vistas

  // Dinero y progreso
  "caja": 420,
  "deuda": 0, // préstamo del banco pendiente
  "impagos": 0, // al segundo, quiebra
  "experiencia": 180,
  "reputacion": 50, // 0 a 100
  "investigacion": 0, // solo fase 5
  "nota": 7.5, // boletín de la habitación
  "muebles": { "silla": true, "tele": true, "cafe": true },
  "mejoras": { "curso": 0, "rutina": 0, "cortos": 0, "pizarra": 0, "tarifa": 0, "algoritmo": 0 },
  "compras": { "fibra": true }, // solo aparece lo comprado

  // Mercado
  "mercados": {
    "BTC": {
      "precio": 59580.82,
      "cierre": 59580.82, // precio de referencia del día
      "historial": [59000.1], // últimos 240 minutos
      "deriva": 0, // tendencia actual
      "ancla": 60000, // precio al que tiende a volver
      "quedan": 92, // minutos que dura la tendencia
      "pronostico": 1, // −1 baja, 0 lateral, 1 sube
      "visto": 0,
    },
  },
  "noticia": {
    // o null
    "mercado": "BTC",
    "sentido": 1,
    "texto": "…",
    "precio": 59580.82,
    "desde": 600,
    "fin": 710,
    "giro": 0, // si es un rumor, minuto en que se desmiente
    "etiqueta": "", // "" | rumor | confirmada
  },
  "proximaNoticia": 560,
  "noticiasUsadas": [],
  "crisis": null, // o { "quedan": 3 } días
  "crisisSuperadas": 0,
  "crisisDia": 0, // día de la próxima
  "apagon": 0, // minuto en que vuelve la luz

  // Clientes y fondos
  "cuentas": [
    {
      "id": "norte",
      "tipo": "fondo", // particular | fondo
      "aportado": 2000000,
      "efectivo": 2000000,
      "posiciones": {
        "ORO": { "lado": 1, "unidades": 3.2, "entrada": 6600, "pagado": 6610, "desde": 640 }, // lado −1: a la baja
      },
      "base": 2000000, // valor al empezar el día
      "techo": 2000000, // mejor valor histórico: la comisión de éxito solo se cobra por encima
      "confianza": 70, // 0 a 100; con 10 o menos, se va
      "fija": 2500, // euros al día
      "exito": 0.04,
      "gestor": "torre", // tu | bot1 | bot2 | bot3 | id de una persona | torre
      "riesgo": 0, // 0 prudente, 1 normal, 2 atrevido
      "operaciones": 0, // las de hoy
      "normaRota": false,
      "avisada": false,
      "cortada": false,
      "ampliada": false,
      "proxima": 0, // minuto de la próxima decisión del gestor
      "dias": 0,
      "contrato": { "objetivo": 0.6, "quedan": 4, "inicio": 2000000, "cumplidos": 0, "fallados": 0 }, // o null
    },
  ],
  "visita": { "id": "paco", "minuto": 555 }, // o null
  "vistos": ["carmen"], // quienes ya han venido

  // Equipo
  "equipo": [
    {
      "id": "sara",
      "rol": "gestor", // gestor | riesgos | noticias | quant
      "area": "", // "" | operaciones | clientes | riesgos
      "animo": 85,
      "nivel": 0,
      "sueldo": 18,
      "libre": false,
      "queja": false,
      "vinculo": 50, // su relación contigo, 0 a 100
      "dias": 0,
    },
  ],
  "bots": [{ "mercado": "BTC", "estrategia": "tendencia" }], // tendencia | rebote | propia1 a propia3
  "politica": { "corte": 80, "verificar": false },

  // Control
  "auditoria": { "dia": 5, "limpias": 0, "sucias": 0, "excesos": 0, "normas": 0, "ultima": null },
  "expediente": 0, // asuntos legales sin resolver

  // Torre (fase 5; antes, null)
  "departamentos": {
    "servidores": { "nivel": 1, "presupuesto": 1 }, // nivel 1 a 5, presupuesto 0 a 3
    // trading, investigacion, riesgo, comercial
  },
  "tecnologias": [],

  // Lo que espera tu respuesta. La pantalla muestra siempre el primero
  "cola": [{ "tipo": "dilema", "evento": "apagon", "cuenta": "" }],
  "proximoEvento": 1210,
  "eventosVistos": [],

  // Tú frente a comprar y mantener (base 100)
  "comparacion": { "tuyo": 100, "mantener": 100, "precios": { "BTC": 59580.82 } },
  "historico": [{ "dia": 1, "fase": 2, "caja": 420, "gestionado": 5500, "tuyo": 100.4, "mantener": 99.8 }],

  // Historias
  "estilo": "prudente", // "" (sin elegir) | prudente | agresiva | automatica
  "memoria": [{ "dia": 9, "evento": "inspectorCobra", "persona": "", "cuenta": "" }], // consecuencias pendientes
  "marcas": { "saraSocia": true }, // lo que ya ha pasado; decide el final
  "rival": { "fuerza": 30, "robados": 0, "proxima": 0, "ultimo": "" }, // fuerza de 0 a 100; próxima llamada y a quién fue la última
  "indultos": 0, // auditorías con fallos que se perdonarán
  "proximaHistoria": 0, // minuto desde el que puede salir otra historia

  // Bots inventados por el jugador (hasta 3)
  "taller": [
    {
      "nombre": "Caza caídas",
      "cuando": "baja", // baja | sube | encima | debajo (de su media)
      "cuanto": 1, // porcentaje
      "ventana": 60, // minutos: 30, 60, 120 o 240
      "gana": 2,
      "pierde": 1.5,
      "horas": 4, // vende con lo primero que ocurra
    },
  ],

  // Contadores y registro
  "ingresos": 0,
  "perdidos": 0,
  "cajaManana": 420, // con cuánto empezó el día
  "preparado": 12, // último día que se preparó
  "sanciones": 0, // auditorías que han encontrado algo ilegal
  "entrada": 61, // día en que se llegó a esta fase
  "idos": { "alba": 62 }, // día en que se marchó cada cliente
  "llamadas": 0,
  "decisiones": 0,
  "segundos": 0,
  "diario": ["Día 1, 8:30: …"],
}
```

La `cola` admite cuatro tipos: `visita` (con `cuenta`), `llamada` (con `cuenta`), `queja` (con
`persona`) y `dilema` (con `evento` y `cuenta`).

## Acciones

`Motor.aplica(estado, { tipo, ...datos }, { pruebas: false })` devuelve `{ estado, eventos, error }`. Antes de
ejecutar nada revisa la acción; `Motor.valida(estado)` revisa una partida entera. Si hay `error`, es un
texto para el jugador. Cada acción sería un comando de una API, por ejemplo `POST /partidas/{id}/acciones`.

| Acción                                                         | Datos                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------- |
| `avanzar`                                                      | `minutos` de juego                                                |
| `pasaTiempo`                                                   | `segundos` reales, para la experiencia                            |
| `trabajar`                                                     |                                                                   |
| `responder`                                                    | `opcion` para el primero de la cola                               |
| `asignar`                                                      | `cuenta`, `gestor`                                                |
| `riesgo`                                                       | `cuenta`, `nivel`                                                 |
| `operar`                                                       | `cuenta`, `mercado`, `parte` (0 a 1), `lado`                      |
| `cerrarPosicion`                                               | `cuenta`, `mercado`                                               |
| `bot`                                                          | `indice`, `mercado` o `estrategia`                                |
| `taller`                                                       | `indice` (0 a 2), `regla`                                         |
| `formar`                                                       | `id` de quien lleva cuentas                                       |
| `preparar`                                                     |                                                                   |
| `mejorar`, `comprar`, `investigar`                             | `id`                                                              |
| `contratar`, `despedir`                                        | `id`                                                              |
| `ascender`                                                     | `id`, `area`                                                      |
| `politica`                                                     | `clave` (`corte` o `verificar`), `valor`                          |
| `presupuesto`                                                  | `departamento`, `nivel`                                           |
| `ampliar`                                                      | `departamento`                                                    |
| `cerrarDia`, `pasarNoche`, `subirFase`, `seguir`, `introVista` |                                                                   |
| `prueba`                                                       | Solo para el panel de pruebas. Un servidor real no debe aceptarla |

## Propuesta de tablas para PostgreSQL

| Tabla                                    | Sale de                           | Notas                                           |
| ---------------------------------------- | --------------------------------- | ----------------------------------------------- |
| `partida`                                | campos sueltos de `empresa`       | una fila por jugador; `version` para el bloqueo |
| `cuenta`                                 | `cuentas[]`                       | `contrato` en columnas opcionales               |
| `posicion`                               | `cuentas[].posiciones`            | clave: cuenta y mercado                         |
| `empleado`, `bot`, `departamento`        | `equipo`, `bots`, `departamentos` |                                                 |
| `cotizacion`                             | `mercados[].historial`            | clave: partida, mercado y minuto                |
| `cierre_dia`                             | `historico[]`                     | solo se añade                                   |
| `consecuencia`                           | `memoria[]`, `marcas`             | lo que aún puede volver                         |
| `regla_bot`                              | `taller[]`                        |                                                 |
| `pendiente`                              | `cola[]`                          | con su orden                                    |
| `cliente`, `persona`, `mejora`, `evento` | `datos.js`                        | catálogos                                       |

Tres cuidados al pasarlo a Java:

- El dinero debe ser `BigDecimal` y `NUMERIC(18,4)`. Aquí es `Number`, que arrastra decimales.
- Las reglas se ejecutan en el servidor. Si el navegador manda el estado, cualquiera puede cambiarlo.
- El generador de azar es mulberry32. Para repetir una partida exacta hay que portarlo tal cual.

## `habitacion`

La fase 1 conserva su motor original, que **modifica su propio objeto** en lugar de devolver uno nuevo.
Su estado también es JSON, pero con nombres cortos (`t` minuto, `cash` efectivo, `xp`, `rep` reputación,
`a` activos, `bot`, `casa` muebles, `won` terminada, `notaFinal`). La forma completa está en `fresh()`,
en `juego/Fase1/habitacion/js/motor.js`. Al pasar al garaje solo se leen el patrimonio, los muebles, la nota y el socio.

## Copia en un archivo

El botón «Guardar en un archivo» del menú descarga este JSON:

```jsonc
{ "juego": "mesa-de-bots", "exportada": "2026-12-20T11:00:00.000Z", "partida": {} } // `partida` es lo de arriba
```

Al cargarlo, `Guardado.importa` rechaza lo que no tenga esa forma, guarda la partida anterior en
`mesa-de-bots-antes-de-cargar` (el menú permite volver a ella) y abre la fase del archivo, que revisa su
parte con `Motor.valida` o `Guardado.encaja` como cualquier partida guardada. `Motor.abre` añade después los
campos que falten, tomando como modelo una partida recién creada.

## La habitación

La fase 1 tiene su propio motor, también puro: `Habitacion.aplica(estado, accion, { azar })` devuelve
`{ estado, mensajes, valor }` o `{ error }`. Las acciones están en `Habitacion.acciones`; cada una se
revisa antes de tocar nada. `Habitacion.carga(guardada)` completa y limpia una partida antigua.
