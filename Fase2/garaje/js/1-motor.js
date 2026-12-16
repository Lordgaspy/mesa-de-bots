// MOTOR: reglas del garaje. No toca la pantalla, por eso se puede probar solo.
// El estado completo de la partida es el objeto E.

// ---------- Datos ----------
const MERCADOS = [
  { n: 'Bitcoin', d: 'Cripto, abierto 24 h', p: 60000, v: 0.0012, siempre: true },
  { n: 'Pixunte', d: 'Tecnología', p: 84, v: 0.0011 },
  { n: 'Galeón', d: 'Supermercados', p: 31, v: 0.0007 },
  { n: 'Kilovento', d: 'Energía', p: 12.5, v: 0.0014 },
];

// fija: euros al día por cuidar su dinero, mientras no se pase su límite de pérdida.
// exito: parte de lo que ganes por encima de su mejor marca.
// max: pérdida diaria que tolera (%). min: ganancia diaria que espera (%).
const CLIENTES = [
  {
    k: 'carmen',
    fija: 8,
    exito: 0.12,
    n: 'Carmen',
    d: 'Profesora jubilada',
    cap: 3000,
    max: 2,
    min: 0.3,
    frase: 'Son mis ahorros de toda la vida. Prefiero ganar poco a llevarme un susto.',
  },
  {
    k: 'hugo',
    fija: 1,
    exito: 0.35,
    n: 'Hugo',
    d: 'Streamer de 24 años',
    cap: 2500,
    max: 8,
    min: 1.2,
    frase: 'Yo quiero que esto suba ya. Si me aburro, me lo llevo.',
  },
  {
    k: 'paco',
    fija: 6,
    exito: 0.2,
    n: 'Paco',
    d: 'Tiene una panadería',
    cap: 5000,
    max: 4,
    min: 0.5,
    regla: 'calma',
    frase: 'Pocas operaciones y bien pensadas. No me marees.',
  },
  {
    k: 'ines',
    fija: 10,
    exito: 0.15,
    n: 'Inés',
    d: 'Dueña de una clínica dental',
    cap: 9000,
    max: 2.5,
    min: 0.5,
    regla: 'sincripto',
    frase: 'De criptomonedas, nada. Y quiero ver resultados.',
  },
  {
    k: 'tomas',
    fija: 4,
    exito: 0.25,
    n: 'Tomás',
    d: 'Taxista',
    cap: 3500,
    max: 5,
    min: 0.7,
    frase: 'Me ha hablado de ti un pasajero. Probemos.',
  },
  {
    k: 'marta',
    fija: 8,
    exito: 0.18,
    n: 'Marta',
    d: 'Arquitecta',
    cap: 7000,
    max: 3,
    min: 0.6,
    regla: 'calma',
    frase: 'Me gusta la gente ordenada. Enséñame cómo trabajas.',
  },
];
const REGLAS = { calma: 'No quiere más de 6 operaciones al día', sincripto: 'No quiere criptomonedas' };
const MAX_OPS = 6;

const SOCIOS = {
  leo: { n: 'Leo', d: 'Programador. Tus bots pagan la mitad de comisiones.', acierto: 0.68 },
  sara: { n: 'Sara', d: 'Analista. Reacciona a las noticias antes que nadie.', acierto: 0.8 },
};

const MEJORAS_XP = [
  { k: 'curso', n: 'Formar a tu socio', d: 'Acierta un poco más', c: 120, g: 1.9, m: 3 },
  { k: 'rutina', n: 'Organizar el trabajo', d: '+0,8 de experiencia por segundo', c: 60, g: 1.6, m: 6 },
  {
    k: 'pizarra',
    n: 'Análisis avanzado',
    d: 'El pronóstico acierta el 85 %, no el 70 %',
    c: 200,
    g: 1,
    m: 1,
  },
  { k: 'tarifa', n: 'Negociar con el bróker', d: 'Reduce las comisiones a la mitad', c: 260, g: 3, m: 2 },
];
const MEJORAS_EUR = [
  { k: 'calor', n: 'Calefactor', d: 'Tu socio se cansa menos', c: 45 },
  { k: 'sofa', n: 'Sofá', d: 'Tu socio descansa mejor al cerrar', c: 60 },
  { k: 'fibra', n: 'Fibra', d: 'Mejores precios al operar', c: 70 },
  { k: 'neon', n: 'Rótulo de neón', d: 'Los clientes nuevos llegan con +10 de confianza', c: 80 },
  { k: 'bot2', n: 'Segundo bot', d: 'Puede llevar a otro cliente', c: 90 },
];

