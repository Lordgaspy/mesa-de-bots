// Servidor local mínimo para jugar sin Java: node herramientas/servidor.mjs [puerto]
// Solo escucha en este ordenador, solo sirve archivos del juego y nunca carpetas ocultas ni dependencias.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'juego');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.md': 'text/plain; charset=utf-8',
};
// La misma política que llevan las páginas en su etiqueta <meta>, más lo que solo se puede poner como cabecera
export const POLITICA = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
const CABECERAS = {
  'Content-Security-Policy': `${POLITICA}; frame-ancestors 'self'`,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};
const PROHIBIDO = /(^|\/)(\.[^/]*|node_modules)(\/|$)/;

export function arranca(puerto = 8000) {
  const responde = (r, codigo, texto = '', extra = {}) =>
    r.writeHead(codigo, { ...CABECERAS, ...extra }).end(texto);
  const servidor = createServer(async (peticion, respuesta) => {
    if (!['GET', 'HEAD'].includes(peticion.method))
      return responde(respuesta, 405, '', { Allow: 'GET, HEAD' });
    let ruta;
    try {
      ruta = decodeURIComponent(new URL(peticion.url, 'http://local').pathname);
    } catch {
      return responde(respuesta, 400, 'Dirección no válida');
    }
    if (ruta.includes('\0') || PROHIBIDO.test(ruta)) return responde(respuesta, 403);
    const archivo = path.join(RAIZ, ruta.endsWith('/') ? ruta + 'index.html' : ruta);
    // Nada fuera de la carpeta del juego
    if (!archivo.startsWith(RAIZ + path.sep)) return responde(respuesta, 403);
    try {
      const datos = await readFile(archivo);
      responde(respuesta, 200, peticion.method === 'HEAD' ? '' : datos, {
        'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream',
      });
    } catch {
      responde(respuesta, 404, 'No encontrado');
    }
  });
  return new Promise((listo) => servidor.listen(puerto, '127.0.0.1', () => listo(servidor)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = Number(process.argv[2]) || 8000;
  await arranca(puerto);
  console.log(`Mesa de bots en http://localhost:${puerto} (Ctrl+C para parar)`);
}
