// Mide cuánto dura y cómo acaba cada fase con un jugador automático: node herramientas/equilibrio.js [partidas]
const { Jugador, Motor } = require('../pruebas/jugador.js');
const C = Motor.consulta;
const partidas = Number(process.argv[2]) || 20;
const soloEstilo = process.argv[3]; // por ejemplo: listo
const media = (l, f) => l.reduce((s, x) => s + f(x), 0) / (l.length || 1);

for (const [estilo, socio] of [
  ['listo', 'sara'],
  ['listo', 'leo'],
  ['listo', ''],
  ['temerario', 'sara'],
  ['dejado', 'sara'],
]) {
  if (soloEstilo && estilo !== soloEstilo) continue;
  const filas = { 2: [], 3: [], 4: [], 5: [] };
  for (let i = 0; i < partidas; i++) {
    let j = new Jugador(Motor.nueva({ socio, dinero: 1000, nota: 7 }, 1000 + i), estilo);
    for (const fase of [2, 3, 4, 5]) {
      const dia = j.e.dia;
      j.segundos = 0;
      j.juega(30);
      filas[fase].push({
        fin: j.e.final || 'tiempo',
        dias: j.e.dia - dia + 1,
        min: j.segundos / 60,
        caja: j.e.caja,
        gest: C.gestionado(j.e),
        rep: j.e.reputacion,
        cuentas: j.e.cuentas.length,
        perdidos: j.e.perdidos,
        ventaja: j.e.comparacion.tuyo - j.e.comparacion.mantener,
      });
      if (j.e.final !== 'ganado') break;
      if (fase < 5) (j.haz({ tipo: 'subirFase' }), j.haz({ tipo: 'pasarNoche' }));
    }
  }
  console.log(`\n${estilo} con ${socio || 'nadie'}`);
  for (const fase in filas) {
    const f = filas[fase];
    if (!f.length) continue;
    const g = f.filter((x) => x.fin === 'ganado');
    console.log(
      `  fase ${fase}: gana ${Math.round((100 * g.length) / f.length)} %, quiebra ${Math.round((100 * f.filter((x) => x.fin === 'quiebra').length) / f.length)} % | si gana: ${media(g, (x) => x.dias).toFixed(1)} días, ${media(g, (x) => x.min).toFixed(0)} min | caja ${Math.round(media(f, (x) => x.caja))} gestionado ${Math.round(media(f, (x) => x.gest))} rep ${media(f, (x) => x.rep).toFixed(0)} cuentas ${media(f, (x) => x.cuentas).toFixed(1)} idos ${media(f, (x) => x.perdidos).toFixed(1)} ventaja ${media(f, (x) => x.ventaja).toFixed(1)}`,
    );
  }
}
