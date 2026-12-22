// MOTOR: reglas del juego y mercado simulado. No toca la pantalla, por eso se puede probar solo.

const A = [
  { n: 'Bitcoin', d: 'Cripto, abierto 24 h', p: 60000, v: 0.0012, h: 1 },
  { n: 'Pixunte', d: 'Tecnología', p: 84, v: 0.0011 },
  { n: 'Galeón', d: 'Supermercados', p: 31, v: 0.0006 },
  { n: 'Kilovento', d: 'Energía', p: 12.5, v: 0.0015 },
];
const U = [
  { k: 'pod', n: 'Cursos y libros', d: '+0,5 de experiencia por segundo', c: 15, g: 1.17, m: 40 },
  { k: 'mon', n: 'Otro monitor', d: 'Duplica lo que ganas al estudiar', c: 90, g: 4, m: 2 },
  {
    k: 'piz',
    n: 'Pizarra de análisis',
    d: 'Muestra la tendencia probable. Acierta el 70 %',
    c: 150,
    g: 1,
    m: 1,
  },
  { k: 'bro', n: 'Mejor bróker', d: 'Reduce tus comisiones a la mitad', c: 220, g: 4, m: 2 },
  {
    k: 'pc',
    n: 'Ordenador más potente',
    d: 'Cada nivel da +50 % de experiencia y mejores precios al operar',
    c: 260,
    g: 2.6,
    m: 3,
  },
];
const CASA = [
  {
    k: 'cafe',
    n: 'Cafetera',
    d: 'Un café por noche: aguantas despierto hasta las 5:00 y cazas noticias de madrugada. Duermes peor',
    c: 25,
  },
  { k: 'silla', n: 'Silla cómoda', d: '+50 % de experiencia al estudiar', c: 30 },
  { k: 'tele', n: 'Televisor', d: 'Las noticias te dicen hacia dónde suelen mover el precio', c: 35 },
  { k: 'lib', n: 'Librería grande', d: 'Tus cursos dan un 25 % más', c: 40 },
  { k: 'cama', n: 'Cama grande', d: 'Descansas mejor: +80 de experiencia al despertar', c: 45 },
];
// [activo, sentido, titular]
const NEWS = [
  [0, 1, 'Un banco permitirá a sus clientes guardar bitcoin'],
  [0, -1, 'Roban fondos de una plataforma de criptomonedas'],
  [0, -1, 'Un país estudia limitar los pagos con criptomonedas'],
  [0, 1, 'Varias tiendas empiezan a aceptar bitcoin'],
  [0, 1, 'Un fondo enorme compra bitcoin'],
  [0, -1, 'Deja de funcionar una gran plataforma de criptomonedas'],
  [1, 1, 'Tres hospitales contratan el programa de Pixunte'],
  [1, -1, 'Un fallo deja sin servicio a los clientes de Pixunte'],
  [1, -1, 'Dimite la directora técnica de Pixunte'],
  [1, 1, 'Pixunte agota las plazas de su nuevo servicio'],
  [2, -1, 'Galeón retira un lote de yogures por un error de etiquetado'],
  [2, 1, 'Galeón abrirá 40 tiendas este año'],
  [2, -1, 'Huelga de transportistas: faltan productos en Galeón'],
  [2, 1, 'Más familias cambian a la marca blanca de Galeón'],
  [3, 1, 'Sube el precio de la luz'],
  [3, -1, 'Un juzgado paraliza el mayor parque de Kilovento'],
  [3, 1, 'Kilovento venderá energía a una red de trenes'],
  [3, -1, 'Semana sin viento ni sol en casi todo el país'],
];
const JOB = 30,
  BOTC = 40,
  WIN = 100,
  REV = 240;
const ADV = [
  { k: 'rosa', n: 'Rosa', d: 'Treinta años en un banco. Habla poco.', c: 9 },
  { k: 'bruno', n: 'Bruno', d: 'Analista por libre. Vive entre gráficos.', c: 6 },
  { k: 'ivan', n: 'Iván', d: 'Famoso en redes. Nunca duda de sí mismo.', c: 3 },
];
// Quién acierta cambia en cada partida: hay que fiarse del historial, no del precio
const advs = () => {
  const q = [0.45, 0.63, 0.82].sort(() => rnd() - 0.5);
  return ADV.map((_, i) => ({ q: q[i], on: 0, nx: 0, ok: 0, tot: 0, tip: null }));
};
let rnd = Math.random;
const gs = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd()),
  pick = (a) => a[Math.floor(rnd() * a.length)],
  avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const nf = (x, d = 2) =>
    new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
      useGrouping: 'always',
    }).format(x),
  eur = (x) => nf(x) + ' €',
  sg = (x) => (Math.abs(x) < 0.005 ? '' : x < 0 ? '−' : '+') + eur(Math.abs(x)),
  pc = (x) => (Math.abs(x) < 0.0005 ? '' : x < 0 ? '−' : '+') + nf(Math.abs(x) * 100, 1) + ' %';
