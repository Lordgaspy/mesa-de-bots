// Pruebas de la guía del primer día en el garaje.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Motor } = require('./jugador.js');
const { cargar } = require('./cargar.js');

const { Guia } = cargar(['Comun/js/empresa/guia.js'], ['Guia']);
const nueva = () => Motor.nueva({ socio: 'sara', dinero: 1000, nota: 7 }, 42);
const cliente = (e, cambios = {}) =>
  e.cuentas.push({ ...Motor.cuentaNueva('tomas', {}), gestor: 'tu', operaciones: 0, ...cambios });

test('empieza esperando al primer cliente, sin resaltar nada', () => {
  const g = Guia.muestra(nueva(), 0, 'Sara');
  assert.equal(g.numero, 1);
  assert.equal(g.total, 4);
  assert.equal(g.marca, '');
});

test('con un cliente parado pide repartirlo y nombra al socio', () => {
  const e = nueva();
  cliente(e);
  const g = Guia.muestra(e, 0, 'Sara');
  assert.equal(g.numero, 2);
  assert.match(g.texto, /Sara/);
  assert.equal(g.marca, 't-cuentas');
  assert.match(Guia.muestra(e, 0, '').texto, /un bot/);
});

test('repartir o operar da el paso por hecho; luego toca trabajar y cerrar', () => {
  const e = nueva();
  cliente(e, { gestor: 'sara' });
  assert.equal(Guia.paso(e, 0), 2);
  assert.equal(Guia.muestra(e, 0).marca, 'study');
  assert.equal(Guia.paso(e, Guia.TOQUES), 3);
  assert.equal(Guia.muestra(e, Guia.TOQUES).marca, 'cerrar');
  const f = nueva();
  cliente(f, { operaciones: 1 });
  assert.equal(Guia.paso(f, 0), 2);
});

test('termina al pasar el primer día, aunque no se hayan hecho los pasos', () => {
  const e = nueva();
  e.dia = 2;
  assert.equal(Guia.paso(e, 0), -1);
  assert.equal(Guia.muestra(e, 0), null);
});
