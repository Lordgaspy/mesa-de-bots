// Servidor local mínimo para jugar sin Java: node herramientas/servidor.mjs [puerto]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
};

export function arranca(puerto = 8000) {
  const servidor = createServer(async (peticion, respuesta) => {
    const ruta = decodeURIComponent(new URL(peticion.url, 'http://local').pathname);
    const archivo = path.join(RAIZ, ruta.endsWith('/') ? ruta + 'index.html' : ruta);
    // Nada fuera de la carpeta del juego
    if (!archivo.startsWith(RAIZ + path.sep)) return respuesta.writeHead(403).end();
    try {
      const datos = await readFile(archivo);
      respuesta.writeHead(200, {
        'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream',
      });
      respuesta.end(datos);
    } catch {
      respuesta.writeHead(404).end('No encontrado');
    }
  });
  return new Promise((listo) => servidor.listen(puerto, '127.0.0.1', () => listo(servidor)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = Number(process.argv[2]) || 8000;
  await arranca(puerto);
  console.log(`Mesa de bots en http://localhost:${puerto} (Ctrl+C para parar)`);
}