// [mercado, sentido, titular]
const NOTICIAS = [
  [0, 1, 'Un fondo enorme compra bitcoin'],
  [0, -1, 'Deja de funcionar una gran plataforma de criptomonedas'],
  [0, 1, 'Varias tiendas empiezan a aceptar bitcoin'],
  [0, -1, 'Un país estudia limitar los pagos con criptomonedas'],
  [1, 1, 'Tres hospitales contratan el programa de Pixunte'],
  [1, -1, 'Un fallo deja sin servicio a los clientes de Pixunte'],
  [1, 1, 'Pixunte agota las plazas de su nuevo servicio'],
  [1, -1, 'Dimite la directora técnica de Pixunte'],
  [2, 1, 'Galeón abrirá 40 tiendas este año'],
  [2, -1, 'Huelga de transportistas: faltan productos en Galeón'],
  [2, 1, 'Más familias cambian a la marca blanca de Galeón'],
  [2, -1, 'Galeón retira un lote de yogures por un error de etiquetado'],
  [3, 1, 'Sube el precio de la luz'],
  [3, -1, 'Un juzgado paraliza el mayor parque de Kilovento'],
  [3, 1, 'Kilovento venderá energía a una red de trenes'],
  [3, -1, 'Semana sin viento ni sol en casi todo el país'],
];

const ALQUILER = 25;
const LUZ = 10;
const META_CAJA = ALQUILER * 30;
const META_CONTENTOS = 3;
const CONTENTO = 70;
const APERTURA = 510; // 8:30
const CIERRE = 1200; // 20:00
const PRESTAMO = 250;
const RIESGO = [0.35, 0.65, 1]; // parte del dinero que se invierte

// ---------- Utilidades ----------
let azar = Math.random;
const campana = () => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(6.283185 * azar());
const elige = (lista) => lista[Math.floor(azar() * lista.length)];
const media = (lista) => lista.reduce((a, b) => a + b, 0) / lista.length;
const entre = (x, min, max) => Math.min(max, Math.max(min, x));
const num = (x, d = 2) =>
  new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
    useGrouping: 'always',
  }).format(x);
const eur = (x, d = 2) => num(x, d) + ' €';
const conSigno = (x, d = 2) => (Math.abs(x) < 0.005 ? '' : x < 0 ? '−' : '+') + eur(Math.abs(x), d);
const pct = (x) => (Math.abs(x) < 0.0005 ? '' : x < 0 ? '−' : '+') + num(Math.abs(x) * 100, 1) + ' %';

// ---------- Tiempo ----------
const minuto = (E) => E.t % 1440;
const bolsaAbierta = (E) => minuto(E) >= 540 && minuto(E) < 1050;
const abierto = (E, i) => !!MERCADOS[i].siempre || bolsaAbierta(E);

// ---------- Partida nueva ----------
// previa: lo que traes de la habitación (puede faltar)
function nuevaPartida(previa = {}) {
  const casa = previa.casa || {};
  const vendido = (casa.cama ? 20 : 0) + (casa.lib ? 20 : 0);
  const E = {
    v: 1,
    t: APERTURA,
    dia: 1,
    // La fianza y las mesas se llevan casi todo: lo que ganaste de más lo conservas
    caja: Math.round(entre(280 + ((previa.dinero ?? 1000) - 1000), 200, 600) + vendido),
    deuda: 0,
    impagos: 0,
    xp: 0,
    nota: previa.nota ?? 0,
    casa: { silla: casa.silla || 0, tele: casa.tele || 0, cafe: casa.cafe || 0 },
    m: MERCADOS.map((x) => ({ px: x.p, ayer: x.p, h: [], dr: 0, quedan: 0, ancla: x.p, dice: 0 })),
    cl: [],
    vistos: 0,
    visita: { k: 'carmen', t: APERTURA + 12 },
    cola: [], // cosas que la pantalla debe preguntar
    socio: previa.socio ? { k: previa.socio, ani: 85, libre: 0, sueldo: 18 } : null,
    bots: [
      { m: 0, s: 0 },
      { m: 3, s: 1 },
    ],
    mej: { curso: 0, rutina: 0, pizarra: 0, tarifa: 0, calor: 0, sofa: 0, fibra: 0, neon: 0, bot2: 0 },
    noticia: null,
    proxNoticia: APERTURA + 50,
    usadas: [],
    ingresos: 0,
    log: [],
    secs: 0,
    clics: 0,
    dec: 0,
    idos: 0,
    llamadas: 0,
    fin: '',
    intro: 0,
  };
  E.m.forEach((_, i) => {
    tendencia(E, i);
    for (let k = 0; k < 240; k++) mueve(E, i);
    E.m[i].ayer = E.m[i].px;
  });
  return E;
}

