# Mesa de bots

Juego de gestión (idle, tycoon y clicker) sobre una oficina de bots de trading.
Empiezas en tu habitación con 1.000 € ficticios y creces ganando reputación.

**Todo el dinero es ficticio y los precios son simulados.** No es una herramienta de inversión.

## Fases

| Carpeta            | Nivel                               | Estado                |
| ------------------ | ----------------------------------- | --------------------- |
| `Fase1/habitacion` | Tu habitación                       | Terminada             |
| `Fase2/garaje`     | El garaje: clientes, socio y gastos | Primera parte jugable |

Cada fase tiene su código, su README y sus pruebas. `index.html` es la portada: recuerda en
qué fase estabas y te lleva de una a otra.

## Cómo abrirlo en VS Code

1. Archivo > Abrir carpeta, y elige `JuegoTradding`.
2. Terminal > Nuevo terminal, y escribe, sin cambiar de carpeta:

```bash
jwebserver -p 8000
```

3. Abre http://localhost:8000 en el navegador. Para parar, Ctrl+C en el terminal.

`jwebserver` viene incluido con Java 21. Mejor así que con doble clic: algunos navegadores no
comparten la partida entre las dos fases si abres los archivos directamente.

## Pruebas

```bash
node --test Fase1/habitacion/pruebas/motor.test.js Fase2/garaje/pruebas/motor.test.js
```

## Tecnología

- JavaScript sin frameworks, HTML y CSS
- Three.js para la escena 3D
- Web Audio para el sonido
- Java 21: por ahora, solo como servidor local
