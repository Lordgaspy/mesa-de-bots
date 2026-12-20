// Copia en dist/ la carpeta juego/ (solo lo necesario para jugar) con un LEEME.
// Lo usan la descarga (zip de cada versión) y la web pública. Uso: node herramientas/empaqueta.mjs
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = join(RAIZ, 'dist');

rmSync(DESTINO, { recursive: true, force: true });
// Los README de cada fase son para quien lee el código, no para quien juega
cpSync(join(RAIZ, 'juego'), DESTINO, { recursive: true, filter: (f) => !f.endsWith('README.md') });

writeFileSync(
  join(DESTINO, 'LEEME.txt'),
  `Mesa de bots
============

Para jugar, abre index.html con Chrome, Edge o Brave (doble clic o arrástralo a la ventana).
No hace falta instalar nada ni tener internet.

Tu partida se guarda en el navegador. Desde el menú puedes guardarla también en un archivo.

Si usas Firefox o Safari y la partida no se guarda al cambiar de fase, juega en la web
o abre una terminal en esta carpeta y escribe:  npx serve   (o  python3 -m http.server )
y entra en la dirección que te dé.
`,
);
console.log('Listo: el juego está en dist/');
