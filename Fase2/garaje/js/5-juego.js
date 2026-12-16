// JUEGO: une motor, escena y sonido con los botones, los menús y la partida guardada.
{
  const $ = (id) => document.getElementById(id);
  const CLAVE = 'mesa-garaje-v1';
  const CLAVE_HABITACION = 'mesa-habitacion-v1';
  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pon = (id, t) => {
    const e = $(id);
    if (e.textContent !== t) e.textContent = t;
  };
  const signo = (id, x) => {
    $(id).className = x < 0 ? 'neg' : 'pos';
  };
  const crea = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const corto = (x) =>
    x < 1e4
      ? num(Math.floor(x), 0)
      : new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 }).format(x);
  const avatares = {};
  const avatar = (k) => (avatares[k] ??= Pix.avatar(k));

  let E,
    sel = 0,
    parte = 0.5,
    cuenta = '',
    tab = 0,
    vel = 1,
    ultimo = Date.now(),
    resto = 0,
    ocupado = false,
    guardado = 0,
    firma = '';

  // ---------- Guardar y cargar ----------
  const lee = (clave) => {
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch {
      return null;
    }
  };
  function guarda() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(E));
    } catch {}
  }
  // Lo que te llevas de la habitación, si la has terminado
  function equipaje() {
    const S = lee(CLAVE_HABITACION);
    if (!S?.won || !S.a) return null;
    const dinero =
      S.cash +
      S.a.reduce((s, a) => s + a.u * a.px, 0) +
      (S.bot ? S.bot.cash + S.bot.u * S.a[S.bot.a].px : 0) -
      (S.due ? S.due.m : 0);
    return { dinero, casa: S.casa, nota: S.notaFinal, socio: ['', 'leo', 'sara'][S.pal] || '' };
  }
  function irA(ruta) {
    guarda();
    try {
      if (parent !== window && parent.cambiarFase) return parent.cambiarFase(ruta);
    } catch {}
    location.href = '../../' + ruta;
  }

  // ---------- Avisos y diálogos ----------
  const hora = () => {
    const m = minuto(E);
    return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  };
  function di(tipo, t) {
    E.log.unshift(`Día ${E.dia}, ${hora()}: ${t}`);
    E.log.length = Math.min(40, E.log.length);
    if (tipo === 'news') globo(t, 1);
    if (tipo === 'win') Room.mood('win');
    if (tipo === 'mal') Room.mood('sad');
    Snd.play({ news: 'news', bell: 'bell', win: 'win', mal: 'blk' }[tipo] || 'op');
  }
  let tGlobo,
    destino = 1;
  function globo(t, a) {
    destino = a;
    pon('toast', t);
    $('toast').hidden = false;
    clearTimeout(tGlobo);
    tGlobo = setTimeout(() => ($('toast').hidden = true), 8000);
  }
  $('toast').onclick = () => {
    $('toast').hidden = true;
    tab = destino;
    if (E.noticia && destino === 1) sel = E.noticia.i;
    $('body').scrollTop = 0;
    pinta();
  };

  // opciones: [texto, detalle, función]
  function pregunta(titulo, cuerpo, opciones, cara) {
    ocupado = true;
    pon('dt1', titulo);
    $('dt2').replaceChildren(cuerpo);
    $('dimg').hidden = !cara;
    if (cara) $('dimg').src = avatar(cara);
    $('dop').replaceChildren(
      ...opciones.map(([a, b, f]) => {
        const e = crea('button', 'gold', a);
        if (b) e.append(crea('small', '', b));
        e.onclick = () => {
          $('dlg').close();
          ocupado = false;
          ultimo = Date.now();
          f?.();
          pinta();
          guarda();
        };
        return e;
      }),
    );
    if (!$('dlg').open) $('dlg').showModal();
    $('dlg').scrollTop = 0;
  }
  $('dlg').oncancel = (e) => e.preventDefault();

  // ---------- Cosas que pasan durante el día ----------
  const exigencias = (f) => [
    `Se enfada si pierde más de un ${num(f.max, f.max % 1 ? 1 : 0)} % en un día`,
    `Espera ganar un ${num(f.min, 1)} % al día`,
    ...(f.regla ? [REGLAS[f.regla]] : []),
  ];
  const tarifa = (fija, exito) => `${fija} € al día y el ${num(exito * 100, 0)} % de lo que le ganes`;
  function atiende(q) {
    E.dec++;
    if (q.tipo === 'visita') {
      const f = ficha(q.k);
      Snd.play('puerta');
      Room.visita(q.k);
      Room.mood('think', 600);
      const acepta = (caro) => () => {
        firmar(E, q.k, caro);
        Room.visita('');
        Room.mood('win');
        cuenta = q.k;
        tab = 0;
        di('win', `${f.n} te confía ${eur(f.cap, 0)}.`);
      };
      pregunta(
        `${f.n} quiere hablar contigo`,
        `${f.d}. Trae ${eur(f.cap, 0)} ficticios.\n\n«${f.frase}»\n\n${exigencias(f)
          .map((x) => '• ' + x)
          .join('\n')}`,
        [
          ['Aceptar su oferta', `Te paga ${tarifa(f.fija, f.exito)}`, acepta(false)],
          ['Pedir más', `${tarifa(f.fija, f.exito * 1.5)}, pero empieza desconfiando (−12)`, acepta(true)],
          [
            'Decirle que no',
            'No volverá',
            () => {
              Room.visita('');
              Room.mood('', 0);
              di('op', `Rechazas a ${f.n}.`);
            },
          ],
        ],
        q.k,
      );
    } else if (q.tipo === 'llama') {
      const c = E.cl.find((x) => x.k === q.k);
      if (!c) return;
      const f = ficha(q.k);
      Snd.play('llama');
      Room.mood('sad', 600);
      const fin = (o) => () => {
        Room.mood('', 0);
        di('op', atiendeLlamada(E, q.k, o));
      };
      pregunta(
        `Llama ${f.n}`,
        `Hoy pierde un ${num(-hoy(E, c) * 100, 1)} % y su límite era el ${num(f.max, f.max % 1 ? 1 : 0)} %.\n\n«¿Qué está pasando con mi dinero?»`,
        [
          ['Vender y llevarlo yo', 'Sales del mercado y la cuenta pasa a tus manos. −3 de confianza', fin(0)],
          ['Explicárselo con calma', 'Te lleva media hora, y su dinero sigue invertido', fin(1)],
          ['Decirle que ahora no puedes', '−10 de confianza', fin(2)],
        ],
        q.k,
      );
    } else if (q.tipo === 'queja' && E.socio) {
      const s = SOCIOS[E.socio.k];
      const fin = (o, t) => () => {
        atiendeQueja(E, o);
        di('op', t);
      };
      pregunta(
        `${s.n} no puede más`,
        `Lleva ${deSocio(E).length === 2 ? 'dos cuentas' : 'demasiado trabajo'} y está agotándose. Si sigue así, acertará como quien tira una moneda.`,
        [
          [
            'Darle el resto del día libre',
            'Recupera mucho ánimo, pero nadie mueve sus cuentas hasta mañana',
            fin(0, `${s.n} se va a casa a descansar.`),
          ],
          [
            'Pagarle un extra de 25 €',
            E.caja >= 25 ? 'Recupera algo de ánimo y sigue trabajando' : 'No tienes tanto en caja',
            fin(1, `Le pagas un extra a ${s.n}.`),
          ],
          ['Pedirle que aguante', 'Pierde más ánimo', fin(2, `${s.n} aguanta, de mala gana.`)],
        ],
        E.socio.k,
      );
    }
  }

  // ---------- Clientes ----------
  const RIESGOS = ['Prudente', 'Normal', 'Atrevido'];
  function montaClientes() {
    $('clientes').replaceChildren(
      ...E.cl.map((c) => {
        const f = ficha(c.k);
        const d = crea('div', 'card');
        const quien = [
          ['tu', 'Tú'],
          ...(E.socio ? [['socio', SOCIOS[E.socio.k].n]] : []),
          ['bot1', 'Bot 1'],
          ...(E.mej.bot2 ? [['bot2', 'Bot 2']] : []),
        ];
        d.innerHTML = `<div class="cli"><img class="av" alt="" src="${avatar(c.k)}"><div><div class="row"><h3>${f.n}</h3><b id="cv-${c.k}"></b></div><div class="row s"><span>${f.d}</span><b id="ch-${c.k}"></b></div><div class="conf"><span>Confianza</span><span class="bar"><i id="cb-${c.k}"></i></span><span id="cc-${c.k}"></span></div></div></div>
<ul class="lista">${exigencias(f)
          .map((x, i) => `<li${i === 2 ? ` id="cr-${c.k}"` : ''}>${x}</li>`)
          .join('')}<li id="cf-${c.k}"></li></ul>
<div class="act"><label>Lo lleva<select id="cq-${c.k}">${quien.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label id="cl-${c.k}">Cómo<select id="cs-${c.k}">${RIESGOS.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label><button id="co-${c.k}" class="gold">Operar</button></div><p id="cd-${c.k}" style="margin-top:8px"></p>`;
        return d;
      }),
    );
    if (!E.cl.length)
      $('clientes').append(
        Object.assign(crea('div', 'card'), {
          innerHTML: '<h3>Aún no tienes clientes</h3><p>Alguien está a punto de llamar a la persiana.</p>',
        }),
      );
    E.cl.forEach((c) => {
      $('cq-' + c.k).onchange = (e) => {
        const no = asignar(E, c, e.target.value);
        if (no) {
          globo(no, 0);
          e.target.value = c.quien;
        } else {
          E.dec++;
          di('op', `${ficha(c.k).n}: ahora lo lleva ${e.target.selectedOptions[0].textContent}.`);
        }
        e.target.blur();
        pinta();
      };
      $('cs-' + c.k).onchange = (e) => {
        c.riesgo = +e.target.value;
        E.dec++;
        e.target.blur();
        pinta();
      };
      $('co-' + c.k).onclick = () => {
        cuenta = c.k;
        tab = 1;
        $('body').scrollTop = 0;
        pinta();
      };
    });
    $('cuenta').replaceChildren(
      ...E.cl
        .filter((c) => c.quien === 'tu')
        .map((c) => Object.assign(crea('option', '', ficha(c.k).n), { value: c.k })),
    );
  }
  function pintaClientes() {
    E.cl.forEach((c) => {
      const f = ficha(c.k),
        r = hoy(E, c),
        k = c.k;
      pon('cv-' + k, eur(valor(E, c), 0));
      pon('ch-' + k, 'Hoy ' + pct(r));
      signo('ch-' + k, r);
      pon('cc-' + k, String(Math.round(c.conf)));
      $('cb-' + k).style.width = c.conf + '%';
      $('cb-' + k).className = c.conf >= CONTENTO ? 'bien' : c.conf < 30 ? 'mal' : '';
      if (document.activeElement !== $('cq-' + k)) $('cq-' + k).value = c.quien;
      if (document.activeElement !== $('cs-' + k)) $('cs-' + k).value = c.riesgo;
      $('cl-' + k).hidden = c.quien === 'tu';
      $('co-' + k).hidden = c.quien !== 'tu';
      if (f.regla) {
        $('cr-' + k).className = c.rota ? 'rota' : '';
        pon(
          'cr-' + k,
          REGLAS[f.regla] +
            (f.regla === 'calma' ? ` (hoy van ${c.ops})` : '') +
            (c.rota ? '. Hoy no lo has cumplido' : ''),
        );
      }
      const dentro = c.u.map((u, i) => (u ? MERCADOS[i].n : '')).filter(Boolean);
      pon('cf-' + k, 'Te paga ' + tarifa(c.fija, c.exito));
      pon(
        'cd-' + k,
        dentro.length
          ? `Invertido en ${dentro.join(' y ')}. ${eur(c.cash, 0)} sin invertir.`
          : 'Todo en efectivo, sin invertir.',
      );
    });
  }

  // ---------- Mercado ----------
  [
    [0.25, '25 %'],
    [0.5, '50 %'],
    [1, 'Todo'],
  ].forEach(([v, t]) => {
    const b = crea('button', '', t);
    b.dataset.v = v;
    b.onclick = () => {
      parte = v;
      pinta();
    };
    $('seg').append(b);
  });
  $('cuenta').onchange = (e) => {
    cuenta = e.target.value;
    e.target.blur();
    pinta();
  };
  $('mercados').innerHTML = MERCADOS.map(
    (x, i) =>
      `<div class="card asset" id="as${i}"><div class="row"><div><h3><button id="an${i}" aria-label="Ver ${x.n} en el monitor">${x.n}</button></h3><p id="ad${i}"></p></div><div class="price"><span id="ap${i}"></span><small id="ac${i}"></small></div></div><p id="ah${i}"></p><div class="act" id="ax${i}"><button class="gold" id="ab${i}">Comprar</button><button id="av${i}">Vender todo</button></div></div>`,
  ).join('');
  const activa = () =>
    E.cl.find((c) => c.k === cuenta && c.quien === 'tu') || E.cl.find((c) => c.quien === 'tu');
  MERCADOS.forEach((x, i) => {
    $('an' + i).onclick = () => {
      sel = i;
      pinta();
    };
    $('ab' + i).onclick = () => {
      const c = activa();
      if (!c) return;
      const e = comprar(E, c, i, c.cash * parte);
      if (e) di('op', `Compras ${eur(e, 0)} de ${x.n} para ${ficha(c.k).n}.`);
      sel = i;
      pinta();
    };
    $('av' + i).onclick = () => {
      const c = activa(),
        r = c && vender(E, c, i);
      if (r == null) return;
      di(r > 0 ? 'win' : 'op', `Vendes ${x.n} de ${ficha(c.k).n} con ${conSigno(r)}.`);
      sel = i;
      pinta();
    };
  });
  function pintaMercado() {
    const c = activa(),
      n = E.noticia;
    pon('nwt', n ? n.txt : 'Sin noticias recientes');
    pon(
      'nwd',
      n
        ? `Hace ${E.t - n.desde} min. ${MERCADOS[n.i].n} va ${pct(E.m[n.i].px / n.p - 1)} desde entonces.${E.casa.tele ? ` Suele hacerla ${n.dir > 0 ? 'subir' : 'bajar'}, pero no siempre.` : ' Piensa a quién afecta y cómo.'}`
        : 'Cuando pase algo, saldrá aquí.',
    );
    $('sincuenta').hidden = !!c;
    $('opera').hidden = !c;
    if (c) {
      cuenta = c.k;
      if (document.activeElement !== $('cuenta')) $('cuenta').value = c.k;
      pon('cash', 'Efectivo ' + eur(c.cash, 0));
    }
    for (const b of $('seg').children) b.setAttribute('aria-pressed', +b.dataset.v === parte);
    MERCADOS.forEach((x, i) => {
      const a = E.m[i],
        ab = abierto(E, i),
        r = a.px / a.ayer - 1;
      $('as' + i).classList.toggle('on', i === sel);
      pon('ap' + i, eur(a.px));
      pon('ac' + i, pct(r));
      signo('ac' + i, r);
      pon('ad' + i, `${x.d}. Pronóstico: ${['baja', 'lateral', 'sube'][a.dice + 1]}`);
      $('ax' + i).hidden = !c;
      const u = c ? c.u[i] : 0,
        v = u * a.px;
      pon(
        'ah' + i,
        u
          ? `${ficha(c.k).n} tiene ${eur(v, 0)} (${conSigno(v - c.c[i], 0)})`
          : ab
            ? ''
            : 'Cerrado hasta las 9:00',
      );
      $('ab' + i).disabled = !ab || !c || c.cash < 1;
      $('av' + i).disabled = !ab || !u;
    });
  }

  // ---------- Equipo ----------
  function montaEquipo() {
    const s = E.socio;
    const bot = (i) =>
      `<div class="card"><div class="row"><h3>Bot ${i + 1}</h3><b id="be${i}"></b></div><div class="act"><label>Mercado<select id="bm${i}">${MERCADOS.map((x, k) => `<option value="${k}">${x.n}</option>`).join('')}</select></label><label>Estrategia<select id="bs${i}"><option value="0">Tendencia</option><option value="1">Rebote</option></select></label></div></div>`;
    $('equipo').innerHTML =
      (s
        ? `<div class="card"><div class="cli"><img class="av" alt="" src="${avatar(s.k)}"><div><div class="row"><h3>${SOCIOS[s.k].n}</h3><b id="se"></b></div><p>${SOCIOS[s.k].d}</p><div class="conf"><span>Ánimo</span><span class="bar"><i id="sb"></i></span><span id="sa"></span></div></div></div><p id="sd" style="margin-top:8px"></p></div>`
        : `<div class="card"><h3>Contrata a un socio</h3><p>Llegaste solo. Ahora cobrará 26 € al día, porque no empezó contigo.</p><div class="act"><button class="gold" id="cleo">Leo, programador</button><button class="gold" id="csara">Sara, analista</button></div></div>`) +
      bot(0) +
      (E.mej.bot2 ? bot(1) : '') +
      '<p class="s">Tendencia compra lo que sube y falla en un mercado lateral. Rebote compra lo que acaba de caer y falla si sigue cayendo. Los bots solo trabajan si les asignas un cliente.</p>';
    if (!s)
      for (const k of ['leo', 'sara'])
        $('c' + k).onclick = () => {
          contratar(E, k);
          E.dec++;
          di('win', `${SOCIOS[k].n} se une a tu empresa.`);
          pinta();
        };
    [0, 1].forEach((i) => {
      if (!$('bm' + i)) return;
      $('bm' + i).onchange = (e) => {
        E.bots[i].m = +e.target.value;
        E.dec++;
        e.target.blur();
        pinta();
      };
      $('bs' + i).onchange = (e) => {
        E.bots[i].s = +e.target.value;
        E.dec++;
        e.target.blur();
        pinta();
      };
    });
  }
  function pintaEquipo() {
    const s = E.socio;
    if (s) {
      const n = deSocio(E).length;
      pon('se', s.libre ? 'Tarde libre' : n ? `${n} de 2 cuentas` : 'Sin cuentas');
      pon('sa', String(Math.round(s.ani)));
      $('sb').style.width = s.ani + '%';
      $('sb').className = s.ani >= 55 ? 'bien' : s.ani < 25 ? 'mal' : '';
      pon(
        'sd',
        `Acierta cerca del ${Math.round(acierto(E) * 100)} % de las veces. Cobra ${s.sueldo} € al día. ${n === 2 ? 'Con dos cuentas se cansa el doble de rápido.' : 'Puede llevar dos cuentas, pero se cansará más.'}`,
      );
    }
    E.bots.forEach((b, i) => {
      if (!$('bm' + i)) return;
      const c = E.cl.find((x) => x.quien === 'bot' + (i + 1));
      pon('be' + i, c ? 'Lleva a ' + ficha(c.k).n : 'Libre');
      if (document.activeElement !== $('bm' + i)) $('bm' + i).value = b.m;
      if (document.activeElement !== $('bs' + i)) $('bs' + i).value = b.s;
    });
  }

  // ---------- Mejoras ----------
  const boton = (id) => `<button class="gold" id="${id}" style="flex:none;min-width:92px"></button>`;
  $('mejoras').innerHTML =
    `<div class="card"><div class="row"><h3>Gastos de cada día</h3><b id="gt"></b></div><p id="gd"></p></div><h2 class="px sec">Con la caja</h2>` +
    MEJORAS_EUR.map(
      (m, i) => `<div class="card row"><div><h3>${m.n}</h3><p>${m.d}</p></div>${boton('me' + i)}</div>`,
    ).join('') +
    `<h2 class="px sec">Con experiencia</h2>` +
    MEJORAS_XP.map(
      (m, i) =>
        `<div class="card row"><div><h3>${m.n} <span id="mn${i}"></span></h3><p>${m.d}</p></div>${boton('mx' + i)}</div>`,
    ).join('');
  MEJORAS_EUR.forEach(
    (m, i) =>
      ($('me' + i).onclick = () => {
        if (mejoraEur(E, m)) {
          E.dec++;
          di('win', `Estrenas: ${m.n.toLowerCase()}.`);
          pinta();
        }
      }),
  );
  MEJORAS_XP.forEach(
    (m, i) =>
      ($('mx' + i).onclick = () => {
        if (mejoraXp(E, m)) {
          E.dec++;
          di('op', `${m.n}: hecho.`);
          pinta();
        }
      }),
  );
  function pintaMejoras() {
    pon('gt', eur(gastos(E), 0));
    pon(
      'gd',
      `Alquiler ${ALQUILER} €, luz ${LUZ} €${E.socio ? ` y sueldo de ${SOCIOS[E.socio.k].n} ${E.socio.sueldo} €` : ''}. Tus clientes te pagan ${E.cl.reduce((s, c) => s + c.fija, 0)} € fijos al día, si no pasas su límite de pérdida, más tu parte de lo que les ganes.${E.deuda ? ` Debes ${E.deuda} € al banco.` : ''}`,
    );
    MEJORAS_EUR.forEach((m, i) => {
      pon('me' + i, E.mej[m.k] ? 'Comprado' : m.c + ' €');
      $('me' + i).disabled = !!E.mej[m.k] || E.caja < m.c;
    });
    MEJORAS_XP.forEach((m, i) => {
      const n = E.mej[m.k],
        lleno = n >= m.m;
      pon('mn' + i, n && m.m > 1 ? `(${n})` : '');
      pon('mx' + i, lleno ? 'Listo' : corto(precioXp(E, m)));
      $('mx' + i).disabled = lleno || E.xp < precioXp(E, m) || (m.k === 'curso' && !E.socio);
    });
  }

  // ---------- Pintar todo ----------
  function consejo() {
    if (!E.cl.length)
      return E.visita
        ? 'Alguien viene de camino. Mientras, pulsa Trabajar para ganar experiencia.'
        : 'Sin clientes no hay ingresos. Mañana vendrá alguien, si queda quien te conozca.';
    if (!E.socio) return 'Estás solo. En Equipo puedes contratar a Leo o a Sara.';
    const quieto = E.cl.find((c) => c.quien === 'tu' && !c.u.some(Boolean) && !c.ops);
    if (quieto && bolsaAbierta(E))
      return `El dinero de ${ficha(quieto.k).n} está parado. Opera tú o pásaselo a ${SOCIOS[E.socio.k].n} o a un bot.`;
    const mal = E.cl.find((c) => c.conf < 30);
    if (mal)
      return `${ficha(mal.k).n} está a punto de irse. Si su confianza baja a 10, se marcha con su dinero.`;
    if (diasDeCaja(E) < 3) return 'Queda poca caja. Necesitas que tus clientes ganen para cobrar comisión.';
    if (minuto(E) >= 1050) return 'La bolsa ha cerrado. Revisa tus cuentas y cierra el día.';
    if (E.dia === 1) return 'Toca los rótulos sobre las mesas para repartir a tus clientes.';
    return `Para dar el salto necesitas ${META_CONTENTOS} clientes con ${CONTENTO} de confianza y ${eur(META_CAJA, 0)} en caja.`;
  }
  function pinta() {
    const f = JSON.stringify([E.cl.map((c) => [c.k, c.quien]), E.socio?.k, E.mej.bot2]);
    if (f !== firma) {
      firma = f;
      montaClientes();
      montaEquipo();
    }
    const n = contentos(E),
      caja = E.caja - E.deuda,
      d = diasDeCaja(E);
    pon('net', eur(E.caja, 0));
    pon('vs', `Aguantas ${d} ${d === 1 ? 'día' : 'días'}`);
    signo('vs', d < 3 ? -1 : 1);
    pon('clock', `Día ${E.dia}, ${hora()}`);
    pon('mk', bolsaAbierta(E) ? 'Bolsa abierta' : 'Bolsa cerrada');
    pon('mc', `${n} de ${META_CONTENTOS}`);
    $('mcb').style.width = Math.min(100, (n / META_CONTENTOS) * 100) + '%';
    pon('me', `${eur(Math.max(0, caja), 0)} de ${eur(META_CAJA, 0)}`);
    $('meb').style.width = Math.max(0, Math.min(100, (caja / META_CAJA) * 100)) + '%';
    [0, 1, 3].forEach((v) => $('s' + v).setAttribute('aria-pressed', vel === v));
    [0, 1, 2, 3, 4].forEach((i) => {
      $('p' + i).hidden = i !== tab;
      $('t' + i).setAttribute('aria-selected', i === tab);
    });
    pon('tip', consejo());
    pintaClientes();
    pintaMercado();
    pintaEquipo();
    pintaMejoras();
    if (tab === 4) {
      const t = E.log.join('|');
      if ($('log').dataset.t !== t) {
        $('log').dataset.t = t;
        $('log').replaceChildren(
          ...(E.log.length ? E.log : ['Aquí se apunta todo lo que pasa.']).map((x) => crea('li', '', x)),
        );
      }
    }
    pon('xp', corto(E.xp));
    pon('xr', '+' + num(ritmo(E), 1) + ' / s');
    pon('sx', '+' + num(porClic(E), 1) + ' de experiencia');
    $('cerrar').disabled = minuto(E) < 1050;
    pon('cerrar', minuto(E) < 1050 ? 'Cerrar el día (desde las 17:30)' : 'Cerrar el día');
    pintaMesas();
    Room.draw(E, sel);
  }
  const coloca = (e, [x, y]) => {
    const w = e.offsetWidth;
    e.style.transform = `translate(${entre(x - w / 2, 4, $('scene').clientWidth - w - 4)}px,${y - e.offsetHeight}px)`;
  };
  // Rótulos sobre cada mesa: quién está, a quién lleva y cómo va. Se pueden tocar.
  const MESAS = [
    ['tag', () => 'Tú', (c) => c.quien === 'tu', () => Room.at],
    ['tag2', () => (E.socio ? SOCIOS[E.socio.k].n : ''), (c) => c.quien === 'socio', () => Room.atSocio],
    ['tag3', () => 'Bots', (c) => c.quien.startsWith('bot'), () => Room.atBots],
  ];
  const estado = (c) =>
    c.conf < 30 || hoy(E, c) * 100 <= -ficha(c.k).max * 0.7 ? 'mal' : c.conf >= CONTENTO ? 'bien' : 'normal';
  function pintaMesas() {
    for (const [id, nombre, suyo] of MESAS) {
      const e = $(id),
        suyos = E.cl.filter(suyo),
        n = nombre();
      e.hidden = !n;
      if (!n) continue;
      const base = suyos.reduce((s, c) => s + c.base, 0),
        r = base ? suyos.reduce((s, c) => s + valor(E, c), 0) / base - 1 : 0;
      const nota =
        id === 'tag2' && E.socio.libre ? 'tarde libre' : suyos.length ? pct(r) : id === 'tag' ? '' : 'libre';
      const f = JSON.stringify([n, nota, suyos.map((c) => [c.k, estado(c)])]);
      if (e.dataset.f === f) continue;
      e.dataset.f = f;
      e.setAttribute(
        'aria-label',
        `Mesa de ${n}: ${suyos.map((c) => ficha(c.k).n).join(', ') || 'sin clientes'}`,
      );
      e.replaceChildren(
        crea('span', '', n),
        ...suyos.map((c) => {
          const i = crea('img', estado(c));
          i.src = avatar(c.k);
          i.alt = '';
          return i;
        }),
        ...(nota ? [crea('span', suyos.length ? (r < 0 ? 'neg' : 'pos') : 's', nota)] : []),
      );
    }
  }
  const LLEVA = {
    tu: () => 'Lo llevas tú',
    socio: () => 'Lo lleva ' + SOCIOS[E.socio.k].n,
    bot1: () => 'Lo lleva el bot 1',
    bot2: () => 'Lo lleva el bot 2',
  };
  function abreMesa(id) {
    const [, nombre, suyo] = MESAS.find((m) => m[0] === id);
    const caja = crea('div');
    const monta = (aviso) => {
      caja.replaceChildren(
        ...(aviso ? [crea('p', 'neg', aviso)] : []),
        ...(E.cl.length ? [] : [crea('p', '', 'Todavía no tienes clientes que repartir.')]),
        ...E.cl.map((c) => {
          const d = crea('div', 'fila'),
            i = crea('img', 'av ' + estado(c)),
            mio = suyo(c),
            b = crea('button', mio ? '' : 'gold', mio ? (id === 'tag' ? 'Operar' : 'Quitar') : 'Asignar');
          i.src = avatar(c.k);
          i.alt = '';
          b.onclick = () => {
            if (mio && id === 'tag') {
              cuenta = c.k;
              tab = 1;
              $('dop').firstChild.click();
              return;
            }
            const bot = E.mej.bot2 && E.cl.some((x) => x.quien === 'bot1') ? 'bot2' : 'bot1';
            const no = asignar(E, c, mio || id === 'tag' ? 'tu' : id === 'tag2' ? 'socio' : bot);
            if (!no) {
              E.dec++;
              Snd.play('op');
            }
            monta(no);
          };
          const f = ficha(c.k);
          d.append(
            i,
            crea('b', '', `${f.n}, confianza ${Math.round(c.conf)}`),
            b,
            crea(
              'small',
              '',
              `${LLEVA[c.quien]()}. Tolera perder un ${num(f.max, f.max % 1 ? 1 : 0)} % al día.`,
            ),
          );
          if (mio && id !== 'tag') {
            const l = crea('div', 'seg tres');
            RIESGOS.forEach((t, k) => {
              const x = crea('button', '', t);
              x.setAttribute('aria-pressed', c.riesgo === k);
              x.onclick = () => {
                c.riesgo = k;
                E.dec++;
                monta();
              };
              l.append(x);
            });
            d.append(l);
          }
          return d;
        }),
      );
    };
    monta();
    pregunta(
      id === 'tag' ? 'Tu mesa' : id === 'tag2' ? `La mesa de ${nombre()}` : 'La torre de los bots',
      caja,
      [
        ['Listo', '', null],
        ...(id === 'tag'
          ? []
          : [
              [
                'Ver más detalles',
                '',
                () => {
                  tab = 2;
                },
              ],
            ]),
      ],
      id === 'tag2' ? E.socio.k : '',
    );
  }
  MESAS.forEach(
    ([id]) =>
      ($(id).onclick = () => {
        if (!ocupado) abreMesa(id);
      }),
  );
  Room.onframe = () => MESAS.forEach(([id, , , donde]) => coloca($(id), donde()));
  Room.oncat = (x, y) => {
    Snd.play('cat');
    flota('Prrr', x - 20, y - 30);
  };
  function flota(t, x, y) {
    if (calma) return;
    const e = crea('span', 'pop px', t);
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    $('scene').append(e);
    setTimeout(() => e.remove(), 900);
  }

  // ---------- Cierre del día ----------
  function cierre() {
    if (ocupado || minuto(E) < 1050) return;
    const res = cierraDia(E),
      caja = document.createDocumentFragment();
    for (const f of res.filas) {
      const d = crea('div', 'fila'),
        img = crea('img', 'av');
      img.src = avatar(f.k);
      img.alt = '';
      const motivo = f.seva
        ? 'Se marcha con su dinero.'
        : f.rota
          ? 'No has respetado lo que te pidió.'
          : f.parado
            ? E.cl.find((c) => c.k === f.k)?.quien === 'tu'
              ? 'Su dinero ha estado parado todo el día.'
              : 'Hoy no se encontró un buen momento para entrar.'
            : f.mas
              ? `Está encantado con el trabajo y añade ${eur(f.mas, 0)}.`.replace(
                  'Está encantado',
                  ['carmen', 'ines', 'marta'].includes(f.k) ? 'Está encantada' : 'Está encantado',
                )
              : f.fija
                ? `Cobras ${eur(f.fija, 0)} fijos${f.cobro ? ` y ${eur(f.cobro)} de éxito` : ''}.`
                : 'No te paga: has pasado su límite de pérdida.';
      d.append(
        img,
        crea('b', '', ficha(f.k).n),
        crea('b', f.r < 0 ? 'neg' : 'pos', pct(f.r)),
        crea(
          'small',
          '',
          `Confianza ${f.d >= 0 ? '+' : '−'}${Math.abs(f.d)}, ahora ${Math.round(f.conf)}. ${motivo}`,
        ),
      );
      caja.append(d);
    }
    const t = crea('div', 'cuentas'),
      cobrado = res.filas.reduce((s, f) => s + f.cobro + f.fija, 0);
    for (const [a, b] of [
      ['Cobras', conSigno(cobrado, 0)],
      ['Gastos', conSigno(-res.gastos, 0)],
      ['Caja', eur(E.caja, 0)],
    ])
      t.append(crea('span', '', a), crea('span', '', b));
    caja.append(t);
    if (res.aviso === 'prestamo')
      caja.append(
        crea(
          'p',
          'neg',
          `Te quedaste sin caja. El banco te presta ${PRESTAMO} €, pero no habrá una segunda vez.`,
        ),
      );
    if (res.aviso === 'pagada') caja.append(crea('p', 'pos', 'Devuelves el préstamo del banco.'));
    E.log.unshift(`Cierre del día ${E.dia}: cobras ${eur(cobrado, 0)}, gastas ${eur(res.gastos, 0)}.`);
    Snd.play(cobrado >= res.gastos ? 'win' : 'rev');
    pregunta(`Cierre del día ${E.dia}`, caja, [
      [E.fin ? 'Seguir' : 'Bajar la persiana', '', E.fin ? final : noche],
    ]);
    pinta();
  }
  $('cerrar').onclick = cierre;
  function velo(t, f) {
    ocupado = true;
    pon('veil', t);
    $('veil').classList.add('on');
    setTimeout(
      () => {
        f();
        $('veil').classList.remove('on');
        ocupado = false;
        ultimo = Date.now();
        pinta();
        guarda();
      },
      calma ? 50 : 1000,
    );
  }
  const noche = () =>
    velo('Hasta mañana…', () => {
      pasaNoche(E);
      E.log.unshift(`Día ${E.dia}: subes la persiana.`);
    });

  // ---------- Final ----------
  function final() {
    if (E.fin === 'quiebra') {
      Room.mood('sad', 999);
      Snd.mood(1);
      return pregunta(
        'El garaje cierra',
        `Dos veces sin dinero para pagar. Aguantaste ${E.dia} días.\n\nLo que más suele fallar: demasiados gastos antes de tener clientes contentos, o dejar el dinero parado.`,
        [['Volver a intentarlo', 'Empiezas el garaje de nuevo con lo que trajiste', nueva]],
      );
    }
    ocupado = true;
    Room.mood('win', 4);
    Room.end(1);
    Snd.play('win');
    Snd.mood(1);
    setTimeout(
      () => {
        const total = E.cl.reduce((s, c) => s + valor(E, c), 0);
        const txt = `Mesa de bots, nivel 2: salí del garaje en ${E.dia} días con ${E.cl.length} clientes y ${eur(total, 0)} ficticios gestionados.`;
        const sigue = () => {
          Room.end(0);
          Room.mood('', 0);
          Snd.mood(0);
          E.fin = 'visto';
          noche();
        };
        pregunta(
          'Nos vamos a la oficina',
          `Has tardado ${E.dia} días y ${Math.round(E.secs / 60)} minutos de juego.\n\n• Gestionas ${eur(total, 0)} de ${E.cl.length} clientes\n• Cobraste ${eur(E.ingresos, 0)} en total\n• ${E.idos ? `Perdiste ${E.idos} ${E.idos === 1 ? 'cliente' : 'clientes'} por el camino` : 'No perdiste a ningún cliente'}\n• Atendiste ${E.llamadas} ${E.llamadas === 1 ? 'llamada' : 'llamadas'} de clientes nerviosos\n\nLa oficina es el siguiente nivel y todavía no está construida.`,
          [
            [
              'Copiar mi resultado',
              '',
              () => {
                navigator.clipboard?.writeText(txt).then(
                  () => globo('Resultado copiado.', 4),
                  () => globo('No se pudo copiar.', 4),
                );
                sigue();
              },
            ],
            ['Seguir jugando aquí', '', sigue],
          ],
        );
      },
      calma ? 100 : 3500,
    );
  }

  // ---------- Botones generales ----------
  [0, 1, 2, 3, 4].forEach(
    (i) =>
      ($('t' + i).onclick = () => {
        tab = i;
        $('body').scrollTop = 0;
        pinta();
      }),
  );
  [0, 1, 3].forEach(
    (v) =>
      ($('s' + v).onclick = () => {
        vel = v;
        pinta();
      }),
  );
  $('study').onclick = () => {
    const v = porClic(E);
    E.xp += v;
    E.clics++;
    Room.boost();
    Snd.play('key');
    flota('+' + num(v, 1), Room.at[0] - 30 + Math.random() * 60, Room.at[1] - 20);
    pinta();
  };
  $('study').onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  $('snd').onclick = () => {
    Snd.toggle();
    $('snd').setAttribute('aria-pressed', Snd.on());
  };
  $('snd').setAttribute('aria-pressed', Snd.on());
  $('meta').onclick = () =>
    pregunta(
      'Para salir del garaje',
      `Al cerrar un día necesitas las dos cosas:\n\n• ${META_CONTENTOS} clientes con ${CONTENTO} o más de confianza\n• ${eur(META_CAJA, 0)} en caja, un mes de alquiler${E.deuda ? ', sin contar lo que debes' : ''}\n\nCómo cambia la confianza al cerrar:\n+12 si gana lo que esperaba\n+4 si gana menos\n−5 si pierde\n−6 si lo llevas tú y no mueves su dinero\n−18 si pierde más de su límite\n−10 más si no respetas lo que te pidió`,
      [['Entendido', '', null]],
    );

  // ---------- Menú, introducción y arranque ----------
  const FRASES = [
    'Cuarenta metros, una persiana que chirría y el coche de alguien que no sabemos quién es.',
    'La fianza y las mesas se han llevado casi todo tu dinero. El alquiler se paga cada día.',
    'Ya no operas para ti. Ahora la gente te confía sus ahorros.',
    'Gana su confianza, cuida a tu equipo y no te quedes sin caja.',
  ];
  function intro() {
    let i = 0,
      tm;
    ocupado = true;
    Room.focus(1);
    $('intro').hidden = false;
    const fin = () => {
      clearTimeout(tm);
      E.intro = 1;
      $('intro').hidden = true;
      Room.focus(0);
      ocupado = false;
      ultimo = Date.now();
      pinta();
      guarda();
    };
    const sigue = () => {
      clearTimeout(tm);
      if (i >= FRASES.length) return fin();
      pon('it', FRASES[i]);
      pon('inext', i === FRASES.length - 1 ? 'Subir la persiana' : 'Seguir');
      if (i === 2) Room.focus(0);
      i++;
      if (i < FRASES.length) tm = setTimeout(sigue, 6500);
    };
    $('inext').onclick = sigue;
    $('iskip').onclick = fin;
    sigue();
  }
  const cierraMenu = () => {
    $('menu').hidden = true;
    $('app').classList.remove('enmenu');
    ocupado = false;
    ultimo = Date.now();
  };
  function nueva() {
    E = nuevaPartida(equipaje() || {});
    firma = '';
    tab = 0;
    vel = 1;
    cuenta = '';
    resto = 0;
    Room.end(0);
    Room.mood('', 0);
    Room.visita('');
    Snd.mood(0);
    cierraMenu();
    pinta();
    guarda();
    intro();
  }
  function menu() {
    ocupado = true;
    if (E.intro) guarda();
    $('app').classList.add('enmenu');
    $('menu').hidden = false;
    const hay = !!E.intro,
      trae = equipaje();
    $('mgo').hidden = !hay;
    pon(
      'msub',
      `Día ${E.dia}, ${hora()}. Caja ${eur(E.caja, 0)}. ${E.cl.length} ${E.cl.length === 1 ? 'cliente' : 'clientes'}`,
    );
    pon('mnew', hay ? 'Empezar el garaje de nuevo' : 'Entrar en el garaje');
    $('mnew').className = hay ? '' : 'gold';
    pon(
      'mtx',
      hay || trae
        ? 'Clientes, socio y alquiler. Ahora el dinero no es tuyo.'
        : 'No has terminado la habitación, pero puedes entrar igual con una partida básica.',
    );
    (hay ? $('mgo') : $('mnew')).focus({ preventScroll: true });
  }
  $('mgo').onclick = () => {
    cierraMenu();
    pinta();
    if (E.fin === 'quiebra' || E.fin === 'ganado') final();
  };
  $('mnew').onclick = () => {
    if (!E.intro) return nueva();
    pregunta(
      '¿Empezar el garaje de nuevo?',
      'Se borra tu partida del garaje. La de la habitación no se toca.',
      [
        ['Borrar y empezar', '', nueva],
        ['Cancelar', '', menu],
      ],
    );
  };
  $('mhab').onclick = () => irA('Fase1/habitacion/index.html');
  $('reset').onclick = menu;

  function bucle() {
    const ahora = Date.now(),
      dt = Math.min(1.5, (ahora - ultimo) / 1000);
    ultimo = ahora;
    if (ocupado || document.hidden) return;
    E.secs += dt;
    E.xp += ritmo(E) * dt;
    resto += dt * vel * 4; // a x1, cada segundo son 4 minutos
    while (resto >= 1 && !ocupado) {
      resto--;
      if (minuto(E) < CIERRE) avanza(E, di);
      if (E.cola.length) atiende(E.cola.shift());
      else if (minuto(E) >= CIERRE) cierre();
    }
    if (ahora - guardado > 5000) {
      guardado = ahora;
      guarda();
    }
    pinta();
  }
  const previa = lee(CLAVE);
  E = previa?.v === 1 ? { ...nuevaPartida(), ...previa } : nuevaPartida(equipaje() || {});
  pinta();
  menu();
  setInterval(bucle, 250);
  addEventListener('pagehide', () => E.intro && guarda());
  document.fonts?.ready.then(pinta);
}