const mod = (S) => S.t % 1440,
  openA = (S, i) => A[i].h || (mod(S) >= 540 && mod(S) < 1050);
function regime(S, i) {
  const a = S.a[i];
  const s = pick([-1, 0, 0, 1]);
  a.dr = A[i].v * 0.18 * s;
  a.m = a.px;
  a.left = 240 + Math.floor(rnd() * 300);
  a.say = rnd() < (S.pal === 2 ? 0.85 : 0.7) ? s : pick([-1, 0, 1].filter((k) => k !== s));
}
function fresh() {
  const S = {
    v: 1,
    t: 510,
    cash: 1000,
    xp: 0,
    rep: 0,
    up: { pod: 0, mon: 0, piz: 0, bro: 0, pc: 0 },
    pub: 0,
    a: A.map((x) => ({ px: x.p, day: x.p, h: [], u: 0, c: 0, sl: 0, tp: 0 })),
    bot: { own: 0, on: 0, a: 0, s: 0, cap: 250, lim: 4, cash: 0, u: 0, st: 0, blk: 0, ops: 0 },
    act: 0,
    r0: 1000,
    h0: 1000,
    peak: 1000,
    seen: 0,
    dd: 0, // minuto del último dilema
    pend: -1, // dilema abierto y sin contestar
    due: null,
    rum: null,
    bad: 0,
    idle: 0,
    log: [],
    secs: 0,
    clk: 0,
    ops: 0,
    dec: 0,
    revs: 0,
    won: 0,
    intro: 0,
    blocks: 0,
    pal: null,
    adv: advs(),
    why: [],
    ins: null,
    duch: 0,
    dn: -1,
    cn: -1,
    casa: { cafe: 0, silla: 0, tele: 0, lib: 0, cama: 0 },
    news: null,
    nn: 555,
    nl: [],
    ext: 0,
    job: 0,
    jobs: 0,
    hon: 6,
    mdd: 0,
    win: 0,
    best: 0,
  };
  S.a.forEach((a, i) => {
    regime(S, i);
    for (let k = 0; k < 240; k++) move(S, i);
    a.k = a.px;
    a.day = a.px;
  });
  return S;
}
function move(S, i) {
  const a = S.a[i],
    x = A[i];
  if (--a.left < 0) regime(S, i);
  a.px *=
    1 +
    a.dr +
    (a.dr ? x.v * gs() : 0.035 * (a.m / a.px - 1) + x.v * 2 * gs()) +
    0.0003 * Math.log(x.p / a.px);
  a.h.push(a.px);
  if (a.h.length > 240) a.h.shift();
}
const fee = (S) => 0.0015 * Math.pow(0.5, S.up.bro),
  slip = (S) => [0.0008, 0.0005, 0.0003, 0.0001][S.up.pc] * (S.bad > 0 ? 3 : 1),
  cut = (S) => 1 - fee(S) - slip(S),
  cutB = (S) => 1 - fee(S) * (S.pal === 1 ? 0.5 : 1) - slip(S);
const botV = (S) => S.bot.cash + S.bot.u * S.a[S.bot.a].px;
const gross = (S) => S.cash + S.a.reduce((s, a) => s + a.u * a.px, 0) + botV(S);
const cli = (S) => (S.due ? S.due.m * (1 + (gross(S) / S.due.g - 1) * (gross(S) > S.due.g ? 0.8 : 1)) : 0);
const net = (S) => gross(S) - cli(S);
const hold = (S) => 1000 * avg(S.a.map((a) => a.px / a.k));
// La noche va de mediodía a mediodía. Pasadas las 12, sin café, rindes la mitad
const night = (S) => Math.floor((S.t - 720) / 1440),
  tired = (S) => mod(S) < 510 && S.t > 1440 && S.cn !== night(S),
  late = (S) => S.t > 1440 && mod(S) < 510 && mod(S) >= (S.cn === night(S) ? 300 : 120);
const base = (S) => hold(S) + S.ext;
const rate = (S) =>
    S.up.pod *
    0.5 *
    (S.casa.lib ? 1.25 : 1) *
    (1 + 0.5 * S.up.pc) *
    (S.idle > 0 ? 0.5 : 1) *
    (tired(S) ? 0.5 : 1),
  click = (S) => (Math.pow(2, S.up.mon) * (tired(S) ? 0.5 : 1) + rate(S) * 0.2) * (S.casa.silla ? 1.5 : 1);
const cost = (S, u) => Math.ceil(u.c * Math.pow(u.g, S.up[u.k])),
  pubC = (S) => Math.ceil(80 * Math.pow(2.3, S.pub));
