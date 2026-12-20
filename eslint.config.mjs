// Los archivos del juego son scripts clásicos: comparten nombres globales entre sí.
import js from '@eslint/js';
import globals from 'globals';

const COMPARTIDOS = [
  'THREE',
  'RUTAS',
  'Guardado',
  'Dibujos',
  'creaSonido',
  'Escena',
  'creaPruebas',
  'iniciaEmpresa',
  'creaSala',
  'creaEjemplo',
  'cambiarFase',
  'Automatico',
  'Guia',
  'pantallaCuentas',
  'pantallaMercado',
  'pantallaEquipo',
  'pantallaSede',
  'pantallaControl',
  'pantallaRotulos',
  'pantallaCierre',
  'enlaza',
  'Taller',
  'pantallaTaller',
  'HISTORIAS',
  'RIVAL',
  'ESTILOS',
  'ARCOS',
  'epilogo',
  'Motor',
];
const DATOS = [
  'MERCADOS',
  'mercadosDeFase',
  'mercadoAbierto',
  'FuenteSimulada',
  'CLIENTES',
  'FONDOS',
  'ficha',
  'REGLAS',
  'MAX_OPERACIONES',
  'PERSONAS',
  'ROLES',
  'AREAS',
  'MEJORAS_XP',
  'COMPRAS',
  'DEPARTAMENTOS',
  'PRESUPUESTOS',
  'TECNOLOGIAS',
  'NOTICIAS',
  'ESCALA',
  'EVENTOS',
];
const ESCENAS = ['garaje', 'oficina', 'plantaCorporativa', 'torre'];
const comunes = Object.fromEntries([...COMPARTIDOS, ...DATOS, ...ESCENAS].map((n) => [n, 'readonly']));

export default [
  { ignores: ['node_modules/', 'Comun/lib/', 'dist/'] },
  js.configs.recommended,
  {
    files: ['Comun/js/**/*.js', 'Fase*/**/js/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...comunes } },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Lo que un archivo declara para los demás no es un error
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-unused-vars': ['error', { vars: 'local', args: 'after-used' }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  {
    // La habitación es código de la primera versión: su motor y su pantalla comparten muchos nombres
    files: ['Fase1/habitacion/js/*.js'],
    rules: { 'no-undef': 'off' },
  },
  {
    files: ['pruebas/**/*.js', 'herramientas/*.js', 'Fase*/**/pruebas/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser, Motor: 'readonly' },
    },
  },
];
