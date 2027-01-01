// SEGURIDAD DEL CÓDIGO: reglas que se comprueban leyendo los archivos.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const { execSync } = require('node:child_process');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..', '..');
const recorre = (dir, filtro) =>
  readdirSync(path.join(RAIZ, dir)).flatMap((n) => {
    const r = path.join(dir, n);
    if (['node_modules', '.git', 'lib'].includes(n)) return [];
    return statSync(path.join(RAIZ, r)).isDirectory() ? recorre(r, filtro) : filtro(r) ? [r] : [];
  });
const JUEGO = ['Comun', 'Fase1', 'Fase2', 'Fase3', 'Fase4', 'Fase5']
  .map((d) => 'juego/' + d)
  .flatMap((d) => recorre(d, (r) => r.endsWith('.js') && !r.includes('pruebas')));
const PAGINAS = [
  'juego/index.html',
  ...['Fase1', 'Fase2', 'Fase3', 'Fase4', 'Fase5'].flatMap((d) =>
    recorre('juego/' + d, (r) => r.endsWith('.html')),
  ),
];
const lee = (r) => readFileSync(path.join(RAIZ, r), 'utf8');

test('el juego no ejecuta texto como código', () => {
  for (const r of JUEGO) {
    const s = lee(r);
    assert.doesNotMatch(
      s,
      /\beval\s*\(|new Function\s*\(|document\.write|set(Timeout|Interval)\s*\(\s*['"`]/,
      r,
    );
    assert.doesNotMatch(s, /\.(outerHTML|insertAdjacentHTML)\b/, r);
  }
});

// Lo único de fuera: el enlace al código y la dirección que se copia con el resultado. Los abre el jugador
const ENLACES = {
  'juego/Comun/js/empresa/pantalla-cierre.js': [
    'https://github.com/Lordgaspy/mesa-de-bots',
    'https://lordgaspy.github.io/mesa-de-bots/',
      ],
  'juego/index.html':  ['https://lordgaspy.goatcounter.com/count',  'https://gc.zgo.at/count.js'],
    };
test('el juego no se conecta a ningún sitio de fuera', () => {
  for (const r of [...JUEGO, ...PAGINAS]) {
    const urls = lee(r).match(/https?:\/\/[^\s'"`)]+/g) || [];
    assert.deepEqual(
      urls.filter(
        (u) =>
          !u.startsWith('http://www.w3.org/') && !u.startsWith('http://local') && !ENLACES[r]?.includes(u),
      ),
      [],
      r,
    );
    assert.doesNotMatch(lee(r), /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/, r);
  }
});

test('todas las páginas llevan su política de seguridad y ningún script en línea', () => {
  for (const r of PAGINAS) {
    const s = lee(r);
    assert.match(s, /http-equiv="Content-Security-Policy"[^>]*script-src 'self'/, r);
    assert.doesNotMatch(s, /<script(?![^>]*\bsrc=)[^>]*>/, `${r}: script en línea`);
    assert.doesNotMatch(s, /\son[a-z]+\s*=\s*["']/i, `${r}: manejador en línea`);
  }
});

test('los textos del jugador nunca se escriben como HTML sin limpiar', () => {
  // El único texto libre que escribe el jugador es el nombre de sus bots: debe pasar por Taller.limpia
  const diario = lee('juego/Comun/js/empresa/pantalla-control.js');
  const motor = lee('juego/Comun/js/empresa/motor.js');
  assert.match(motor, /e\.taller = .*Taller\.limpia/);
  assert.match(motor, /e\.taller\[indice\] = Taller\.limpia\(regla\)/);
  assert.match(lee('juego/Comun/js/empresa/taller.js'), /replace\(\/\[<>&"\]\/g, ''\)/);
  for (const r of JUEGO) assert.doesNotMatch(lee(r), /innerHTML\s*=[^;]*\.diario/, r);
  assert.ok(diario.includes("crea('li', '', x)"), 'el diario se escribe como texto');
});

test('no hay contraseñas, claves ni tokens en el historial de git', () => {
  const historia = execSync('git log -p --all', { cwd: RAIZ, maxBuffer: 1 << 28 }).toString();
  const PATRONES = [
    /gh[pousr]_[A-Za-z0-9]{30,}/, // GitHub
    /sk-[A-Za-z0-9_-]{32,}/, // claves de IA
    /AKIA[0-9A-Z]{16}/, // Amazon
    /AIza[0-9A-Za-z_-]{35}/, // Google
    /xox[baprs]-[A-Za-z0-9-]{10,}/, // Slack
    /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\b(password|contraseña|secret|api[_-]?key)\s*[:=]\s*['"][^'"]{6,}['"]/i,
  ];
  for (const p of PATRONES) assert.doesNotMatch(historia, p);
  for (const f of ['.env', '.npmrc', 'credentials.json']) {
    const r = execSync(`git log --all --format=%H -- ${f}`, { cwd: RAIZ }).toString().trim();
    assert.equal(r, '', `${f} no debe estar en git`);
  }
  assert.match(lee('.gitignore'), /\.env/);
});

test('las dependencias son solo para desarrollar: el juego no carga nada de node_modules', () => {
  const p = JSON.parse(lee('package.json'));
  assert.deepEqual(Object.keys(p.dependencies || {}), []);
  for (const r of PAGINAS) assert.doesNotMatch(lee(r), /node_modules/, r);
});