// ---------- Mercado simulado ----------
const aciertoPizarra = (E) => (E.mej.pizarra ? 0.85 : 0.7);
function pronostica(E, real) {
  return azar() < aciertoPizarra(E) ? real : elige([-1, 0, 1].filter((x) => x !== real));
}
function tendencia(E, i) {
  const a = E.m[i];
  const s = elige([-1, 0, 0, 1]);
  a.dr = MERCADOS[i].v * 0.18 * s;
  a.ancla = a.px;
  a.quedan = 240 + Math.floor(azar() * 300);
  a.dice = pronostica(E, s);
}
function mueve(E, i) {
  const a = E.m[i];
  const x = MERCADOS[i];
  if (--a.quedan < 0) tendencia(E, i);
  const paso = a.dr ? a.dr + x.v * campana() : 0.035 * (a.ancla / a.px - 1) + x.v * 2 * campana();
  a.px *= 1 + paso + 0.0003 * Math.log(x.p / a.px);
  a.h.push(a.px);
  if (a.h.length > 240) a.h.shift();
}
function noticias(E, di) {
  const n = E.noticia;
  if (n && E.t >= n.fin) {
    const m = E.m[n.i].px / n.p - 1;
    di(
      'op',
      `Tras la noticia, ${MERCADOS[n.i].n} se movió ${pct(m)}.${m * n.dir < 0 ? ' El mercado ya se lo esperaba.' : ''}`,
    );
    E.noticia = null;
    E.proxNoticia = E.t + 40 + Math.floor(azar() * 80);
  }
  if (E.noticia || E.t < E.proxNoticia || minuto(E) > 1090) return;
  const libres = NOTICIAS.map((_, k) => k).filter((k) => {
    const i = NOTICIAS[k][0];
    return abierto(E, i) && (MERCADOS[i].siempre || minuto(E) < 930) && !E.usadas.includes(k);
  });
  if (!libres.length) {
    E.usadas = [];
    E.proxNoticia = E.t + 30;
    return;
  }
  const k = elige(libres);
  const [i, dir, txt] = NOTICIAS[k];
  const a = E.m[i];
  const real = azar() < 0.78 ? dir : -dir;
  E.usadas.push(k);
  a.dr = MERCADOS[i].v * 0.4 * real;
  a.quedan = 110;
  a.px *= 1 + MERCADOS[i].v * 3 * real;
  a.dice = azar() < aciertoPizarra(E) ? real : 0;
  E.noticia = { i, dir, txt, p: a.px, fin: E.t + 110, desde: E.t };
  if (E.socio?.k === 'sara') E.cl.forEach((c) => c.quien === 'socio' && (c.prox = E.t + 3));
  di('news', txt + '.');
}

