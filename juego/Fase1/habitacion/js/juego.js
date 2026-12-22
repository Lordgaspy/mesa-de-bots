// JUEGO: une motor, escena y sonido con los botones, los menús y la partida guardada.

const Snd = creaSonido();
{
  const $ = (i) => document.getElementById(i),
    set = (i, t) => {
      const e = $(i);
      if (e.textContent !== t) e.textContent = t;
    },
    cls = (i, x) => {
      $(i).className = x < 0 ? 'neg' : 'pos';
    };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let fuera = 0,
    S,
    sel = 0,
    amt = 100,
    tab = 0,
    sp = 1,
    last = Date.now(),
    acc = 0,
    busy = false,
    saved = 0;
  // El estado solo cambia a través del motor: cada acción devuelve una partida nueva
  const haz = (tipo, datos = {}) => {
    const r = Habitacion.aplica(S, { tipo, ...datos });
    if (r.error) return null;
    S = r.estado;
    r.mensajes.forEach(([k, t]) => efectos(k, t));
    return r.valor;
  };
  // Lo que dice la pantalla también queda apuntado en la partida
  const say = (k, t) => {
    S = Habitacion.aplica(S, { tipo: 'anota', texto: t }).estado;
    efectos(k, t);
  };
  const efectos = (k, t) => {
    drawLog();
    if (k === 'win') Room.mood('win');
    if (k === 'blk') Room.mood('sad');
    if (k === 'tip' || k === 'news') {
      Room.ring();
      toast(t, k === 'tip' ? 4 : 0);
    }
    Snd.play(k);
  };
  let tt;
  let ttab = 4;
  const toast = (t, b) => {
    ttab = b;
    set('toast', t);
    $('toast').hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => ($('toast').hidden = true), 9000);
  };
  $('toast').onclick = () => {
    $('toast').hidden = true;
    tab = ttab;
    if (!ttab && S.news) sel = S.news.i;
    $('body').scrollTop = 0;
    draw();
  };
  const hm = () => {
    const m = mod(S);
    return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  };
  function drawLog() {
    $('log').replaceChildren(
      ...(S.log.length ? S.log : ['Aquí se apunta todo lo que pasa.']).map((t) => {
        const l = document.createElement('li');
        l.textContent = t;
        return l;
      }),
    );
  }
  // Interfaz fija: se crea una vez
  [100, 250, 500, 0].forEach((v) => {
    const b = document.createElement('button');
    b.textContent = v ? v + ' €' : 'Todo';
    b.onclick = () => {
      amt = v;
      draw();
    };
    b.dataset.v = v;
    $('seg').append(b);
  });
  $('assets').innerHTML = A.map(
    (x, i) =>
      `<div class="card asset" id="as${i}"><div class="row"><div><h3><button id="an${i}" aria-label="Ver ${x.n} en el monitor">${x.n}</button> <span class="pron" id="aq${i}" hidden></span></h3><p id="ad${i}">${x.d}</p></div><div class="price"><span id="ap${i}"></span><small id="ac${i}"></small></div></div><p id="ah${i}"></p><div class="act"><button class="gold" id="ab${i}">Comprar</button><button id="av${i}">Vender todo</button></div><div class="act" id="ao${i}"><label>Vender si cae<select id="al${i}"><option value="0">Nunca</option><option value="2">2 %</option><option value="4">4 %</option><option value="7">7 %</option></select></label><label>Vender si sube<select id="at${i}"><option value="0">Nunca</option><option value="3">3 %</option><option value="6">6 %</option><option value="10">10 %</option></select></label></div></div>`,
  ).join('');
  $('ba').innerHTML = A.map((x, i) => `<option value="${i}">${x.n}</option>`).join('');
  $('ups').innerHTML =
    '<h2 class="px" style="font-size:22px;margin:4px 0 8px">Con experiencia</h2>' +
    U.map(
      (u, i) =>
        `<div class="card row"><div><h3>${u.n} <span id="un${i}"></span></h3><p>${u.d}</p></div><button class="gold" id="ub${i}" style="flex:none;min-width:92px"></button></div>`,
    ).join('') +
    `<div class="card row"><div><h3>Publicar un análisis</h3><p>+4 de reputación</p></div><button class="gold" id="pub" style="flex:none;min-width:92px"></button></div><h2 class="px" style="font-size:22px;margin:14px 0 8px">Con tus euros</h2>` +
    CASA.map(
      (c, i) =>
        `<div class="card row"><div><h3>${c.n}</h3><p>${c.d}</p></div><button class="gold" id="cb${i}" style="flex:none;min-width:92px"></button></div>`,
    ).join('') +
    `<div class="card row"><div><h3>Turno en la cafetería</h3><p>Ganas 30 €, pero pasan 3 horas sin que puedas operar. Uno al día, de 9:00 a 20:00.</p></div><button class="gold" id="job" style="flex:none;min-width:92px">Trabajar</button></div><h2 class="px" style="font-size:22px;margin:14px 0 8px">Siguiente nivel</h2><div class="card"><h3>Alquilar el garaje</h3><p>Necesitas 100 de reputación. Cierra el primer nivel.</p><button class="gold" id="win" style="width:100%;margin-top:10px">Dar el salto</button></div>`;
  $('advs').innerHTML = ADV.map(
    (v, k) =>
      `<div class="card"><div class="row"><img class="av" alt="" src="${Dibujos.avatar(v.k)}"><div style="flex:1"><h3>${v.n}</h3><p>${v.d}</p><p id="vh${k}" style="color:var(--ink);font-weight:700"></p></div><button class="gold" id="vb${k}" style="flex:none"></button></div><div id="vt${k}" style="margin-top:10px"><p id="vx${k}" style="color:var(--sun);font-weight:700"></p><button class="gold" id="vc${k}" style="width:100%;margin-top:8px"></button></div></div>`,
  ).join('');
  const n0 = (x) =>
    x < 1e4
      ? nf(Math.floor(x), 0)
      : new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 }).format(x);
  function tip() {
    const pos = S.a.some((a) => a.u);
    if (S.won) return 'Primer nivel superado. Puedes seguir jugando.';
    if (S.rep >= WIN) return 'Ya tienes reputación de sobra: alquila el garaje en Mejoras.';
    if (S.due?.w) return 'Vende algo para devolverle el dinero a tu primo.';
    if (tired(S))
      return (
        'Estás agotado: rindes la mitad y a las 2:00 caerás dormido.' +
        (S.casa.cafe ? ' Un café lo arregla.' : ' Con una cafetera aguantarías más.')
      );
    if (mod(S) >= 1320)
      return 'Una ducha te quita 30 minutos, pero mañana empiezas con +40 de experiencia. Si sale una noticia mientras tanto, no te enteras.';
    if (S.up.pod < 1) return 'Pulsa Estudiar hasta 15 y compra «Cursos y libros» en Mejoras.';
    if (S.ops && S.bot.own && mod(S) >= 510 && mod(S) < 1320 && !S.adv.some((v) => v.tot || v.on))
      return '¿No sabes qué comprar? En Asesores hay gente que te avisa. Comprueba quién acierta.';
    if (S.ops && !S.jobs && S.cash < 150 && mod(S) >= 540 && mod(S) <= 1200)
      return '¿Vas justo de efectivo? En Mejoras puedes hacer un turno y cobrar 30 €.';
    if (!pos && !S.bot.on && !S.ops)
      return 'Compra 100 € de algo. La bolsa abre a las 9:00; Bitcoin no cierra.';
    if (!S.bot.own)
      return S.xp >= BOTC
        ? 'Ya puedes programar tu primer bot: ve a la pestaña Bot.'
        : `Con ${BOTC} de experiencia programas tu primer bot.`;
    if (!S.bot.on) return 'Pon el bot en marcha: elige mercado, estrategia y límite.';
    if (S.bot.blk) return 'El bot está bloqueado. Recupera el dinero y decide si vuelve a entrar.';
    if (mod(S) >= 1050 || mod(S) < 540)
      return 'Bolsa cerrada. ¿Mantienes tus acciones esta noche? Mañana pueden abrir con salto.';
    return `Próxima revisión en ${Math.ceil((REV - (S.t % REV)) / 2)} s. Ganas reputación si controlas pérdidas y bates a comprar y mantener.`;
  }
  function draw() {
    const n = net(S),
      h = base(S),
      M = mod(S);
    set('net', eur(n));
    set('vs', (n >= h ? 'Vas ' : 'Vas ') + sg(n - h) + ' frente a mantener');
    cls('vs', n - h);
    set('clock', `Día ${1 + Math.floor(S.t / 1440)}, ${hm()}`);
    set('mk', openA(S, 1) ? 'Bolsa abierta' : 'Bolsa cerrada');
    set('rept', Math.round(S.rep) + ' de 100');
    $('repb').style.width = S.rep + '%';
    [0, 1, 3].forEach((v) => $('s' + v).setAttribute('aria-pressed', sp === v));
    [0, 1, 2, 3, 4].forEach((i) => {
      $('p' + i).hidden = i !== tab;
      $('t' + i).setAttribute('aria-selected', i === tab);
    });
    set('tip', tip());
    set('cash', 'Efectivo ' + eur(S.cash));
    for (const b of $('seg').children) b.setAttribute('aria-pressed', +b.dataset.v === amt);
    A.forEach((x, i) => {
      const a = S.a[i],
        o = openA(S, i),
        c = a.px / a.day - 1,
        v = a.u * a.px;
      $('as' + i).classList.toggle('on', i === sel);
      set('ap' + i, eur(a.px));
      set('ac' + i, pc(c));
      cls('ac' + i, c);
      set('ad' + i, x.d);
      // Pronóstico de la pizarra: una etiqueta de color junto al nombre, que se ve bien en el móvil
      $('aq' + i).hidden = !S.up.piz;
      if (S.up.piz) {
        set('aq' + i, ['▼ Baja', '= Lateral', '▲ Sube'][a.say + 1]);
        $('aq' + i).className = 'pron ' + ['baja', 'lateral', 'sube'][a.say + 1];
      }
      set('ah' + i, a.u ? `Tienes ${eur(v)} (${sg(v - a.c)})` : o ? '' : 'Cerrado hasta las 9:00');
      $('ao' + i).hidden = !a.u;
      [
        ['al', 'sl'],
        ['at', 'tp'],
      ].forEach(([q, k]) => {
        if (document.activeElement !== $(q + i)) $(q + i).value = a[k];
      });
      $('ab' + i).disabled = !o || S.cash < 1;
      $('av' + i).disabled = !o || !a.u;
    });
    const nw = S.news;
    set('nwt', nw ? nw.txt : 'Sin noticias recientes');
    set(
      'nwd',
      nw
        ? `Hace ${S.t - nw.at} min. ${A[nw.i].n} va ${pc(S.a[nw.i].px / nw.p - 1)} desde entonces.${S.casa.tele ? ` Suele hacerla ${nw.dir > 0 ? 'subir' : 'bajar'}, pero no siempre.` : ' Piensa a quién afecta y cómo.'}`
        : 'Cuando pase algo, saldrá aquí.',
    );
    CASA.forEach((c, i) => {
      const t = S.casa[c.k];
      set('cb' + i, t ? 'Comprado' : c.c + ' €');
      $('cb' + i).disabled = !!t || S.cash < c.c;
    });
    $('job').disabled = S.job === Math.floor(S.t / 1440) + 1 || M < 540 || M > 1200;
    const b = S.bot;
    $('b-no').hidden = !!b.own;
    $('b-si').hidden = !b.own;
    set('bbuy', 'Programarlo por ' + BOTC);
    $('bbuy').disabled = S.xp < BOTC;
    set(
      'bst',
      b.blk
        ? 'Bloqueado'
        : !b.on
          ? 'Apagado'
          : !openA(S, b.a)
            ? 'Mercado cerrado'
            : b.u
              ? 'Dentro'
              : 'Buscando',
    );
    set(
      'bpl',
      b.on
        ? `${eur(botV(S))} asignados, ${sg(botV(S) - b.st)}. ${b.ops} operaciones.`
        : 'Elige cómo quieres que opere.',
    );
    set('bgo', b.on ? 'Parar y recuperar el dinero' : 'Poner en marcha');
    $('bgo').disabled = b.on ? b.u && !openA(S, b.a) : S.cash < 50;
    ['ba', 'bs', 'bc', 'bl'].forEach((k, i) => {
      $(k).disabled = !!b.on;
      if (document.activeElement !== $(k)) $(k).value = [b.a, b.s, b.cap, b.lim][i];
    });
    U.forEach((u, i) => {
      const k = S.up[u.k],
        f = k >= u.m;
      set('un' + i, k && u.m > 1 ? `(${k})` : '');
      set('ub' + i, f ? 'Listo' : n0(cost(S, u)));
      $('ub' + i).disabled = f || S.xp < cost(S, u);
    });
    set('pub', n0(pubC(S)));
    $('pub').disabled = S.xp < pubC(S);
    set('win', S.won ? 'Ver tu boletín' : 'Dar el salto');
    $('win').disabled = S.rep < WIN && !S.won;
    ADV.forEach((v, k) => {
      const a = S.adv[k],
        on = a.on > S.t,
        p = a.tip;
      set('vh' + k, a.tot ? `Ha acertado ${a.ok} de ${a.tot}` : 'Sin historial todavía');
      set('vb' + k, on ? `${Math.ceil((a.on - S.t) / 60)} h más` : `Contratar ${v.c} €`);
      $('vb' + k).disabled = on || S.cash < v.c;
      $('vt' + k).hidden = !p;
      if (p) {
        const u = S.a[p.i].u,
          m = S.a[p.i].px / p.p - 1;
        set(
          'vx' + k,
          `${p.dir > 0 ? 'Compra' : 'Vende'} ${A[p.i].n}. Quedan ${Math.max(0, Math.ceil((p.t - S.t) / 2))} s y va ${pc(m)}.`,
        );
        set(
          'vc' + k,
          p.dir > 0
            ? `Comprar ${amt ? amt + ' €' : 'con todo'} de ${A[p.i].n}`
            : u
              ? `Vender tu ${A[p.i].n}`
              : `No tienes ${A[p.i].n}`,
        );
        $('vc' + k).disabled = !openA(S, p.i) || (p.dir > 0 ? S.cash < 1 : !u);
      }
    });
    set('xp', n0(S.xp));
    set('xr', '+' + nf(rate(S), 1) + ' / s');
    set('sx', '+' + nf(click(S), click(S) % 1 ? 1 : 0) + ' de experiencia');
    $('nite').hidden = !(M >= 1320 || M < 480);
    $('duc').disabled = S.dn === night(S);
    $('caf').hidden = !S.casa.cafe;
    $('caf').disabled = S.cn === night(S);
    const d = n / S.r0 - 1;
    set('tag', `Tú ${pc(d)}`);
    $('tag').style.borderColor = d < 0 ? '#ff8d78' : '#6fe0b0';
    Room.draw(S, sel);
  }
  Room.onframe = () => {
    const t = $('tag');
    t.style.transform = `translate(${Room.at[0] - t.offsetWidth / 2}px,${Room.at[1] - t.offsetHeight}px)`;
  };
  let sinResponder = false;
  function ask(q, x, ops) {
    busy = true;
    sinResponder = true;
    set('dt1', q);
    set('dt2', x);
    $('dop').replaceChildren(
      ...ops.map(([a, b, f]) => {
        const e = document.createElement('button');
        e.className = 'gold';
        e.textContent = a;
        if (b) {
          const s = document.createElement('small');
          s.textContent = b;
          e.append(s);
        }
        e.onclick = () => {
          sinResponder = false;
          $('dlg').close();
          busy = false;
          last = Date.now();
          f?.();
          draw();
          save();
        };
        return e;
      }),
    );
    $('dlg').showModal();
  }
  $('dlg').oncancel = (e) => e.preventDefault();
  // Si se insiste con Esc, el navegador cierra el diálogo igualmente: sin respuesta, se vuelve a abrir
  $('dlg').onclose = () => {
    if (sinResponder && !$('dlg').open) $('dlg').showModal();
  };
  const mins = (s) => Math.floor(s / 60) + ' min ' + Math.floor(s % 60) + ' s',
    met = () =>
      `Tiempo: ${mins(S.secs)}. Estudios: ${S.clk}. Operaciones: ${S.ops}. Decisiones: ${S.dec}. Patrimonio: ${eur(net(S))}. Comprar y mantener: ${eur(base(S))}. Reputación: ${Math.round(S.rep)}.`;
  function pop(t) {
    if (calm) return;
    const e = document.createElement('span');
    e.className = 'pop px';
    e.textContent = t;
    e.style.left = Room.at[0] - 30 + Math.random() * 60 + 'px';
    e.style.top = Room.at[1] - 20 + 'px';
    $('scene').append(e);
    setTimeout(() => e.remove(), 900);
  }
  [0, 1, 2, 3, 4].forEach(
    (i) =>
      ($('t' + i).onclick = () => {
        tab = i;
        $('body').scrollTop = 0;
        draw();
      }),
  );
  [0, 1, 3].forEach(
    (v) =>
      ($('s' + v).onclick = () => {
        sp = v;
        draw();
      }),
  );
  $('study').onclick = () => {
    const v = haz('estudiar');
    Room.boost();
    Snd.play('key');
    pop('+' + nf(v, v % 1 ? 1 : 0));
    draw();
  };
  $('study').onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  A.forEach((x, i) => {
    $('an' + i).onclick = () => {
      sel = i;
      draw();
    };
    $('ab' + i).onclick = () => {
      const e = haz('comprar', { activo: i, cuanto: amt || S.cash });
      if (e) say('op', `Compras ${eur(e)} de ${x.n}.`);
      sel = i;
      draw();
    };
    $('av' + i).onclick = () => {
      const r = haz('vender', { activo: i });
      if (r === null) return;
      say(r > 0 ? 'win' : 'op', `Vendes ${x.n} con ${sg(r)}.`);
      pop(sg(r));
      sel = i;
      draw();
    };
  });
  ADV.forEach((v, k) => {
    $('vb' + k).onclick = () => {
      if (haz('contratar', { id: k })) {
        say('op', `Contratas a ${v.n} durante un día.`);
        draw();
      }
    };
    $('vc' + k).onclick = () => {
      const p = S.adv[k].tip;
      if (p) $((p.dir > 0 ? 'ab' : 'av') + p.i).click();
    };
  });
  $('repbtn').onclick = () => {
    const n = net(S),
      r = n / S.r0 - 1,
      h = hold(S) / S.h0 - 1,
      dd = 1 - S.low / S.r0;
    ask(
      'Tu reputación: ' + Math.round(S.rep) + ' de 100',
      `Cada 4 horas de juego hay una revisión. La próxima, en ${Math.ceil((REV - (S.t % REV)) / 2)} s.\n\n+12 si bates a comprar y mantener\n+3 si caes menos de un 3 %\n−6 si caes más de un 8 %\n\nAhora mismo: tú ${pc(r)}, mantener ${pc(h)}, caída máxima ${nf(Math.max(0, dd) * 100, 1)} %. ${!S.act ? 'Aún no cuenta: no has operado desde la última revisión.' : r > h ? 'Vas ganando.' : 'Vas por detrás.'}\n\nTambién suma publicar un análisis (+4), en Mejoras, y algunas decisiones.${S.why.length ? '\n\nÚltimos cambios:\n' + S.why.map(([x, w]) => (x < 0 ? '−' : '+') + Math.abs(x) + '  ' + w).join('\n') : ''}`,
      [['Entendido', '', null]],
    );
  };
  $('bbuy').onclick = () => {
    if (!haz('comprarBot')) return;
    say('win', 'Tu primer bot ya está en la mesa.');
    draw();
  };
  [
    ['ba', 'a'],
    ['bs', 's'],
    ['bc', 'cap'],
    ['bl', 'lim'],
  ].forEach(
    ([k, p]) =>
      ($(k).onchange = (e) => {
        haz('ajustarBot', { campo: p, valor: +e.target.value });
        e.target.blur();
        draw();
      }),
  );
  $('bgo').onclick = () => {
    const r = haz('bot');
    if (r?.apagado) {
      if (r.ok) say('op', `Paras el bot: ${sg(r.r)} en esta tanda.`);
    } else if (r?.ok) {
      sel = S.bot.a;
      say('op', `El bot empieza con ${eur(S.bot.st)} en ${A[S.bot.a].n}.`);
    }
    draw();
  };
  U.forEach(
    (u, i) =>
      ($('ub' + i).onclick = () => {
        if (!haz('mejorar', { id: i })) return;
        draw();
      }),
  );
  $('pub').onclick = () => {
    if (!haz('publicar')) return;
    say('rev', 'Publicas un análisis (+4).');
    draw();
  };
  // Si ya hay una empresa en marcha se vuelve a su fase: nunca se crea otra encima
  const DESTINOS = {
    2: ['Ir al garaje', 'Volver al garaje'],
    3: ['', 'Volver a la oficina'],
    4: ['', 'Volver a la planta'],
    5: ['', 'Volver a la torre'],
  };
  const destino = () => {
    const f = Guardado.lee().empresa?.fase;
    return DESTINOS[f] ? { fase: f, texto: DESTINOS[f][1] } : { fase: 2, texto: DESTINOS[2][0] };
  };
  const alGaraje = () => Guardado.irA(destino().fase, { habitacion: S });
  const finale = () => {
    const R = report(S),
      pal = ['', 'Leo', 'Sara'][S.pal] || '',
      bi = S.adv.map((v, k) => [v.tot ? v.ok / v.tot : -1, k]).sort((x, y) => y[0] - x[0])[0],
      txt =
        `Mesa de bots, nivel 1: ${R.t} (${nf(R.m, 1)}). ` +
        R.g.map((x) => `${x[0]} ${nf(x[1], 1)}`).join(', ') +
        `. ${mins(S.secs)} de juego.`;
    haz('nota');
    ask(R.t + ': ' + nf(R.m, 1), '', [
      [destino().texto, destino().texto === DESTINOS[2][0] ? 'Empieza el segundo nivel' : '', alGaraje],
      [
        'Copiar mi boletín',
        '',
        () => {
          navigator.clipboard?.writeText(txt).then(
            () => toast('Boletín copiado.', 3),
            () => toast('No se pudo copiar.', 3),
          );
          Room.end(0);
          Snd.mood(0);
        },
      ],
      [
        'Seguir jugando aquí',
        '',
        () => {
          Room.end(0);
          Snd.mood(0);
        },
      ],
    ]);
    const box = document.createElement('div');
    R.g.forEach(([n, v, a, b]) => {
      const d = document.createElement('div');
      d.style.margin = '0 0 10px';
      const t = document.createElement('div');
      t.className = 'row';
      const l = document.createElement('b'),
        q = document.createElement('b');
      l.textContent = n;
      q.textContent = nf(v, 1);
      t.append(l, q);
      const w = document.createElement('div');
      w.className = 'bar';
      const i = document.createElement('i');
      i.style.width = v * 10 + '%';
      w.append(i);
      const p = document.createElement('p');
      p.className = 's';
      p.textContent = v >= 6 ? a : b;
      d.append(t, w, p);
      box.append(d);
    });
    const p = document.createElement('p');
    p.textContent = [
      `Acabas con ${eur(net(S))}. Comprar y mantener te habría dejado ${eur(base(S))}.`,
      bi[0] >= 0
        ? `Tu asesor más fiable fue ${ADV[bi[1]].n}: acertó ${S.adv[bi[1]].ok} de ${S.adv[bi[1]].tot}.`
        : 'No pediste consejo a nadie.',
      pal
        ? `${pal} ya está cargando cajas. Nos vemos en el garaje.`
        : 'Te vas por tu cuenta. El garaje te espera.',
    ].join(' ');
    box.append(p);
    $('dt2').replaceChildren(box);
  };
  $('win').onclick = () => {
    if (busy) return;
    if (S.won) return finale();
    if (!haz('ganar')) return;
    busy = true;
    Room.mood('win', 3);
    Room.end(1);
    Snd.play('win');
    Snd.mood(1);
    save();
    setTimeout(finale, calm ? 100 : 3800);
  };
  CASA.forEach(
    (c, i) =>
      ($('cb' + i).onclick = () => {
        if (haz('tienda', { id: i })) {
          say('win', `Estrenas: ${c.n.toLowerCase()}.`);
          draw();
        }
      }),
  );
  $('job').onclick = () => {
    if (busy) return; // un doble clic no repite la acción
    busy = true;
    set('veil', 'Sirviendo cafés…');
    $('veil').classList.add('on');
    setTimeout(
      () => {
        const n = net(S),
          ok = haz('trabajar');
        $('veil').classList.remove('on');
        busy = false;
        last = Date.now();
        if (ok) {
          ask(
            'Fin del turno',
            `Cobras ${eur(JOB)}. Mientras trabajabas, tus inversiones cambiaron ${sg(net(S) - n - JOB)}.`,
            [['Volver a casa', '', null]],
          );
        }
        draw();
      },
      calm ? 50 : 900,
    );
  };
  A.forEach((x, i) => {
    $('al' + i).onchange = (e) => {
      haz('limites', { activo: i, campo: 'sl', valor: +e.target.value });
      e.target.blur();
      draw();
    };
    $('at' + i).onchange = (e) => {
      haz('limites', { activo: i, campo: 'tp', valor: +e.target.value });
      e.target.blur();
      draw();
    };
  });
  Room.oncat = (x, y) => {
    Snd.play('cat');
    if (calm) return;
    const e = document.createElement('span');
    e.className = 'pop px';
    e.textContent = 'Prrr';
    e.style.left = x - 20 + 'px';
    e.style.top = y - 30 + 'px';
    $('scene').append(e);
    setTimeout(() => e.remove(), 900);
  };
  $('duc').onclick = () => {
    if (busy) return;
    busy = true;
    set('veil', 'En la ducha…');
    $('veil').classList.add('on');
    Snd.play('agua');
    setTimeout(
      () => {
        haz('ducha');
        $('veil').classList.remove('on');
        busy = false;
        last = Date.now();
        say('op', 'Una ducha caliente. Mañana empezarás con más energía.');
        draw();
      },
      calm ? 50 : 1300,
    );
  };
  $('caf').onclick = () => {
    if (haz('cafe')) {
      say('op', 'Café cargado: aguantas despierto hasta las 5:00.');
      draw();
    }
  };
  $('snd').onclick = () => {
    Snd.toggle();
    $('snd').setAttribute('aria-pressed', Snd.on());
  };
  $('snd').setAttribute('aria-pressed', Snd.on());
  $('sleep').onclick = () => {
    if (busy) return;
    const b = S.bot,
      off = !b.on || b.blk;
    if (!b.own || (!off && (b.a === 0 || b.u))) return bed();
    ask(
      off ? 'Tu bot está apagado' : 'Tu bot está en una bolsa cerrada',
      'De noche solo se mueve Bitcoin. Si lo pones ahí, operará mientras duermes. También puede perder.',
      [
        [
          'Ponerlo en Bitcoin y dormir',
          `Con ${b.cap} € y límite del ${b.lim} %`,
          () => {
            const r = haz('botNoche');
            if (r === 'encendido') say('op', `El bot pasa la noche en Bitcoin con ${eur(S.bot.st)}.`);
            else if (r === 'sinEfectivo') say('op', 'No queda efectivo para el bot.');
            bed();
          },
        ],
        ['Dormir sin cambiarlo', '', bed],
        ['Todavía no', '', null],
      ],
    );
  };
  const bed = () => {
    busy = true;
    set('veil', 'Durmiendo…');
    $('veil').classList.add('on');
    setTimeout(
      () => {
        const n = net(S);
        const x = haz('dormir');
        $('veil').classList.remove('on');
        busy = false;
        last = Date.now();
        draw(); // que detrás del diálogo ya sea por la mañana
        ask(
          'Buenos días',
          `${x ? `Has descansado: +${x} de experiencia. ` : ''}Mientras dormías tu patrimonio cambió ${sg(net(S) - n)}. La bolsa abre en 30 minutos de juego.`,
          [['Levantarse', '', null]],
        );
      },
      calm ? 50 : 900,
    );
  };
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(met());
      set('copy', 'Copiado');
    } catch {
      set('copy', 'No se pudo copiar');
    }
    setTimeout(() => set('copy', 'Copiar datos de prueba'), 1500);
  };
  const nueva = () => {
    S = fresh();
    // Empezar de cero es empezar de cero: la empresa anterior tampoco sigue
    Guardado.deCero(true);
    sel = 0;
    tab = 0;
    sp = 1;
    acc = 0;
    Room.end(0);
    Snd.mood(0);
    drawLog();
    draw();
    save();
    cerrarMenu();
    intro();
  };
  const cerrarMenu = () => {
    $('menu').hidden = true;
    $('app').classList.remove('enmenu');
    busy = false;
    last = Date.now();
  };
  function menu() {
    const hay = !!S.intro;
    busy = true;
    save();
    $('app').classList.add('enmenu');
    $('menu').hidden = false;
    $('mgo').hidden = !hay;
    $('mgar').hidden = !S.won;
    set('mgar', destino().texto);
    $('mnew').className = hay ? '' : 'gold';
    set('mnew', hay ? 'Empezar partida nueva' : 'Empezar partida');
    set(
      'msub',
      `Día ${1 + Math.floor(S.t / 1440)}, ${hm()}. ${eur(net(S))}. Reputación ${Math.round(S.rep)} de 100`,
    );
    (hay ? $('mgo') : $('mnew')).focus({ preventScroll: true });
  }
  $('mgo').onclick = () => {
    cerrarMenu();
    volver();
    draw();
  };
  $('mnew').onclick = () => {
    const { empresa, garajeAntiguo } = Guardado.lee();
    const hayEmpresa = !!(empresa || garajeAntiguo);
    if (!S.intro && !hayEmpresa) return nueva();
    const que = hayEmpresa ? 'Se borrarán tu habitación y tu empresa' : 'Se borrará tu partida actual';
    ask('¿Empezar de nuevo?', `${que}, y no se puede recuperar.`, [
      ['Borrar y empezar', '', nueva],
      ['Cancelar', '', menu],
    ]);
  };
  $('mgar').onclick = alGaraje;
  $('reset').onclick = () => busy || menu(); // a mitad de una animación, el reloj echaría a andar detrás
  const IN = [
    'Tienes 18 años, un ordenador viejo y muchas ganas.',
    'Tus padres te regalan 1.000 €. «No los pierdas», te dicen.',
    'Nadie se hace rico en una semana. Pero si lo haces bien, la gente empezará a confiar en ti.',
    'Estudia, opera con cabeza y gana 100 de reputación para salir de esta habitación.',
  ];
  function intro() {
    let i = 0,
      tm;
    busy = true;
    Room.focus(1);
    $('intro').hidden = false;
    const end = () => {
        clearTimeout(tm);
        haz('introVista');
        $('intro').hidden = true;
        Room.focus(0);
        busy = false;
        last = Date.now();
        draw();
        save();
      },
      go = () => {
        clearTimeout(tm);
        if (i >= IN.length) return end();
        set('it', IN[i]);
        set('inext', i === IN.length - 1 ? 'Empezar' : 'Seguir');
        if (i === 2) Room.focus(0);
        i++;
        if (i < IN.length) tm = setTimeout(go, 6000);
      };
    $('inext').onclick = go;
    $('iskip').onclick = end;
    go();
  }
  function save() {
    haz('sello', { cuando: Date.now() });
    Guardado.guarda({ habitacion: S });
  }
  Guardado.prepara(() => S && save());
  const choose = (d, dilema) => {
    Room.mood('think', 600);
    ask(
      d.q,
      d.x,
      d.o.map(([a, b], opcion) => [
        a,
        b,
        () => {
          haz('decidir', { dilema, opcion });
          Room.mood('', 0);
          say('op', d.q + ' ' + a + '.');
        },
      ]),
    );
  };
  function loop() {
    const now = Date.now(),
      dt = Math.min(1.5, (now - last) / 1000);
    last = now;
    if (busy || document.hidden) return;
    if (sp) haz('tiempo', { dt }); // en pausa no se aprende
    acc += dt * sp * 2;
    while (acc >= 1 && !busy) {
      acc--;
      haz('paso');
      if (late(S)) {
        say('op', 'Te quedas dormido en la silla.');
        bed();
        break;
      }
      const dilema = dilemaListo(S);
      if (dilema >= 0) {
        haz('abreDilema');
        choose(D[dilema], dilema);
      } else if (S.pal === null && S.rep >= 45 && S.bot.own) choose(PAL, 'socio');
    }
    if (now - saved > 5000) {
      saved = now;
      save();
    }
    draw();
  }
  function start() {
    const s = Guardado.lee().habitacion;
    const valida = s?.v === 1 && Guardado.encaja(fresh(), s);
    if (s && !valida) Guardado.aparta(s); // dañada o manipulada: se guarda aparte y se empieza de cero
    // Las listas de texto vacías en el modelo no se pueden comprobar con él: las limpia el motor
    S = valida ? Habitacion.carga(s) : fresh();
    fuera = S.at ? Math.min(28800, (Date.now() - S.at) / 1000) : 0;
    drawLog();
    draw();
    menu();
    setInterval(loop, 250);
  }
  // Panel de pruebas
  const prueba = (f) => () => {
    if (!$('menu').hidden) return 'Entra primero en la partida.';
    if ($('dlg').open) return 'Cierra antes el diálogo.';
    S = structuredClone(S); // el panel de pruebas cambia una copia, nunca la partida anterior
    f();
    draw();
    save();
    return 'Hecho.';
  };
  creaPruebas({
    guarda: save,
    velocidad: (v) => {
      sp = v;
      draw();
    },
    simula: (dias) =>
      prueba(() => {
        // Pasa el tiempo como si durmieras, hasta las 8:30 del día que toque
        const fin = (Math.floor(S.t / 1440) + dias) * 1440 + 510;
        while (S.t < fin) S = Habitacion.aplica(S, { tipo: 'paso', dormido: true }, { callado: true }).estado;
      })(),
    acciones: [
      ['+500 €', prueba(() => (S.cash += 500)), 'mas-caja'],
      ['+200 de experiencia', prueba(() => (S.xp += 200)), 'mas-experiencia'],
      ['Reputación 100', prueba(() => (S.rep = 100)), 'reputacion'],
      ['Noticia', prueba(() => (S.nn = S.t)), 'noticia'],
    ],
  });
  // Al seguir una partida, los cursos han rendido algo en tu ausencia
  function volver() {
    const x = haz('vuelta', { fuera });
    if (x) {
      ask(
        'Has vuelto',
        `Tus cursos te dieron ${n0(x)} de experiencia. El mercado se detuvo mientras no estabas.`,
        [['Seguir', '', null]],
      );
    }
    fuera = 0;
  }
  addEventListener('pagehide', () => S && save());
  start();
  document.fonts?.ready.then(() => S && draw());
}
