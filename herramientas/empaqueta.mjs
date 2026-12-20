// Copia en dist/ solo lo necesario para jugar: páginas, scripts, estilos, fuentes y Three.js.
// Lo usan la descarga (zip de cada versión) y la web pública. Uso: node herramientas/empaqueta.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = join(RAIZ, 'dist');

// Lo que se copia: la portada, todo Comun y de cada fase su página y su carpeta js
const FASES = readdirSync(RAIZ).filter((n) => /^Fase\d$/.test(n));
const COPIAR = ['index.html', 'Comun'];
for (const fase of FASES)
  for (const sala of readdirSync(join(RAIZ, fase)))
    for (const parte of ['index.html', 'js', 'css'])
      if (existsSync(join(RAIZ, fase, sala, parte))) COPIAR.push(join(fase, sala, parte));

rmSync(DESTINO, { recursive: true, force: true });
mkdirSync(DESTINO);
for (const ruta of COPIAR) cpSync(join(RAIZ, ruta), join(DESTINO, ruta), { recursive: true });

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
console.log(`Listo: ${COPIAR.length} rutas en dist/`);