// ---------- Cuentas de los clientes ----------
const ficha = (k) => CLIENTES.find((c) => c.k === k);
const valor = (E, c) => c.cash + c.u.reduce((s, u, i) => s + u * E.m[i].px, 0);
const hoy = (E, c) => valor(E, c) / c.base - 1;
function coste(E, c) {
  const bot = c && c.quien.startsWith('bot') && E.socio?.k === 'leo';
  return 0.0015 * Math.pow(0.5, E.mej.tarifa) * (bot ? 0.5 : 1) + (E.mej.fibra ? 0.0003 : 0.0008);
}
function comprar(E, c, i, dinero) {
  dinero = Math.min(dinero, c.cash);
  if (dinero < 1 || !abierto(E, i)) return 0;
  c.cash -= dinero;
  c.u[i] += (dinero * (1 - coste(E, c))) / E.m[i].px;
  c.c[i] += dinero;
  c.ops++;
  if (i === 0 && ficha(c.k).regla === 'sincripto') c.rota = 1;
  if (c.ops > MAX_OPS && ficha(c.k).regla === 'calma') c.rota = 1;
  return dinero;
}
function vender(E, c, i) {
  if (!c.u[i] || !abierto(E, i)) return null;
  const cobro = c.u[i] * E.m[i].px * (1 - coste(E, c));
  const ganado = cobro - c.c[i];
  c.cash += cobro;
  c.u[i] = 0;
  c.c[i] = 0;
  c.ops++;
  if (c.ops > MAX_OPS && ficha(c.k).regla === 'calma') c.rota = 1;
  return ganado;
}
function venderTodo(E, c) {
  c.u.forEach((_, i) => vender(E, c, i));
}
function firmar(E, k, caro) {
  const f = ficha(k);
  const extra = (E.mej.neon ? 10 : 0) + (k === 'carmen' && E.nota >= 7 ? 15 : 0) - (caro ? 12 : 0);
  E.cl.push({
    k,
    exito: f.exito * (caro ? 1.5 : 1),
    fija: f.fija,
    cash: f.cap,
    u: [0, 0, 0, 0],
    c: [0, 0, 0, 0],
    base: f.cap,
    techo: f.cap,
    conf: 45 + extra,
    quien: 'tu',
    riesgo: 1,
    ops: 0,
    rota: 0,
    aviso: 0,
    prox: 0,
    mas: 0,
    dias: 0,
  });
}

// ---------- Quién lleva cada cuenta ----------
const deSocio = (E) => E.cl.filter((c) => c.quien === 'socio');
const acierto = (E) => {
  const p = SOCIOS[E.socio.k].acierto + 0.04 * E.mej.curso;
  return 0.4 + (p - 0.4) * Math.min(1, E.socio.ani / 55); // cansado, acierta como al azar
};
// Devuelve '' si se puede, o el motivo por el que no
function asignar(E, c, quien) {
  if (quien === c.quien) return '';
  if (quien === 'socio') {
    if (!E.socio) return 'Todavía no tienes socio.';
    if (deSocio(E).length >= 2) return `${SOCIOS[E.socio.k].n} ya lleva dos cuentas.`;
  }
  if (quien === 'bot2' && !E.mej.bot2) return 'Necesitas el segundo bot.';
  if (quien.startsWith('bot') && E.cl.some((x) => x.quien === quien))
    return 'Ese bot ya lleva a otro cliente.';
  c.quien = quien;
  c.prox = E.t + 2;
  return '';
}
const ESTRATEGIAS = [
  // Tendencia: sigue el movimiento
  (h, dentro, v) => {
    const d = media(h.slice(-20)) / media(h.slice(-110)) - 1;
    return d > v * 4 ? 1 : d < -v * 1.5 ? 0 : dentro;
  },
  // Rebote: compra lo que acaba de caer
  (h, dentro) => {
    const w = h.slice(-90);
    const m = media(w);
    const s = Math.sqrt(media(w.map((x) => (x - m) ** 2))) || 1;
    const z = (h[h.length - 1] - m) / s;
    return z < -2.2 ? 1 : z > 1.3 ? 0 : dentro;
  },
];
function trabajaBot(E, c) {
  const b = E.bots[c.quien === 'bot2' ? 1 : 0];
  c.u.forEach((u, i) => u && i !== b.m && vender(E, c, i));
  if (!abierto(E, b.m)) return;
  const dentro = c.u[b.m] ? 1 : 0;
  const opina = ESTRATEGIAS[b.s](E.m[b.m].h, dentro, MERCADOS[b.m].v);
  if (opina && !dentro) comprar(E, c, b.m, valor(E, c) * RIESGO[c.riesgo]);
  else if (!opina && dentro) vender(E, c, b.m);
}
function trabajaSocio(E, c) {
  if (E.t < c.prox) return;
  const tranquilo = ficha(c.k).regla === 'calma';
  c.prox = E.t + (tranquilo ? 150 : 70) + Math.floor(azar() * 60);
  if (tranquilo && c.ops >= MAX_OPS - 1) return;
  const puede = MERCADOS.map((_, i) => i).filter(
    (i) => abierto(E, i) && !(i === 0 && ficha(c.k).regla === 'sincripto'),
  );
  if (!puede.length) return;
  const mejor = puede.reduce((a, b) => (E.m[b].dr > E.m[a].dr ? b : a));
  const objetivo = azar() < acierto(E) ? (E.m[mejor].dr > 0 ? mejor : -1) : elige([...puede, -1]);
  c.u.forEach((u, i) => u && i !== objetivo && vender(E, c, i));
  if (objetivo >= 0 && !c.u[objetivo]) comprar(E, c, objetivo, valor(E, c) * RIESGO[c.riesgo]);
}