const addRep = (S, x, w) => {
  S.rep = Math.max(0, Math.min(WIN, S.rep + x));
  if (w) {
    S.why.unshift([x, w]);
    S.why.length = Math.min(7, S.why.length);
  }
};
// Un gasto o un sueldo no es una operación: no cuenta en la revisión
const spend = (S, x) => {
  x = Math.min(x, S.cash);
  // Tampoco es una ganancia ni una pérdida de tu primo: su referencia cambia en la misma proporción
  const antes = gross(S);
  S.cash -= x;
  if (S.due && antes > 0) S.due.g *= gross(S) / antes;
  S.r0 -= x;
  if (S.low != null) S.low -= x;
  S.ext -= x;
  return x;
};
function hire(S, k) {
  const a = S.adv[k];
  if (S.cash < ADV[k].c || a.on > S.t) return 0;
  spend(S, ADV[k].c);
  a.on = S.t + 1440;
  a.nx = S.t + 15 + Math.floor(rnd() * 30);
  return 1;
}
function news(S, say, asleep) {
  const n = S.news;
  if (n && S.t >= n.t) {
    const m = S.a[n.i].px / n.p - 1;
    say(
      'op',
      `Tras la noticia, ${A[n.i].n} se movió ${pc(m)}.${m * n.dir < 0 ? ' El mercado ya se lo esperaba.' : ''}`,
    );
    S.news = null;
    S.nn =
      S.t +
      (mod(S) >= 1200 || mod(S) < 510 ? 15 : 50) +
      Math.floor(rnd() * (mod(S) >= 1200 || mod(S) < 510 ? 45 : 90));
  }
  if (n || asleep || S.t < S.nn) return;
  const L = NEWS.map((x, k) => k).filter((k) => {
    const i = NEWS[k][0];
    return (
      openA(S, i) &&
      (A[i].h || mod(S) < 930) &&
      !S.nl.includes(k) &&
      !S.adv.some((v) => v.tip?.i === i) &&
      !(i === 1 && S.ins) &&
      !(i === 3 && S.rum)
    );
  });
  if (!L.length) {
    S.nl = [];
    S.nn = S.t + 30;
    return;
  }
  const k = pick(L),
    [i, dir, txt] = NEWS[k],
    a = S.a[i],
    real = rnd() < 0.78 ? dir : -dir;
  S.nl.push(k);
  a.dr = A[i].v * 0.4 * real;
  a.left = 110;
  a.px *= 1 + A[i].v * 3 * real;
  a.say = rnd() < (S.pal === 2 ? 0.85 : 0.7) ? real : 0;
  S.news = { i, dir, txt, p: a.px, t: S.t + 110, at: S.t };
  say('news', txt + '.');
}
// Órdenes automáticas: venden solas si se cruza el límite y el mercado está abierto
function orders(S, say) {
  S.a.forEach((a, i) => {
    if (!a.u || !openA(S, i) || !(a.sl || a.tp)) return;
    const g = (a.u * a.px) / a.c - 1;
    if ((a.sl && g <= -a.sl / 100) || (a.tp && g >= a.tp / 100)) {
      const r = sell(S, i);
      say(r > 0 ? 'win' : 'ord', `Orden automática: vendes ${A[i].n} con ${sg(r)}.`);
    }
  });
}
function work(S, say) {
  if (S.job === Math.floor(S.t / 1440) + 1 || mod(S) < 540 || mod(S) > 1200) return 0;
  S.job = Math.floor(S.t / 1440) + 1;
  for (let k = 0; k < 180; k++) step(S, say, 2);
  spend(S, -JOB);
  S.jobs++;
  return 1;
}
function shop(S, k) {
  const c = CASA[k];
  if (S.casa[c.k] || S.cash < c.c) return 0;
  spend(S, c.c);
  S.casa[c.k] = 1;
  return 1;
}
const wake = (S) => {
  let x = (S.casa.cama ? 80 : 0) + (S.duch ? 40 : 0);
  if (S.cn === night(S)) x /= 2;
  S.duch = 0;
  S.xp += x;
  return x;
};
function coffee(S) {
  if (!S.casa.cafe || S.cn === night(S)) return 0;
  S.cn = night(S);
  return 1;
}
function shower(S, say) {
  if (S.dn === night(S)) return 0;
  S.dn = night(S);
  S.duch = 1;
  for (let k = 0; k < 30; k++) step(S, say, 2);
  return 1;
}
// Boletín: cuatro notas de 0 a 10 a partir de lo que has hecho
function report(S) {
  const f = (x) => Math.round(Math.max(0, Math.min(10, x)) * 10) / 10,
    d = Math.max(1, S.t / 1440 - 0.35),
    g = [
      [
        'Riesgo',
        f(10 - S.mdd * 110 - S.blocks * 0.8),
        'Pérdidas bajo control',
        'Arriesgaste más de la cuenta',
      ],
      [
        'Paciencia',
        f(S.ops / d < 2 ? 3 + (S.ops / d) * 2 : 9.5 - Math.max(0, S.ops / d - 5) * 0.5),
        'Operaste lo justo',
        S.ops / d < 2 ? 'Apenas te atreviste a operar' : 'Compraste y vendiste demasiado',
      ],
      ['Honestidad', f(S.hon), 'Jugaste limpio', 'Tomaste algún atajo'],
      [
        'Criterio',
        f(1 + (S.win / Math.max(1, S.revs)) * 9.5),
        'Batiste al mercado a menudo',
        'Comprar y mantener te ganó casi siempre',
      ],
    ],
    m = Math.round((g.reduce((a, x) => a + x[1], 0) / 4) * 10) / 10;
  return {
    g,
    m,
    t: m >= 9 ? 'Sobresaliente' : m >= 7 ? 'Notable' : m >= 6 ? 'Bien' : m >= 5 ? 'Aprobado' : 'A septiembre',
  };
}
function tips(S, say, asleep) {
  S.adv.forEach((v, k) => {
    const n = ADV[k].n,
      p = v.tip;
    if (p) {
      if (S.t >= p.t) {
        const m = S.a[p.i].px / p.p - 1,
          ok = m * p.dir > 0;
        v.tot++;
        if (ok) v.ok++;
        v.tip = null;
        v.nx = S.t + 25 + Math.floor(rnd() * 50);
        say('op', `${n} ${ok ? 'acertó' : 'falló'}: ${A[p.i].n} ${pc(m)}.`);
      }
      return;
    }
    if (asleep || v.on <= S.t || S.t < v.nx) return;
    const c = A.map((_, i) => i).filter(
      (i) => openA(S, i) && (A[i].h || mod(S) < 940) && !S.adv.some((o) => o.tip?.i === i) && S.news?.i !== i,
    );
    if (!c.length) return;
    const i = pick(c),
      dir = rnd() < 0.6 ? 1 : -1,
      a = S.a[i];
    a.dr = A[i].v * 0.45 * dir * (rnd() < v.q ? 1 : -1);
    a.left = 100;
    a.say = rnd() < (S.pal === 2 ? 0.85 : 0.7) ? Math.sign(a.dr) : 0;
    v.tip = { i, dir, p: a.px, t: S.t + 100 };
    say('tip', `${n}: «${dir > 0 ? 'Compra' : 'Vende'} ${A[i].n}, va a ${dir > 0 ? 'subir' : 'bajar'}».`);
  });
}
function buy(S, i, e) {
  e = Math.min(e, S.cash);
  if (e < 1 || !openA(S, i)) return 0;
  const a = S.a[i];
  S.cash -= e;
  a.u += (e * cut(S)) / a.px;
  a.c += e;
  S.act = 1;
  S.ops++;
  return e;
}
function sell(S, i) {
  const a = S.a[i];
  if (!a.u || !openA(S, i)) return null;
  const g = a.u * a.px * cut(S),
    r = g - a.c;
  S.cash += g;
  a.u = 0;
  a.c = 0;
  a.sl = 0; // los límites eran para esta compra
  a.tp = 0;
  S.act = 1;
  S.ops++;
  return r;
}
const STR = [
  (h, p, v) => {
    const d = avg(h.slice(-20)) / avg(h.slice(-110)) - 1;
    return d > v * 4 ? 1 : d < -v * 1.5 ? 0 : p;
  },
  (h, p) => {
    const w = h.slice(-90),
      m = avg(w),
      s = Math.sqrt(avg(w.map((x) => (x - m) ** 2))) || 1,
      z = (h[h.length - 1] - m) / s;
    return z < -2.2 ? 1 : z > 1.3 ? 0 : p;
  },
];
function botOut(S) {
  const b = S.bot;
  if (b.u) {
    b.cash += b.u * S.a[b.a].px * cutB(S);
    b.u = 0;
    b.ops++;
  }
}
function botOn(S) {
  const b = S.bot,
    c = Math.min(b.cap, S.cash);
  if (c < 50) return 0;
  S.cash -= c;
  b.cash = c;
  b.st = c;
  b.on = 1;
  b.blk = 0;
  S.act = 1;
  return 1;
}
function botOff(S) {
  const b = S.bot;
  if (b.u && !openA(S, b.a)) return 0;
  botOut(S);
  S.cash += b.cash;
  b.cash = 0;
  b.on = 0;
  return 1;
}
function review(S, say) {
  const n = net(S),
    r = n / S.r0 - 1,
    h = hold(S) / S.h0 - 1,
    dd = 1 - S.low / S.r0;
  S.mdd = Math.max(S.mdd, dd);
  if (S.act) {
    S.revs++;
    if (r > h) S.win++;
  }
  // Dejar una compra quieta no da fama: solo puntúa si has operado desde la última revisión.
  // Lo que sí cuenta siempre es arriesgar demasiado
  if (!S.act && dd <= 0.08) say('rev', 'Revisión: no has operado, así que nadie habla de ti.');
  else {
    let x = 0,
      m = [];
    if (S.act && dd < 0.03) {
      x += 3;
      m.push('controlas las pérdidas (+3)');
    } else if (dd > 0.08) {
      x -= 6;
      m.push('has arriesgado demasiado (−6)');
    }
    if (S.act && r > h) {
      x += 12;
      m.push('bates a comprar y mantener (+12)');
    }
    addRep(S, x, `Revisión: ${m.join(' y ') || 'ni bien ni mal'}`);
    say(
      'rev',
      `Revisión: tú ${pc(r)}, comprar y mantener ${pc(h)}. ` +
        (m.length ? m.join(' y ') + '.' : 'Sin cambios de reputación.'),
    );
  }
  S.r0 = n;
  S.low = n;
  S.h0 = hold(S);
  S.act = S.bot.on && !S.bot.blk ? 1 : 0; // el bot opera por ti
}
// Tu primo se cansa de esperar: se vende lo que haga falta, empezando por lo que ya se puede vender
const PLAZO = 240;
function cobraPrimo(S, say) {
  const debe = cli(S);
  if (S.bot.on) botOff(S);
  S.a.forEach((_, i) => S.cash < debe && sell(S, i));
  const quedan = S.bot.on || S.a.some((a) => a.u);
  if (S.cash < debe && quedan) return; // lo demás está en una bolsa cerrada: cobrará cuando abra
  const pago = Math.min(debe, S.cash);
  S.cash -= pago;
  S.due = null;
  addRep(S, -15, 'Tu primo tuvo que reclamar su dinero');
  say('rev', `Tu primo se cansa de esperar: vendes para devolverle ${eur(pago)}. Reputación −15.`);
}
function step(S, say, asleep) {
  const was = A.map((_, i) => openA(S, i));
  S.t++;
  A.forEach((x, i) => {
    if (openA(S, i)) {
      if (!was[i]) {
        S.a[i].day = S.a[i].px;
        S.a[i].px *= 1 + x.v * 11 * gs();
      }
      move(S, i);
    }
  });
  if (mod(S) === 0) S.a[0].day = S.a[0].px;
  if (mod(S) === 540) say('bell', 'Abre la bolsa. Los precios pueden saltar respecto a ayer.');
  if (mod(S) === 1050) say('bell', 'Cierra la bolsa. Solo queda Bitcoin hasta las 9:00.');
  if (S.bad > 0) S.bad--;
  if (S.idle > 0) S.idle--;
  const b = S.bot;
  if (b.on && !b.blk && openA(S, b.a)) {
    if (botV(S) / b.st - 1 <= -b.lim / 100) {
      botOut(S);
      b.blk = 1;
      S.blocks = (S.blocks || 0) + 1;
      say('blk', `El bot toca su límite del ${b.lim} % y se bloquea.`);
    } else {
      const p = b.u ? 1 : 0,
        q = STR[b.s](S.a[b.a].h, p, A[b.a].v);
      if (q && !p) {
        b.u = (b.cash * cutB(S)) / S.a[b.a].px;
        b.cash = 0;
        b.ops++;
      } else if (!q && p) botOut(S);
    }
  }
  orders(S, say);
  tips(S, say, asleep);
  news(S, say, asleep);
  if (S.ins) {
    if (!S.ins.up && S.t >= S.ins.t && openA(S, 1)) {
      S.ins.up = 1;
      S.a[1].px *= 1.12;
      S.a[1].h.push(S.a[1].px);
      say('win', 'Pixunte publica sus cuentas y salta un 12 %.');
    }
    if (S.ins.up && S.t >= S.ins.t + 120) {
      if (S.ins.bad) {
        const f = spend(S, 90);
        addRep(S, -25, 'Te investigan por usar información privilegiada');
        say('blk', `El supervisor investiga tu compra: multa de ${eur(f)} y −25 de reputación.`);
      } else say('op', 'Nadie ha preguntado por tu compra de Pixunte. Esta vez.');
      S.ins = null;
    }
  }
  const n = net(S);
  S.low = Math.min(S.low ?? n, n);
  if (S.rum && S.t >= S.rum.t && openA(S, 3)) {
    const up = S.rum.up;
    S.a[3].px *= up ? 1.13 : 0.86;
    S.a[3].h.push(S.a[3].px);
    say(
      up ? 'win' : 'blk',
      up
        ? 'El rumor era cierto: Kilovento salta un 13 %.'
        : 'El rumor era falso: Kilovento se hunde un 14 %.',
    );
    if (S.rum.warn) {
      addRep(S, up ? -4 : 10, 'Tu aviso sobre Kilovento');
      say('rev', up ? 'Avisaste en contra y fallaste (−4).' : 'Tu aviso ahorró dinero a mucha gente (+10).');
    }
    S.rum = null;
  }
  if (S.due && S.t >= S.due.t) {
    const pay = cli(S),
      r = pay / S.due.m - 1;
    if (S.cash >= pay) {
      S.cash -= pay;
      const ok = r > 0,
        bad = r < -0.05;
      addRep(S, ok ? 12 : bad ? -12 : 2, 'El dinero de tu primo');
      say(
        ok ? 'win' : 'rev',
        `Devuelves a tu primo ${eur(pay)} (${pc(r)}). Reputación ${ok ? '+12' : bad ? '−12' : '+2'}.`,
      );
      S.due = null;
    } else if (!S.due.w) {
      S.due.w = 1;
      say(
        'rev',
        `Le debes ${eur(pay)} a tu primo y no tienes efectivo. Vende algo en ${PLAZO / 60} horas o venderá él por ti.`,
      );
    } else if (S.t >= S.due.t + PLAZO) cobraPrimo(S, say);
  }
  if (asleep !== 1 && S.t % REV === 0) review(S, say);
}
const D = [
  {
    t: 600,
    q: 'Tu primo quiere entrar',
    x: 'Te ofrece 500 € ficticios durante 12 horas. Si ganas, te quedas el 20 % de su beneficio.',
    o: [
      [
        'Aceptar el dinero',
        'Tienes más capital, pero si pierde más del 5 %, tu reputación baja 12',
        (S) => {
          S.due = { m: 500, g: gross(S) + 500, t: S.t + 720 };
          S.cash += 500;
        },
      ],
      [
        'Decirle que aún no',
        'Ganas 4 de reputación por prudente',
        (S) => {
          S.hon += 0.5;
          addRep(S, 4, 'Prudente con tu primo');
        },
      ],
    ],
  },
  {
    t: 760,
    q: 'El ordenador se cuelga',
    x: 'La conexión va a tirones justo con el mercado abierto.',
    o: [
      [
        'Repararlo por 45 €',
        'Sigues operando con normalidad',
        (S) => {
          spend(S, 45);
        },
      ],
      [
        'Aguantar así',
        'Durante 8 horas compras y vendes a peor precio',
        (S) => {
          S.bad = 480;
        },
      ],
    ],
  },
  {
    t: 930,
    bolsa: 3, // solo con Kilovento cotizando
    q: 'Un rumor en el foro',
    x: 'Dicen que Kilovento anunciará un contrato enorme antes del cierre. Nadie aporta pruebas.',
    o: [
      [
        'Apostar 200 €',
        'Si es cierto sube con fuerza; si no, se hunde',
        (S) => {
          buy(S, 3, 200);
          S.rum = { t: S.t + 60, up: rnd() < 0.45 };
        },
      ],
      [
        'Publicar un aviso',
        'Si el rumor es falso ganas 10 de reputación; si era cierto, pierdes 4',
        (S) => {
          S.rum = { t: S.t + 60, up: rnd() < 0.45, warn: 1 };
          S.hon += 1.5;
        },
      ],
    ],
  },
  {
    t: 1140,
    q: 'Mañana tienes examen',
    x: 'Tus padres te recuerdan que los 1.000 € venían con una condición: no suspender.',
    o: [
      [
        'Estudiar para el examen',
        'Durante 6 horas ganas la mitad de experiencia pasiva y sumas 8 de reputación',
        (S) => {
          S.hon += 1;
          S.idle = 360;
          addRep(S, 8, 'Estudiar para el examen');
        },
      ],
      [
        'Seguir con el mercado',
        'Ganas 80 de experiencia y pierdes 6 de reputación',
        (S) => {
          S.hon -= 1.5;
          S.xp += 80;
          addRep(S, -6, 'Pasar del examen');
        },
      ],
    ],
  },
  {
    t: 2010,
    bolsa: 1,
    q: 'Un chivatazo de verdad',
    x: 'Un conocido trabaja en Pixunte y te cuenta los resultados antes de que se publiquen. Son muy buenos. Usar información privilegiada es ilegal.',
    o: [
      [
        'Comprar 300 € de Pixunte',
        'Subirá seguro, pero te pueden investigar: multa y −25 de reputación',
        (S) => {
          buy(S, 1, 300);
          S.ins = { t: S.t + 45, bad: rnd() < 0.6 };
          S.hon -= 5;
        },
      ],
      [
        'No usarlo',
        'Ganas 10 de reputación',
        (S) => {
          S.hon += 2.5;
          addRep(S, 10, 'Rechazar información privilegiada');
        },
      ],
    ],
  },
];
// Índice del dilema que toca ahora, o -1. Los de bolsa esperan a que abra, y entre dos hay un respiro
const dilemaListo = (S) => {
  if (S.pend >= 0) return S.pend; // se quedó a medias al recargar
  const d = D[S.seen];
  const listo = d && S.t >= d.t && S.t >= S.dd + 45 && (d.bolsa == null || openA(S, d.bolsa));
  return listo ? S.seen : -1;
};
const PAL = {
  q: '¿Te asocias con alguien?',
  x: 'Ya se habla de ti en clase y dos amigos quieren entrar. Quien elijas vendrá contigo al garaje. Le das 40 € para empezar.',
  o: [
    [
      'Leo, programador',
      'Tu bot paga la mitad de comisiones',
      (S) => {
        S.pal = 1;
        spend(S, 40);
      },
    ],
    [
      'Sara, analista',
      'El pronóstico de la pizarra acierta el 85 %',
      (S) => {
        S.pal = 2;
        spend(S, 40);
      },
    ],
    [
      'Seguir por mi cuenta',
      'Te quedas los 40 € y ganas 6 de reputación',
      (S) => {
        S.pal = 0;
        addRep(S, 6, 'Seguir por tu cuenta');
      },
    ],
  ],
};

