// Crea la página de cada fase de la empresa. Son iguales salvo el título: se generan para no repetirlas a mano.
import { writeFileSync } from 'node:fs';
import { POLITICA } from './servidor.mjs';

const FASES = [
  ['Fase2/garaje', 'el garaje'],
  ['Fase3/oficina', 'la oficina'],
  ['Fase4/planta', 'la planta'],
  ['Fase5/torre', 'la torre'],
];
const ICONO = `data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 rx=%273%27 fill=%27%2315100f%27/%3E%3Cpath d=%27M2 12l4-5 3 3 5-7%27 stroke=%27%23ffcb66%27 stroke-width=%272%27 fill=%27none%27/%3E%3C/svg%3E`;
const COMUNES = [
  'lib/three.min',
  'js/guardado',
  'js/dibujos',
  'js/sonido',
  'js/escena',
  'js/pruebas',
  'js/copia',
  'js/empresa/mercado',
  'js/empresa/datos',
  'js/empresa/historias',
  'js/empresa/taller',
  'js/empresa/motor',
  'js/empresa/ejemplos',
  'js/empresa/automatico',
  'js/empresa/guia',
  'js/empresa/sala',
  'js/empresa/pantalla-taller',
  'js/empresa/pantalla-cuentas',
  'js/empresa/pantalla-mercado',
  'js/empresa/pantalla-equipo',
  'js/empresa/pantalla-sede',
  'js/empresa/pantalla-control',
  'js/empresa/pantalla-rotulos',
  'js/empresa/pantalla-cierre',
  'js/empresa/juego',
];

for (const [ruta, nombre] of FASES) {
  writeFileSync(
    new URL(`../juego/${ruta}/index.html`, import.meta.url),
    `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="${POLITICA}" />
    <title>Mesa de bots: ${nombre}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <link
      rel="icon"
      href="${ICONO}"
    />
    <link rel="stylesheet" href="../../Comun/css/base.css" />
    <link rel="stylesheet" href="../../Comun/css/empresa.css" />
  </head>
  <body>
    <!-- La pantalla la construye Comun/js/empresa/juego.js -->
    <div id="app"></div>
${COMUNES.map((x) => `    <script src="../../Comun/${x}.js"></script>`).join('\n')}
    <script src="js/escena.js"></script>
    <script src="js/juego.js"></script>
  </body>
</html>
`,
  );
}