// ---------- Un minuto de juego ----------
function avanza(E, di = () => {}, noche = false) {
  const antes = MERCADOS.map((_, i) => abierto(E, i));
  E.t++;
  MERCADOS.forEach((x, i) => {
    if (!abierto(E, i)) return;
    if (!antes[i]) {
      E.m[i].ayer = E.m[i].px;
      E.m[i].px *= 1 + x.v * 9 * campana(); // la bolsa abre con un salto
    }
    mueve(E, i);
  });
  if (minuto(E) === 0) E.m[0].ayer = E.m[0].px;
  if (!noche) {
    if (minuto(E) === 540) di('bell', 'Abre la bolsa.');
    if (minuto(E) === 1050) di('bell', 'Cierra la bolsa. Ya puedes cerrar el día.');
    noticias(E, di);
  }
  for (const c of E.cl) {
    if (c.quien.startsWith('bot')) trabajaBot(E, c);
    else if (c.quien === 'socio' && !noche && !E.socio.libre) trabajaSocio(E, c);
    if (!noche && !c.aviso && hoy(E, c) * 100 <= -ficha(c.k).max) {
      c.aviso = 1;
      E.cola.push({ tipo: 'llama', k: c.k });
    }
  }
  if (noche) return;
  if (E.socio && !E.socio.libre) {
    const carga = [0.008, 0.02, 0.05][deSocio(E).length];
    E.socio.ani = entre(E.socio.ani - carga * (E.mej.calor ? 0.7 : 1) * (E.casa.cafe ? 0.85 : 1), 0, 100);
    if (E.socio.ani < 25 && !E.socio.queja) {
      E.socio.queja = 1;
      E.cola.push({ tipo: 'queja' });
    }
  }
  if (E.visita && E.t >= E.visita.t) {
    E.cola.push({ tipo: 'visita', k: E.visita.k });
    E.vistos++;
    E.visita = null;
  }
}