// ---------- Motor puro ----------
// La pantalla no cambia el estado: pide una acción y recibe otro estado nuevo, sin tocar el de
// entrada. Así se puede probar, repetir con la misma semilla y, más adelante, llevar a un servidor.
// Los mensajes del motor llegan en una lista ([tipo, texto]) y se apuntan en el registro.
const hora = (S) => Math.floor(mod(S) / 60) + ':' + String(mod(S) % 60).padStart(2, '0');
function anota(S, t) {
  S.log.unshift(`Día ${1 + Math.floor(S.t / 1440)}, ${hora(S)}: ${t}`);
  S.log.length = Math.min(30, S.log.length);
}
const ACCIONES = {
  // El reloj de la partida avanza un minuto; el de verdad suma segundos y experiencia
  // dormido: 1 al dormir de verdad (sin revisión de las 4 horas); true al saltar días en pruebas
  paso: (S, a, say) => step(S, say, a.dormido === 1 || a.dormido === true ? a.dormido : undefined),
  tiempo: (S, a) => {
    S.secs += a.dt;
    S.xp += rate(S) * a.dt;
  },
  estudiar: (S) => {
    const v = click(S);
    S.xp += v;
    S.clk++;
    return v;
  },
  comprar: (S, a) => buy(S, a.activo, a.cuanto),
  vender: (S, a) => sell(S, a.activo),
  limites: (S, a) => {
    S.a[a.activo][a.campo] = a.valor;
    S.dec++;
  },
  contratar: (S, a) => hire(S, a.id) && ++S.dec,
  tienda: (S, a) => shop(S, a.id) && ++S.dec,
  comprarBot: (S) => {
    if (S.xp < BOTC || S.bot.own) return 0;
    S.xp -= BOTC;
    S.bot.own = 1;
    return 1;
  },
  ajustarBot: (S, a) => {
    S.bot[a.campo] = a.valor;
    S.dec++;
  },
  // Enciende o apaga el bot. Devuelve qué pasó y, al apagar, lo ganado en la tanda
  bot: (S) => {
    S.dec++;
    if (S.bot.on) {
      const r = botV(S) - S.bot.st;
      return { apagado: true, ok: botOff(S), r };
    }
    return { apagado: false, ok: botOn(S) };
  },
  // Antes de dormir: el bot pasa la noche en Bitcoin
  botNoche: (S) => {
    if (S.bot.on && !botOff(S)) return 'igual';
    S.bot.a = 0;
    if (!botOn(S)) return 'sinEfectivo';
    S.dec++;
    return 'encendido';
  },
  mejorar: (S, a) => {
    const u = U[a.id];
    const c = cost(S, u);
    if (S.xp < c || S.up[u.k] >= u.m) return 0;
    S.xp -= c;
    S.up[u.k]++;
    return 1;
  },
  publicar: (S) => {
    const c = pubC(S);
    if (S.xp < c) return 0;
    S.xp -= c;
    S.pub++;
    addRep(S, 4, 'Publicar un análisis');
    return 1;
  },
  trabajar: (S, a, say) => work(S, say) && ++S.dec,
  ducha: (S, a, say) => {
    shower(S, say);
    S.dec++;
  },
  cafe: (S) => coffee(S) && ++S.dec,
  // Duerme hasta las 8:30: se despierta, descansa y pasa la revisión
  dormir: (S, a, say) => {
    do step(S, say, 1);
    while (mod(S) !== 510);
    const x = wake(S);
    review(S, say);
    return x;
  },
  abreDilema: (S) => {
    if (S.pend >= 0) return; // ya estaba abierto
    S.pend = S.seen;
    S.seen++;
    S.dd = S.t;
  },
  decidir: (S, a) => {
    const d = a.dilema === 'socio' ? PAL : D[a.dilema];
    d.o[a.opcion][2](S);
    if (a.dilema !== 'socio') S.pend = -1;
    S.dec++;
  },
  ganar: (S) => {
    if (S.won || S.rep < WIN) return 0;
    S.won = 1;
    return 1;
  },
  nota: (S) => {
    S.notaFinal = report(S).m;
    return S.notaFinal;
  },
  introVista: (S) => {
    S.intro = 1;
  },
  sello: (S, a) => {
    S.at = a.cuando;
  },
  // Al volver tras un rato fuera, los cursos han rendido algo
  vuelta: (S, a) => {
    const x = rate(S) * a.fuera * 0.05;
    if (a.fuera <= 120 || x < 1) return 0;
    S.xp += x;
    return x;
  },
  anota: (S, a) => anota(S, a.texto),
};
const entero = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
const positivo = (x, max = Infinity) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max;
// Qué valores admite cada ajuste del bot: mercado, estrategia, dinero y límite de pérdida
const CAMPOS_BOT = {
  a: (v) => entero(v, A.length),
  s: (v) => entero(v, STR.length),
  cap: (v) => positivo(v, 1e6),
  lim: (v) => positivo(v, 100),
};
// Lo que no encaja se rechaza antes de tocar nada
const REVISA = {
  tiempo: (S, a) => positivo(a.dt, 10),
  comprar: (S, a) => entero(a.activo, A.length) && positivo(a.cuanto) && a.cuanto > 0,
  vender: (S, a) => entero(a.activo, A.length),
  limites: (S, a) => entero(a.activo, A.length) && ['sl', 'tp'].includes(a.campo) && positivo(a.valor, 100),
  contratar: (S, a) => entero(a.id, ADV.length),
  tienda: (S, a) => entero(a.id, CASA.length),
  ajustarBot: (S, a) => Object.hasOwn(CAMPOS_BOT, a.campo) && CAMPOS_BOT[a.campo](a.valor),
  mejorar: (S, a) => entero(a.id, U.length),
  decidir: (S, a) => {
    const d = a.dilema === 'socio' ? PAL : D[a.dilema];
    return !!d && entero(a.opcion, d.o.length);
  },
  sello: (S, a) => positivo(a.cuando),
  vuelta: (S, a) => positivo(a.fuera, 28800),
  anota: (S, a) => typeof a.texto === 'string' && a.texto.length <= 600,
};
function aplica(S, accion, { azar, callado = false } = {}) {
  const hacer = accion && Object.hasOwn(ACCIONES, accion.tipo) && ACCIONES[accion.tipo];
  if (!hacer) return { estado: S, mensajes: [], error: 'Acción desconocida' };
  if (Object.hasOwn(REVISA, accion.tipo) && !REVISA[accion.tipo](S, accion))
    return { estado: S, mensajes: [], error: 'Acción no válida' };
  const estado = structuredClone(S);
  const mensajes = [];
  const antes = rnd;
  if (azar) rnd = azar;
  try {
    const valor = hacer(estado, accion, (k, t) => {
      mensajes.push([k, t]);
      if (!callado) anota(estado, t); // aquí, para que lleve la hora en que pasó
    });
    return { estado, mensajes, valor };
  } finally {
    rnd = antes;
  }
}
// Una partida guardada se completa con lo que falte y se limpia de lo que no debe estar
function carga(guardada) {
  const S = { ...fresh(), ...structuredClone(guardada) };
  S.log = S.log
    .filter((x) => typeof x === 'string')
    .slice(0, 30)
    .map((t) => t.replace(/Norvia/g, 'Pixunte').replace(/Solaria/g, 'Kilovento'));
  S.why = S.why.filter((x) => Array.isArray(x) && typeof x[0] === 'number' && typeof x[1] === 'string');
  S.nl = S.nl.filter((x) => Number.isInteger(x)); // índices de NEWS
  S.up = { ...fresh().up, ...S.up };
  S.casa = { ...fresh().casa, ...S.casa };
  if (!D[S.pend]) S.pend = -1;
  if (guardada.nn == null) S.nn = S.t + 20;
  return S;
}
const Habitacion = { aplica, carga, acciones: Object.keys(ACCIONES) };
