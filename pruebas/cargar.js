// Carga los archivos del juego como lo hace el navegador: en orden y compartiendo las constantes.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..', 'juego');

/**
 * @param {string[]} archivos rutas desde la carpeta juego/, en orden de carga
 * @param {string[]} nombres constantes o funciones que quieres usar en la prueba
 * @param {object} extra objetos del navegador que necesite el código
 */
function cargar(archivos, nombres, extra = {}) {
  const contexto = vm.createContext({ console, structuredClone, Intl, Math, Date, JSON, ...extra });
  for (const a of archivos)
    vm.runInContext(fs.readFileSync(path.join(RAIZ, a), 'utf8'), contexto, { filename: a });
  return vm.runInContext(`({${nombres.join(',')}})`, contexto);
}
module.exports = { cargar, RAIZ };