// ---------- Cierre del día ----------
const gastos = (E) => ALQUILER + LUZ + (E.socio ? E.socio.sueldo : 0);
const contentos = (E) => E.cl.filter((c) => c.conf >= CONTENTO).length;
const diasDeCaja = (E) => Math.max(0, Math.floor(E.caja / gastos(E)));
function cierraDia(E) {
  const filas = E.cl.map((c) => {
    const f = ficha(c.k);
    const v = valor(E, c);
    const r = v / c.base - 1;
    const p = r * 100;
    // Solo se cobra por superar el máximo anterior: no se cobra dos veces la misma subida
    const cobro = c.exito * Math.max(0, v - c.techo);
    const queda = 1 - cobro / v;
    c.cash *= queda;
    c.u = c.u.map((u) => u * queda);
    c.techo = Math.max(c.techo, v - cobro);
    const parado = !c.ops && !c.u.some(Boolean);
    // Si lo lleva otro y no encontró dónde entrar, el cliente lo entiende
    let d = parado ? (c.quien === 'tu' ? -6 : 0) : p <= -f.max ? -18 : p < -0.05 ? -5 : p >= f.min ? 12 : 4;
    if (c.rota) d -= 10;
    const antes = c.conf;
    c.conf = entre(c.conf + d, 0, 100);
    c.dias++;
    const fija = p <= -f.max ? 0 : c.fija;
    E.caja += cobro + fija;
    E.ingresos += cobro + fija;
    const fila = {
      k: c.k,
      r,
      cobro,
      fija,
      d: Math.round(c.conf - antes),
      conf: c.conf,
      rota: c.rota,
      parado,
      mas: 0,
      seva: c.conf <= 10,
    };
    if (c.conf >= 80 && !c.mas) {
      c.mas = 1;
      fila.mas = f.cap / 2;
      c.cash += fila.mas;
      c.techo += fila.mas;
      c.fija = Math.round(c.fija * 1.5);
    }
    return fila;
  });
  E.idos += filas.filter((f) => f.seva).length;
  E.cl = E.cl.filter((c) => c.conf > 10);
  const g = gastos(E);
  E.caja -= g;
  let aviso = '';
  if (E.deuda && E.caja > E.deuda + 250) {
    E.caja -= E.deuda;
    E.deuda = 0;
    aviso = 'pagada';
  }
  if (E.caja < 0) {
    if (E.impagos) E.fin = 'quiebra';
    else {
      E.impagos = 1;
      E.deuda = PRESTAMO;
      E.caja += PRESTAMO;
      aviso = 'prestamo';
    }
  } else if (!E.fin && contentos(E) >= META_CONTENTOS && E.caja - E.deuda >= META_CAJA) E.fin = 'ganado';
  return { filas, gastos: g, aviso };
}
function pasaNoche(E) {
  E.cl.forEach((c) => Object.assign(c, { base: valor(E, c), ops: 0, rota: 0, aviso: 0 }));
  do avanza(E, undefined, true);
  while (minuto(E) !== APERTURA);
  E.dia++;
  E.cola = [];
  E.noticia = null;
  E.proxNoticia = E.t + 40 + Math.floor(azar() * 40);
  if (E.socio) {
    E.socio.ani = entre(E.socio.ani + 14 + (E.mej.sofa ? 10 : 0), 0, 100);
    E.socio.libre = 0;
    E.socio.queja = 0;
  }
  if (E.cl.length < 4 && E.vistos < CLIENTES.length)
    E.visita = { k: CLIENTES[E.vistos].k, t: E.t + 60 + Math.floor(azar() * 120) };
}

// ---------- Mejoras y equipo ----------
const ritmo = (E) => 1 + 0.8 * E.mej.rutina;
const porClic = (E) => (1 + ritmo(E) * 0.3) * (E.casa.silla ? 1.5 : 1);
const precioXp = (E, m) => Math.ceil(m.c * Math.pow(m.g, E.mej[m.k]));
function mejoraXp(E, m) {
  const c = precioXp(E, m);
  if (E.xp < c || E.mej[m.k] >= m.m) return false;
  E.xp -= c;
  E.mej[m.k]++;
  return true;
}
function mejoraEur(E, m) {
  if (E.caja < m.c || E.mej[m.k]) return false;
  E.caja -= m.c;
  E.mej[m.k] = 1;
  return true;
}
const contratar = (E, k) => (E.socio = { k, ani: 85, libre: 0, sueldo: 26 }); // si no vino contigo, cobra más

// Respuestas a los problemas del día
function atiendeLlamada(E, k, opcion) {
  const c = E.cl.find((x) => x.k === k);
  if (!c) return '';
  E.llamadas++;
  if (opcion === 0) {
    venderTodo(E, c);
    c.quien = 'tu';
    c.conf = entre(c.conf - 3, 0, 100);
    return `Vendes lo que se puede de ${ficha(k).n}. Ahora su cuenta la llevas tú.`;
  }
  if (opcion === 1) {
    for (let i = 0; i < 30; i++) avanza(E);
    return `${ficha(k).n} agradece que se lo expliques con calma.`;
  }
  c.conf = entre(c.conf - 10, 0, 100);
  return `${ficha(k).n} cuelga molesto: −10 de confianza.`;
}
function atiendeQueja(E, opcion) {
  const s = E.socio;
  if (opcion === 0) {
    s.libre = 1;
    s.ani = entre(s.ani + 35, 0, 100);
  } else if (opcion === 1 && E.caja >= 25) {
    E.caja -= 25;
    s.ani = entre(s.ani + 22, 0, 100);
  } else s.ani = entre(s.ani - 10, 0, 100);
}
