// PANTALLA DE LA EMPRESA (fases 2 a 5): pinta el estado y convierte los toques en acciones.
// Aquí no hay reglas del juego: todo cambio pasa por Motor.aplica().
function iniciaEmpresa({ fase, titulo, lema, sede, sala: creaSala, frases, conLluvia = false, final }) {
  const C = Motor.consulta;
  const $ = (id) => document.getElementById(id);
  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CHICO = fase >= 3; // con mucha gente, los rótulos solo llevan caras
  const TORRE = fase === 5;

  // ---------- Piezas de la página ----------
  const PESTANAS = [
    ['cuentas', fase >= 4 ? 'Fondos' : 'Clientes'],
    ...(TORRE ? [['torre', 'Torre']] : []),
    ['mercado', 'Mercado'],
    ...(TORRE ? [] : [['equipo', 'Equipo']]),
    ['sede', TORRE ? 'Tecnología' : sede],
    ...(fase >= 3 ? [['control', 'Control']] : []),
    ['diario', 'Diario'],
  ];
  $('app').innerHTML = `
<section id="scene" aria-label="${titulo}">
  <canvas id="cv" role="img" aria-label="Escena 3D: ${titulo}"></canvas>
  <p id="no3d" hidden>Este navegador no puede mostrar la escena 3D. Puedes jugar igual con el panel.</p>
  <div id="rotulos"></div>
  <div class="hud"><div><span>Caja de la empresa</span><b class="px" id="net"></b><span id="vs"></span></div>
    <div class="r"><b class="px" id="clock"></b><span id="mk"></span><div class="sp" role="group" aria-label="Velocidad y sonido"><button id="snd" aria-label="Sonido">♪</button><button id="s0" aria-label="Pausa">II</button><button id="s1">x1</button><button id="s3">x3</button></div></div></div>
  <button id="toast" hidden></button>
  <button class="foot" id="metas" aria-label="Objetivos de la fase"></button>
  <div id="veil" class="px"></div>
  <div id="menu" hidden><h1 class="px">${titulo}</h1><p>${lema}</p><button class="gold" id="mgo">Seguir partida<small id="msub"></small></button><button id="mnew"></button><button id="mhab">Volver a la habitación</button></div>
  <div id="intro" hidden><p class="px" id="it"></p><button class="gold" id="inext">Seguir</button> <button id="iskip">Saltar</button></div>
</section>
<section id="panel" aria-label="Panel de juego">
  <div class="tabs" role="tablist">${PESTANAS.map(([id, t]) => `<button role="tab" id="t-${id}">${t}</button>`).join('')}</div>
  <div id="body"><p id="tip"></p><div id="guia" class="card" hidden><b id="guiaN"></b> <span id="guiaT"></span> <button id="guiaX">Saltar guía</button></div><div id="crisis" class="card aviso" hidden></div>${PESTANAS.map(([id]) => `<div id="p-${id}"></div>`).join('')}</div>
  <div class="go"><button class="gold px" id="study">Trabajar<small id="sx"></small></button><div id="xpb"><span class="s">${TORRE ? 'Investigación' : 'Experiencia'}</span><b class="px" id="xp">0</b><span class="s" id="xr"></span></div><div class="pie"><button id="solo" aria-pressed="false">Ver solo</button><button id="cerrar">Cerrar el día</button></div></div>
</section>`;
  if (!$('dlg')) {
    const d = document.createElement('dialog');
    d.id = 'dlg';
    d.innerHTML =
      '<div id="dcab"><img id="dimg" class="av" alt="" hidden><h2 class="px" id="dt1"></h2></div><div id="dt2"></div><div id="dop"></div>';
    document.body.append(d);
  }

  // ---------- Utilidades de pantalla ----------
  const num = (x, d = 2) =>
    new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
      useGrouping: 'always',
    }).format(x);
  const eur = (x, d = 0) => `${num(x, d)}\u00a0€`;
  const corto = (x) =>
    Math.abs(x) < 1e5
      ? num(Math.floor(x), 0)
      : new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 }).format(x);
  const eurCorto = (x) => `${corto(x)}\u00a0€`;
  const conSigno = (x) => (Math.abs(x) < 0.5 ? '' : x < 0 ? '−' : '+') + eurCorto(Math.abs(x));
  const pct = (x) => `${Math.abs(x) < 0.0005 ? '' : x < 0 ? '−' : '+'}${num(Math.abs(x) * 100, 1)}\u00a0%`;
  const pon = (id, t) => {
    const e = $(id);
    if (e && e.textContent !== t) e.textContent = t;
  };
  const crea = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const signo = (id, x) => ($(id).className = x < 0 ? 'neg' : 'pos');
  const caras = {};
  const cara = (id) => (caras[id] ??= Dibujos.avatar(id));
  const unDecimal = (x) => num(x, x % 1 ? 1 : 0);
  // Si el usuario tiene abierto un desplegable, no se lo cambiamos
  const elige = (id, v) => {
    const e = $(id);
    if (e && document.activeElement !== e) e.value = v;
  };

  // ---------- Estado ----------
  const Snd = creaSonido({ conLluvia });
  let E;
  let pestana = 'cuentas';
  let mercado = 'BTC';
  let cuenta = '';
  let parte = 0.5;
  let planta = 'trading';
  let vel = 1;
  let ultimo = Date.now();
  let resto = 0;
  let ocupado = true;
  let guardado = 0;
  let danada = false; // la partida guardada no se pudo cargar
  let solo = false; // la empresa funciona sola y tú miras
  let firma = '';
  // Guía del primer día en el garaje
  let guiaHecha = !!Guardado.lee().guiaGaraje;
  let guiaVista = false;
  let toques = 0;
  let guiaMarca = '';
  const Sala = creaSala();

  const guarda = () => Guardado.guarda({ empresa: E });
  Guardado.prepara(() => E && guarda());
  function haz(tipo, datos = {}) {
    const r = Motor.aplica(E, { tipo, ...datos });
    if (r.error) {
      globo(r.error);
      return null;
    }
    E = r.estado;
    r.eventos.forEach(anuncia);
    return r;
  }
  const SONIDOS = { noticia: 'news', campana: 'bell', bien: 'win', mal: 'blk', crisis: 'blk', op: 'op' };
  function anuncia(ev) {
    if (SONIDOS[ev.tipo]) Snd.play(SONIDOS[ev.tipo]);
    if (ev.tipo === 'noticia') globo(ev.texto, 'mercado', ev.mercado);
    if (ev.tipo === 'crisis' || ev.tipo === 'mal') globo(ev.texto, fase >= 3 ? 'control' : 'diario');
    if (ev.tipo === 'bien') Sala.animo('win');
    if (ev.tipo === 'mal' || ev.tipo === 'crisis') Sala.animo('sad');
    if (ev.tipo === 'auditoria') muestraAuditoria(ev.auditoria);
  }

  // ---------- Avisos y diálogos ----------
  const hora = () => `${Math.floor(C.minuto(E) / 60)}:${String(C.minuto(E) % 60).padStart(2, '0')}`;
  let reloj;
  let destino = [];
  function globo(texto, ...a) {
    destino = a;
    pon('toast', texto);
    $('toast').hidden = false;
    clearTimeout(reloj);
    reloj = setTimeout(() => ($('toast').hidden = true), 8000);
  }
  $('toast').onclick = () => {
    $('toast').hidden = true;
    if (destino[1]) mercado = destino[1];
    if (destino[0]) ve(destino[0]);
  };
  function ve(id) {
    pestana = id;
    if (TORRE && id !== 'torre') Sala.enfoca(null);
    $('body').scrollTop = 0;
    pinta();
  }
  // opciones: [texto, detalle, función]
  function pregunta(tituloDialogo, cuerpo, opciones, quien) {
    ocupado = true;
    pon('dt1', tituloDialogo);
    $('dt2').replaceChildren(cuerpo);
    $('dimg').hidden = !quien;
    if (quien) $('dimg').src = cara(quien);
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
    $('dop').firstChild.focus({ preventScroll: true });
    $('dlg').scrollTop = 0;
  }
  $('dlg').oncancel = (ev) => ev.preventDefault();

  // ---------- Lo que pasa durante el día ----------
  const exigencias = (f) => [
    `Se enfada si pierde más de un ${unDecimal(f.max)} % en un día`,
    `Espera ganar un ${unDecimal(f.min)} % al día`,
    ...(f.regla ? [REGLAS[f.regla]] : []),
  ];
  const tarifa = (fija, exito) => `${eur(fija)} al día y el ${num(exito * 100, 0)} % de lo que le ganes`;
  const contrato = (f) =>
    f.objetivo
      ? [
          `Contrato: ganar un ${unDecimal(f.objetivo)} % en ${f.plazo} días. Prima de ${eur(f.penaliza * 0.8)}; si pierde, pagas ${eur(f.penaliza)}`,
        ]
      : [];
  function atiende(q) {
    const responde = (opcion, despues) => () => {
      const r = haz('responder', { opcion });
      Sala.visita('');
      if (q.tipo === 'visita' && opcion < 2) {
        cuenta = q.cuenta;
        pestana = 'cuentas';
      } else Sala.animo('', 0);
      const txt = r?.eventos.find((x) => x.resultado)?.resultado;
      if (txt) globo(txt);
      despues?.();
    };
    if (q.tipo === 'visita') {
      const f = ficha(q.cuenta);
      Snd.play('puerta');
      Sala.visita(q.cuenta);
      Sala.animo('think', 600);
      pregunta(
        `${f.nombre} quiere hablar contigo`,
        `${f.detalle}. ${f.objetivo ? 'Pone' : 'Trae'} ${eur(f.capital)} ficticios.\n\n«${f.frase}»\n\n${[...exigencias(f), ...contrato(f)].map((x) => `• ${x}`).join('\n')}`,
        [
          ['Aceptar su oferta', `Te paga ${tarifa(f.fija, f.exito)}`, responde(0)],
          ['Pedir más', `${tarifa(f.fija, f.exito * 1.5)}, pero empieza desconfiando (−12)`, responde(1)],
          ['Decirle que no', 'No volverá', responde(2)],
        ],
        q.cuenta,
      );
    } else if (q.tipo === 'llamada') {
      const c = C.cuentaDe(E, q.cuenta);
      const f = ficha(q.cuenta);
      Snd.play('llama');
      Sala.animo('sad', 600);
      pregunta(
        `Llama ${f.nombre}`,
        `Hoy pierde un ${num(-C.hoy(E, c) * 100, 1)} % y su límite era el ${unDecimal(f.max)} %.\n\n«¿Qué está pasando con mi dinero?»`,
        [
          [
            'Vender y llevarlo yo',
            'Sales del mercado y la cuenta pasa a tus manos. −3 de confianza',
            responde(0),
          ],
          ['Explicárselo con calma', 'Te lleva media hora, y su dinero sigue invertido', responde(1)],
          ['Decirle que ahora no puedes', '−10 de confianza', responde(2)],
        ],
        q.cuenta,
      );
    } else if (q.tipo === 'queja') {
      const p = C.persona(E, q.persona);
      const extra = C.importe(E, 25);
      pregunta(
        `${PERSONAS[p.id].nombre} no puede más`,
        'Está al límite. Si sigue así, acertará como quien tira una moneda, y quizá se vaya.',
        [
          [
            'Darle el resto del día libre',
            'Recupera mucho ánimo, pero nadie hace su trabajo hasta mañana',
            responde(0),
          ],
          [
            `Pagarle un extra de ${eur(extra)}`,
            E.caja >= extra ? 'Recupera algo de ánimo y sigue trabajando' : 'No tienes tanto en caja',
            responde(1),
          ],
          ['Pedirle que aguante', p.animo < 12 ? 'Puede que se marche' : 'Pierde más ánimo', responde(2)],
        ],
        p.id,
      );
    } else if (q.tipo === 'dilema') {
      const t = C.textoDilema(E, q);
      Snd.play('rev');
      Sala.animo('think', 600);
      pregunta(
        t.titulo,
        t.texto,
        t.opciones.map(([a, b], i) => [a, b, responde(i, () => E.final === 'vendida' && terminaFase())]),
        q.persona,
      );
    }
  }

  // ---------- Cuentas ----------
  const RIESGOS = ['Prudente', 'Normal', 'Atrevido'];
  const nombreGestor = (g) =>
    g === 'tu'
      ? 'Tú'
      : g === 'torre'
        ? 'La torre'
        : g.startsWith('bot')
          ? `Bot ${g.slice(3)}`
          : PERSONAS[g].nombre;
  const gestores = () => [
    ...(TORRE ? ['torre'] : []),
    'tu',
    ...(TORRE ? [] : E.equipo.filter((p) => p.rol === 'gestor').map((p) => p.id)),
    ...(TORRE ? [] : Array.from({ length: Math.min(3, C.numBots(E)) }, (_, i) => `bot${i + 1}`)),
  ];
  function montaCuentas() {
    $('p-cuentas').replaceChildren(
      ...E.cuentas.map((c) => {
        const f = ficha(c.id);
        const d = crea('div', 'card');
        const id = c.id;
        d.innerHTML = `<div class="cli"><img class="av" alt="" src="${cara(id)}"><div><div class="row"><h3>${f.nombre}</h3><b id="cv-${id}"></b></div><div class="row s"><span>${f.detalle}</span><b id="ch-${id}"></b></div><div class="conf"><span>Confianza</span><span class="bar"><i id="cb-${id}"></i></span><span id="cc-${id}"></span></div></div></div>
<ul class="lista">${exigencias(f)
          .map((x, i) => `<li${i === 2 ? ` id="cr-${id}"` : ''}>${x}</li>`)
          .join('')}<li id="cf-${id}"></li>${c.contrato ? `<li id="ck-${id}"></li>` : ''}</ul>
<div class="act"><label>Lo lleva<select id="cq-${id}">${gestores()
          .map((g) => `<option value="${g}">${nombreGestor(g)}</option>`)
          .join(
            '',
          )}</select></label><label id="cl-${id}">Cómo<select id="cs-${id}">${RIESGOS.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label><button id="co-${id}" class="gold">Operar</button></div><p id="cd-${id}" style="margin-top:8px"></p>`;
        return d;
      }),
      ...(E.cuentas.length
        ? []
        : [
            Object.assign(crea('div', 'card'), {
              innerHTML: '<h3>Aún no tienes clientes</h3><p>Alguien está a punto de llamar.</p>',
            }),
          ]),
    );
    for (const { id } of E.cuentas) {
      $(`cq-${id}`).onchange = (ev) => {
        if (!haz('asignar', { cuenta: id, gestor: ev.target.value }))
          ev.target.value = C.cuentaDe(E, id).gestor;
        ev.target.blur();
        pinta();
      };
      $(`cs-${id}`).onchange = (ev) => {
        haz('riesgo', { cuenta: id, nivel: Number(ev.target.value) });
        ev.target.blur();
        pinta();
      };
      $(`co-${id}`).onclick = () => {
        cuenta = id;
        ve('mercado');
      };
    }
  }
  function pintaCuentas() {
    for (const c of E.cuentas) {
      const f = ficha(c.id);
      const r = C.hoy(E, c);
      const id = c.id;
      pon(`cv-${id}`, eurCorto(C.valor(E, c)));
      pon(`ch-${id}`, `Hoy ${pct(r)}`);
      signo(`ch-${id}`, r);
      pon(`cc-${id}`, String(Math.round(c.confianza)));
      $(`cb-${id}`).style.width = `${c.confianza}%`;
      $(`cb-${id}`).className = c.confianza >= Motor.CONTENTO ? 'bien' : c.confianza < 30 ? 'mal' : '';
      elige(`cq-${id}`, c.gestor);
      elige(`cs-${id}`, c.riesgo);
      $(`cl-${id}`).hidden = c.gestor === 'tu';
      $(`co-${id}`).hidden = c.gestor !== 'tu';
      if (f.regla) {
        $(`cr-${id}`).className = c.normaRota ? 'rota' : '';
        pon(
          `cr-${id}`,
          `${REGLAS[f.regla]}${f.regla === 'calma' ? ` (hoy van ${c.operaciones})` : ''}${c.normaRota ? '. Hoy no lo has cumplido' : ''}`,
        );
      }
      pon(`cf-${id}`, `Te paga ${tarifa(c.fija, c.exito)}`);
      if (c.contrato)
        pon(
          `ck-${id}`,
          `Contrato: lleva ${pct(C.valor(E, c) / c.contrato.inicio - 1)} de un ${unDecimal(c.contrato.objetivo)} %. ${c.contrato.quedan === 1 ? 'Acaba hoy' : `Quedan ${c.contrato.quedan} días`}`,
        );
      const dentro = Object.entries(c.posiciones).map(
        ([m, p]) => `${MERCADOS[m].nombre}${p.lado < 0 ? ' a la baja' : ''}`,
      );
      pon(
        `cd-${id}`,
        c.cortada
          ? 'Riesgos ha parado esta cuenta hasta mañana.'
          : dentro.length
            ? `Invertido en ${dentro.join(' y ')}. ${eurCorto(c.efectivo)} sin invertir.`
            : 'Todo en efectivo, sin invertir.',
      );
    }
  }

  // ---------- Mercado ----------
  const activa = () =>
    E.cuentas.find((c) => c.id === cuenta && c.gestor === 'tu') || E.cuentas.find((c) => c.gestor === 'tu');
  function montaMercado() {
    const ids = Object.keys(E.mercados);
    $('p-mercado').innerHTML =
      `<div class="card" id="nw"><h3 id="nwt"></h3><p id="nwd"></p></div><div id="sincuenta" class="card"><p>Aquí operas tú por las cuentas que llevas en persona. Asígnate alguna para comprar y vender.</p></div>
<div id="opera"><label>Operas con el dinero de<select id="cuenta">${E.cuentas
        .filter((c) => c.gestor === 'tu')
        .map((c) => `<option value="${c.id}">${ficha(c.id).nombre}</option>`)
        .join(
          '',
        )}</select></label><div class="row s" style="margin:8px 0 6px"><span>Parte de su efectivo</span><b id="cash"></b></div><div class="seg tres" role="group" aria-label="Parte del efectivo por compra">${[
        [0.25, '25 %'],
        [0.5, '50 %'],
        [1, 'Todo'],
      ]
        .map(([v, t]) => `<button data-parte="${v}">${t}</button>`)
        .join('')}</div></div>
${ids.map((id) => `<div class="card asset" id="as${id}"><div class="row"><div><h3><button id="an${id}" aria-label="Ver ${MERCADOS[id].nombre} en el monitor">${MERCADOS[id].nombre}</button></h3><p id="ad${id}"></p></div><div class="price"><span id="ap${id}"></span><small id="ac${id}"></small></div></div><p id="ah${id}"></p><div class="act" id="ax${id}"><button class="gold" id="ab${id}">Comprar</button><button id="av${id}">Cerrar</button>${E.mejoras.cortos ? `<button class="corto-btn" id="at${id}">Apostar a que baja</button>` : ''}</div></div>`).join('')}`;
    $('cuenta').onchange = (ev) => {
      cuenta = ev.target.value;
      ev.target.blur();
      pinta();
    };
    for (const b of document.querySelectorAll('[data-parte]')) {
      b.onclick = () => {
        parte = Number(b.dataset.parte);
        pinta();
      };
    }
    for (const id of ids) {
      const opera = (lado) => () => {
        mercado = id;
        haz('operar', { cuenta: activa().id, mercado: id, parte, lado });
        pinta();
      };
      $(`an${id}`).onclick = () => {
        mercado = id;
        pinta();
      };
      $(`ab${id}`).onclick = opera(1);
      if ($(`at${id}`)) $(`at${id}`).onclick = opera(-1);
      $(`av${id}`).onclick = () => {
        mercado = id;
        haz('cerrarPosicion', { cuenta: activa().id, mercado: id });
        pinta();
      };
    }
  }
  const ETIQUETAS = {
    rumor: 'Tu analista dice que es un rumor falso.',
    confirmada: 'Tu analista la da por confirmada.',
  };
  function pintaMercado() {
    const c = activa();
    const n = E.noticia;
    const apagon = E.apagon > E.minuto;
    pon('nwt', apagon ? 'No hay luz' : n ? n.texto : 'Sin noticias recientes');
    pon(
      'nwd',
      apagon
        ? `Nadie puede operar durante ${E.apagon - E.minuto} minutos.`
        : n
          ? `Hace ${E.minuto - n.desde} min. ${MERCADOS[n.mercado].nombre} va ${pct(E.mercados[n.mercado].precio / n.precio - 1)} desde entonces. ${n.etiqueta ? ETIQUETAS[n.etiqueta] : E.muebles.tele || fase > 2 ? `Suele hacerlo ${n.sentido > 0 ? 'subir' : 'bajar'}, pero no siempre.` : 'Piensa a quién afecta y cómo.'}`
          : 'Cuando pase algo, saldrá aquí.',
    );
    $('sincuenta').hidden = !!c;
    $('opera').hidden = !c;
    if (c) {
      cuenta = c.id;
      elige('cuenta', c.id);
      pon('cash', `Efectivo ${eurCorto(c.efectivo)}`);
    }
    for (const b of document.querySelectorAll('[data-parte]'))
      b.setAttribute('aria-pressed', Number(b.dataset.parte) === parte);
    for (const id in E.mercados) {
      const m = E.mercados[id];
      const ab = C.abierto(E, id);
      const r = m.precio / m.cierre - 1;
      $(`as${id}`).classList.toggle('on', id === mercado);
      pon(`ap${id}`, eur(m.precio, 2));
      pon(`ac${id}`, pct(r));
      signo(`ac${id}`, r);
      pon(`ad${id}`, `${MERCADOS[id].detalle}. Pronóstico: ${['baja', 'lateral', 'sube'][m.pronostico + 1]}`);
      $(`ax${id}`).hidden = !c;
      const p = c?.posiciones[id];
      const v = p && C.valorPosicion(E, id, p);
      pon(
        `ah${id}`,
        p
          ? `${ficha(c.id).nombre} tiene ${eurCorto(v)}${p.lado < 0 ? ' a la baja' : ''} (${conSigno(v - p.pagado)})`
          : ab
            ? ''
            : 'Cerrado ahora',
      );
      const nada = !ab || !c || apagon;
      $(`ab${id}`).disabled = nada || c.efectivo < 1 || p?.lado === -1;
      $(`av${id}`).disabled = nada || !p;
      if ($(`at${id}`)) $(`at${id}`).disabled = nada || c.efectivo < 1 || p?.lado === 1;
    }
  }

  // ---------- Equipo ----------
  const relacion = (p) =>
    p.vinculo >= 80
      ? 'Confía en ti a ciegas.'
      : p.vinculo >= 60
        ? 'Está a gusto contigo.'
        : p.vinculo >= 40
          ? 'Todavía os estáis conociendo.'
          : 'No se fía de ti.';
  const tarjetaPersona = (p) =>
    `<div class="card"><div class="cli"><img class="av" alt="" src="${cara(p.id)}"><div><div class="row"><h3>${PERSONAS[p.id].nombre}</h3><b id="pe-${p.id}"></b></div><p>${p.area ? AREAS[p.area].nombre : PERSONAS[p.id].detalle}</p><div class="conf"><span>Ánimo</span><span class="bar"><i id="pb-${p.id}"></i></span><span id="pa-${p.id}"></span></div></div></div><p id="pd-${p.id}" style="margin-top:8px"></p><div class="act">${fase === 4 && !p.area ? `<button class="gold" data-asciende="${p.id}">Ascender</button>` : ''}<button data-despide="${p.id}">Despedir</button></div></div>`;
  function montaEquipo() {
    if (TORRE) return;
    const fuera = Object.keys(PERSONAS).filter((id) => PERSONAS[id].desde <= fase && !C.persona(E, id));
    const bots = Array.from({ length: Math.min(3, C.numBots(E)) }, (_, i) => i);
    const maximo = { 2: 2, 3: 5, 4: 7 }[fase];
    $('p-equipo').innerHTML = `${E.equipo.map(tarjetaPersona).join('')}
${bots
  .map(
    (i) =>
      `<div class="card"><div class="row"><h3>Bot ${i + 1}</h3><b id="be${i}"></b></div><div class="act"><label>Mercado<select id="bm${i}">${Object.keys(
        E.mercados,
      )
        .map((id) => `<option value="${id}">${MERCADOS[id].nombre}</option>`)
        .join(
          '',
        )}</select></label><label>Estrategia<select id="bs${i}"><option value="tendencia">Tendencia</option><option value="rebote">Rebote</option>${E.taller.map((t, k) => `<option value="propia${k + 1}">${t.nombre}</option>`).join('')}</select></label></div></div>`,
  )
  .join('')}
<p class="s">Tendencia compra lo que sube y falla en un mercado lateral. Rebote compra lo que acaba de caer y falla si sigue cayendo.</p>
<h2 class="px sec">Taller de bots</h2><div class="card"><p>Inventa tu propia regla y pruébala con 30 días de precios antes de dejarle dinero de nadie.</p><div class="act">${E.taller.map((t, k) => `<button data-taller="${k}">${t.nombre}</button>`).join('')}${E.taller.length < 3 ? `<button class="gold" data-taller="${E.taller.length}">Crear un bot</button>` : ''}</div></div>
<h2 class="px sec">Contratar (${E.equipo.length} de ${maximo})</h2>${fuera.map((id) => `<div class="card row"><img class="av" alt="" src="${cara(id)}"><div style="flex:1"><h3>${PERSONAS[id].nombre}</h3><p>${PERSONAS[id].detalle}</p></div><button class="gold" data-contrata="${id}" style="flex:none">Contratar</button></div>`).join('')}`;
    for (const b of $('p-equipo').querySelectorAll('[data-contrata]')) {
      b.disabled = E.equipo.length >= maximo;
      b.onclick = () => {
        haz('contratar', { id: b.dataset.contrata });
        pinta();
      };
    }
    for (const b of $('p-equipo').querySelectorAll('[data-despide]'))
      b.onclick = () => despide(b.dataset.despide);
    for (const b of $('p-equipo').querySelectorAll('[data-asciende]'))
      b.onclick = () => asciende(b.dataset.asciende);
    for (const b of $('p-equipo').querySelectorAll('[data-taller]'))
      b.onclick = () => abreTaller(Number(b.dataset.taller));
    for (const i of bots) {
      const cambia = (clave) => (ev) => {
        haz('bot', { indice: i, [clave]: ev.target.value });
        ev.target.blur();
        pinta();
      };
      $(`bm${i}`).onchange = cambia('mercado');
      $(`bs${i}`).onchange = cambia('estrategia');
    }
  }
  function abreTaller(indice) {
    const { caja, lee } = pantallaTaller({
      regla: E.taller[indice] || {
        nombre: `Bot casero ${indice + 1}`,
        cuando: 'debajo',
        cuanto: 2,
        ventana: 60,
      },
      mercados: Object.keys(E.mercados).map((id) => [id, MERCADOS[id].nombre]),
      mercado: E.bots[0].mercado,
      coste: C.costeOperar(E, { gestor: 'bot1' }),
      pct,
    });
    pregunta(E.taller[indice] ? 'Ajustar el bot' : 'Nuevo bot', caja, [
      [
        'Guardar en el taller',
        'Después, elígelo como estrategia de un bot',
        () => {
          if (haz('taller', { indice, regla: lee() })) globo(`${E.taller[indice].nombre} está listo.`);
        },
      ],
      ['Salir sin guardar', '', null],
    ]);
  }
  function despide(id) {
    const p = C.persona(E, id);
    pregunta(
      `¿Despedir a ${PERSONAS[id].nombre}?`,
      `Le pagas tres días: ${eur(p.sueldo * 3)}. Sus cuentas pasan a ti y el resto del equipo pierde 6 de ánimo.`,
      [
        ['Despedir', '', () => haz('despedir', { id })],
        ['Dejarlo como está', '', null],
      ],
      id,
    );
  }
  function asciende(id) {
    const libres = Object.keys(AREAS).filter(
      (a) => !C.jefe(E, a) && (a !== 'operaciones' || C.persona(E, id).rol === 'gestor'),
    );
    pregunta(
      `Ascender a ${PERSONAS[id].nombre}`,
      libres.length
        ? 'Cobrará un 60 % más. Decidirá por su cuenta y solo te traerá lo importante.'
        : 'No queda ninguna jefatura libre.',
      [
        ...libres.map((a) => [AREAS[a].nombre, AREAS[a].detalle, () => haz('ascender', { id, area: a })]),
        ['Ahora no', '', null],
      ],
      id,
    );
  }
  function pintaEquipo() {
    if (TORRE) return;
    for (const p of E.equipo) {
      if (!$(`pe-${p.id}`)) continue;
      const n = C.cuentasDe(E, p.id).length;
      const max = C.limiteCuentas(E, p);
      const gestor = p.rol === 'gestor';
      pon(
        `pe-${p.id}`,
        p.libre ? 'Tarde libre' : gestor ? `${n} de ${max} cuentas` : p.area ? 'Al mando' : 'Trabajando',
      );
      pon(`pa-${p.id}`, String(Math.round(p.animo)));
      $(`pb-${p.id}`).style.width = `${p.animo}%`;
      $(`pb-${p.id}`).className = p.animo >= 55 ? 'bien' : p.animo < 25 ? 'mal' : '';
      pon(
        `pd-${p.id}`,
        `${gestor ? `Acierta cerca del ${Math.round(C.acierto(E, p) * 100)} % de las veces. ` : p.area ? `${AREAS[p.area].detalle} ` : ''}Cobra ${eur(p.sueldo)} al día. ${relacion(p)}${gestor && n === 2 && max === 2 ? ' Con dos cuentas se cansa más del doble.' : ''}`,
      );
    }
    E.bots.forEach((b, i) => {
      if (!$(`bm${i}`)) return;
      const c = E.cuentas.find((x) => x.gestor === `bot${i + 1}`);
      pon(`be${i}`, c ? `Lleva a ${ficha(c.id).nombre}` : 'Libre');
      elige(`bm${i}`, b.mercado);
      elige(`bs${i}`, b.estrategia);
    });
  }

  // ---------- Sede: mejoras y compras ----------
  const boton = (id) => `<button class="gold" id="${id}" style="flex:none;min-width:92px"></button>`;
  const fila = (m, id, extra = '') =>
    `<div class="card row"><div><h3>${m.nombre} ${extra}</h3><p>${m.detalle}</p></div>${boton(id)}</div>`;
  const comprables = Object.keys(COMPRAS).filter(
    (id) => COMPRAS[id].desde <= fase && COMPRAS[id].hasta >= fase,
  );
  const mejorables = Object.keys(MEJORAS_XP).filter((id) => MEJORAS_XP[id].desde <= fase);
  function montaSede() {
    $('p-sede').innerHTML = TORRE
      ? `<div class="card"><div class="row"><h3>Investigación</h3><b id="inv"></b></div><p id="invd"></p></div>${Object.keys(
          TECNOLOGIAS,
        )
          .map((id) => fila(TECNOLOGIAS[id], `te-${id}`))
          .join('')}`
      : `<div class="card"><div class="row"><h3>Gastos de cada día</h3><b id="gt"></b></div><p id="gd"></p></div><h2 class="px sec">Con la caja</h2>${comprables.map((id) => fila(COMPRAS[id], `me-${id}`)).join('')}<h2 class="px sec">Con experiencia</h2>${mejorables.map((id) => fila(MEJORAS_XP[id], `mx-${id}`, `<span id="mn-${id}"></span>`)).join('')}`;
    const pulsa = (id, tipo, datos) => {
      $(id).onclick = () => {
        haz(tipo, datos);
        pinta();
      };
    };
    if (TORRE) for (const id in TECNOLOGIAS) pulsa(`te-${id}`, 'investigar', { id });
    else {
      comprables.forEach((id) => pulsa(`me-${id}`, 'comprar', { id }));
      mejorables.forEach((id) => pulsa(`mx-${id}`, 'mejorar', { id }));
    }
  }
  const alDia = () =>
    `Tus clientes te pagan ${eurCorto(E.cuentas.reduce((s, c) => s + c.fija, 0))} fijos al día, si no pasas su límite de pérdida, más tu parte de lo que les ganes.${E.deuda ? ` Debes ${eur(E.deuda)} al banco.` : ''}`;
  function pintaSede() {
    if (TORRE) {
      const d = E.departamentos.investigacion;
      pon('inv', corto(E.investigacion));
      pon('invd', `La planta 3 genera ${Math.round(15 * d.nivel * (0.6 + 0.4 * d.presupuesto))} cada día.`);
      for (const id in TECNOLOGIAS) {
        const ya = E.tecnologias.includes(id);
        pon(`te-${id}`, ya ? 'Lista' : corto(TECNOLOGIAS[id].c));
        $(`te-${id}`).disabled = ya || E.investigacion < TECNOLOGIAS[id].c;
      }
      return;
    }
    pon('gt', eur(C.gastos(E)));
    pon(
      'gd',
      `Local y luz ${eur(C.gastos(E) - C.sueldos(E))}${E.equipo.length ? `, sueldos ${eur(C.sueldos(E))}` : ''}. ${alDia()}`,
    );
    for (const id of comprables) {
      pon(`me-${id}`, E.compras[id] ? 'Comprado' : eur(COMPRAS[id].c));
      $(`me-${id}`).disabled = !!E.compras[id] || E.caja < COMPRAS[id].c;
    }
    for (const id of mejorables) {
      const n = E.mejoras[id];
      const lleno = n >= MEJORAS_XP[id].m;
      pon(`mn-${id}`, n && MEJORAS_XP[id].m > 1 ? `(${n})` : '');
      pon(`mx-${id}`, lleno ? 'Listo' : corto(C.precioMejora(E, id)));
      $(`mx-${id}`).disabled = lleno || E.experiencia < C.precioMejora(E, id);
    }
  }

  // ---------- Torre ----------
  function montaTorre() {
    if (!TORRE) return;
    $('p-torre').innerHTML =
      `<div class="card"><div class="row"><h3>Ático: cuadro de mando</h3><b id="atg"></b></div><p id="atd"></p></div>
${Object.entries(DEPARTAMENTOS)
  .sort((a, b) => b[1].planta - a[1].planta)
  .map(
    ([id, d]) =>
      `<div class="card" id="dep-${id}"><div class="row"><h3>${d.planta}. ${d.nombre}</h3><b id="dn-${id}"></b></div><p>${d.detalle}</p>${d.carga ? `<div class="conf"><span>Carga</span><span class="bar"><i id="db-${id}"></i></span><span id="dc-${id}"></span></div>` : ''}<p id="dt-${id}" style="margin-top:6px"></p><label style="margin-top:8px">Presupuesto</label><div class="seg" role="group" aria-label="Presupuesto de ${d.nombre}">${PRESUPUESTOS.map((t, i) => `<button data-dep="${id}" data-nivel="${i}">${t}</button>`).join('')}</div><button class="gold" id="da-${id}" style="width:100%"></button></div>`,
  )
  .join('')}`;
    for (const b of $('p-torre').querySelectorAll('[data-dep]')) {
      b.onclick = () => {
        haz('presupuesto', { departamento: b.dataset.dep, nivel: Number(b.dataset.nivel) });
        eligePlanta(b.dataset.dep);
      };
    }
    for (const id in DEPARTAMENTOS) {
      $(`da-${id}`).onclick = () => {
        haz('ampliar', { departamento: id });
        eligePlanta(id);
      };
    }
  }
  function eligePlanta(id) {
    planta = id;
    Sala.enfoca?.(id);
    pinta();
  }
  const EFECTO = {
    servidores: () =>
      `${C.numBots(E)} bots trabajando. Operar cuesta un ${num(C.costeOperar(E, E.cuentas[0] || { gestor: 'torre' }) * 100, 2)} %.`,
    trading: () => `La torre acierta cerca del ${Math.round(C.aciertoTorre(E) * 100)} % de las veces.`,
    investigacion: () => `${corto(E.investigacion)} de investigación acumulada.`,
    riesgo: () =>
      C.saturacion(E, 'riesgo') <= 1
        ? 'Corta las pérdidas antes del límite y cubre un fallo en las auditorías.'
        : 'No da abasto: nadie corta las pérdidas.',
    comercial: () =>
      C.saturacion(E, 'comercial') <= 1
        ? 'Trae un fondo nuevo cada dos días si tienes buena reputación.'
        : 'No da abasto: la confianza baja cada día.',
  };
  function pintaTorre() {
    if (!TORRE) return;
    pon('atg', eurCorto(C.gestionado(E)));
    pon(
      'atd',
      `Gastas ${eur(C.gastos(E))} al día: edificio y luz, sueldos ${eur(C.sueldos(E))} y plantas ${eur(Object.values(E.departamentos).reduce((s, d) => s + C.costeDepartamento(d), 0))}. ${alDia()}`,
    );
    for (const id in DEPARTAMENTOS) {
      const d = E.departamentos[id];
      const s = C.saturacion(E, id);
      $(`dep-${id}`).className = `card asset${id === planta ? ' on' : ''}`;
      pon(`dn-${id}`, `Nivel ${d.nivel}`);
      if (DEPARTAMENTOS[id].carga) {
        $(`db-${id}`).style.width = `${Math.min(100, s * 100)}%`;
        $(`db-${id}`).className = s > 1 ? 'mal' : 'bien';
        pon(`dc-${id}`, `${Math.round(s * 100)} %`);
      }
      pon(
        `dt-${id}`,
        `${s > 1 ? 'Cuello de botella. ' : ''}${EFECTO[id]()} Cuesta ${eur(C.costeDepartamento(d))} al día.`,
      );
      pon(`da-${id}`, d.nivel >= 5 ? 'Al máximo' : `Ampliar por ${eur(C.costeAmpliar(E, id))}`);
      $(`da-${id}`).disabled = d.nivel >= 5 || E.caja < C.costeAmpliar(E, id);
    }
    for (const b of $('p-torre').querySelectorAll('[data-dep]'))
      b.setAttribute('aria-pressed', E.departamentos[b.dataset.dep].presupuesto === Number(b.dataset.nivel));
  }

  // ---------- Control ----------
  function montaControl() {
    if (fase < 3) return;
    $('p-control').innerHTML =
      `<div class="card"><div class="row"><h3>Próxima auditoría</h3><b id="aud"></b></div><div id="checks"></div></div>
<div class="card"><h3>Reputación</h3><div class="conf"><span class="bar"><i id="rb"></i></span><span id="rn"></span></div><p style="margin-top:6px">Sube con auditorías limpias y clientes contentos. Por debajo de 20, los clientes empiezan a irse.</p></div>
<div class="card" id="rivc"><div class="row"><h3>${RIVAL.nombre}, la competencia</h3><b id="rivn"></b></div><div class="conf"><span>Fuerza</span><span class="bar"><i id="rivb" class="mal"></i></span><span id="rivf"></span></div><p style="margin-top:6px">Crece cuando tus clientes pierden dinero y tu reputación baja.</p></div>
<div class="card"><h3>Cortar pérdidas</h3><p id="cod"></p><div class="seg tres" style="margin:8px 0 0">${[
        [50, 'Pronto'],
        [80, 'Normal'],
        [100, 'Al límite'],
      ]
        .map(([v, t]) => `<button data-corte="${v}">${t}</button>`)
        .join('')}</div></div>
<div class="card"><h3>Ante una noticia</h3><p id="ved"></p><div class="seg" style="grid-template-columns:1fr 1fr;margin:8px 0 0"><button data-verifica="0">Actuar ya</button><button data-verifica="1">Esperar y comprobar</button></div></div>
<div class="card"><h3>Tú frente a comprar y mantener</h3><div id="graf"></div></div>`;
    for (const b of $('p-control').querySelectorAll('[data-corte]')) {
      b.onclick = () => {
        haz('politica', { clave: 'corte', valor: Number(b.dataset.corte) });
        pinta();
      };
    }
    for (const b of $('p-control').querySelectorAll('[data-verifica]')) {
      b.onclick = () => {
        haz('politica', { clave: 'verificar', valor: b.dataset.verifica === '1' });
        pinta();
      };
    }
  }
  const puntoAuditoria = (p) => {
    const d = crea('div', 'check');
    d.append(
      crea('b', p.ok ? 'pos' : 'neg', p.ok ? '✓' : '✕'),
      crea('b', '', p.nombre),
      crea('small', '', p.texto),
    );
    return d;
  };
  function pintaControl() {
    if (fase < 3) return;
    const faltan = E.auditoria.dia - E.dia;
    pon('aud', faltan <= 0 ? 'Hoy, al cerrar' : faltan === 1 ? 'Mañana' : `En ${faltan} días`);
    const puntos = C.revision(E);
    const f = JSON.stringify(puntos);
    if ($('checks').dataset.f !== f) {
      $('checks').dataset.f = f;
      $('checks').replaceChildren(...puntos.map(puntoAuditoria));
    }
    const fuera = E.marcas.rivalComprada ? 'Es tuya' : E.marcas.rivalCerrada ? 'Ha cerrado' : '';
    $('rivc').hidden = !E.marcas.rivalLlega;
    pon('rivn', fuera || (E.rival.robados ? `Te ha quitado ${E.rival.robados}` : ''));
    pon('rivf', fuera ? '0' : String(Math.round(E.rival.fuerza)));
    $('rivb').style.width = `${fuera ? 0 : E.rival.fuerza}%`;
    pon('rn', String(Math.round(E.reputacion)));
    $('rb').style.width = `${E.reputacion}%`;
    $('rb').className = E.reputacion >= 60 ? 'bien' : E.reputacion < 30 ? 'mal' : '';
    const quien = TORRE ? C.saturacion(E, 'riesgo') <= 1 : C.conRol(E, 'riesgos') || C.jefe(E, 'riesgos');
    pon(
      'cod',
      quien
        ? `Se vende todo cuando un cliente pierde el ${E.politica.corte} % de lo que tolera.`
        : TORRE
          ? 'Riesgo y legal no da abasto: ahora nadie corta las pérdidas.'
          : 'Necesitas a alguien de riesgos para que funcione.',
    );
    pon(
      'ved',
      E.politica.verificar
        ? 'El equipo espera media hora: evita los rumores, pero llega tarde a lo bueno.'
        : 'El equipo actúa enseguida: gana más con las noticias ciertas y pierde con los rumores.',
    );
    for (const b of $('p-control').querySelectorAll('[data-corte]'))
      b.setAttribute('aria-pressed', Number(b.dataset.corte) === E.politica.corte);
    for (const b of $('p-control').querySelectorAll('[data-verifica]'))
      b.setAttribute('aria-pressed', (b.dataset.verifica === '1') === E.politica.verificar);
    pintaGrafico('graf');
  }
  function pintaGrafico(id) {
    const h = [{ dia: 0, tuyo: 100, mantener: 100 }, ...E.historico];
    const f = `${h.length}-${E.dia}`;
    if ($(id).dataset.f === f) return;
    $(id).dataset.f = f;
    if (h.length < 2)
      return $(id).replaceChildren(crea('p', '', 'El gráfico empieza al cerrar el primer día.'));
    const todos = h.flatMap((x) => [x.tuyo, x.mantener]);
    const min = Math.min(...todos);
    const max = Math.max(...todos);
    const linea = (k) =>
      h
        .map((x, i) => `${(i / (h.length - 1)) * 296 + 2},${116 - ((x[k] - min) / (max - min || 1)) * 108}`)
        .join(' ');
    const u = h[h.length - 1];
    $(id).innerHTML =
      `<svg class="grafico" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Evolución de tus clientes frente a comprar y mantener"><polyline points="${linea('mantener')}" fill="none" stroke="#8f8378" stroke-width="2" vector-effect="non-scaling-stroke"/><polyline points="${linea('tuyo')}" fill="none" stroke="#ffcb66" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="leyenda"><span><i style="background:#ffcb66"></i>Tú ${pct(u.tuyo / 100 - 1)}</span><span><i style="background:#8f8378"></i>Comprar y mantener ${pct(u.mantener / 100 - 1)}</span></div>`;
  }

  // ---------- Diario ----------
  $('p-diario').innerHTML =
    `${fase === 2 ? '<div class="card"><h3>Tú frente a comprar y mantener</h3><div id="graf"></div></div>' : ''}<div class="card"><h3 id="his"></h3><p id="hisd"></p></div><ul id="log"></ul><button id="reset">Volver al menú</button>`;
  function pintaDiario() {
    if (fase === 2) pintaGrafico('graf');
    pon('his', E.estilo ? `Empresa ${ESTILOS[E.estilo].nombre.toLowerCase()}` : 'Aún sin estilo');
    const n = E.memoria.length;
    pon(
      'hisd',
      n
        ? `${n === 1 ? 'Una decisión tuya todavía puede volver' : `${n} decisiones tuyas todavía pueden volver`}.`
        : 'No tienes nada pendiente. De momento.',
    );
    const t = E.diario.join('|');
    if ($('log').dataset.t === t) return;
    $('log').dataset.t = t;
    $('log').replaceChildren(
      ...(E.diario.length ? E.diario : ['Aquí se apunta todo lo que pasa.']).map((x) => crea('li', '', x)),
    );
  }

  // ---------- Rótulos sobre la escena ----------
  // Cada mesa es un botón: muestra quién está y a quién lleva, y al tocarlo se gestiona
  const estado = (c) =>
    c.confianza < 30 || C.hoy(E, c) * 100 <= -ficha(c.id).max * 0.7
      ? 'mal'
      : c.confianza >= Motor.CONTENTO
        ? 'bien'
        : 'normal';
  function mesas() {
    if (TORRE) {
      return [
        ...Object.entries(DEPARTAMENTOS).map(([id, d]) => ({
          id,
          punto: id,
          texto: CHICO && innerWidth < 600 ? d.nombre.split(' ')[0] : d.nombre,
          carga: d.carga ? C.saturacion(E, id) : null,
          abre: () => (eligePlanta(id), ve('torre'), $(`dep-${id}`).scrollIntoView({ block: 'nearest' })),
        })),
        { id: 'atico', punto: 'atico', texto: 'Ático', abre: () => ve('control') },
      ];
    }
    const lleva = (g) => C.cuentasDe(E, g);
    return [
      { id: 'tu', punto: 'tu', texto: 'Tú', cuentas: lleva('tu'), abre: () => abreMesa('tu') },
      ...E.equipo.map((p, i) => ({
        id: p.id,
        punto: `p${i}`,
        // En la planta hay mucha gente: el nombre sale al tocar a la persona, o si está agotada
        texto: fase === 4 && p.animo >= 25 ? '' : PERSONAS[p.id].nombre,
        persona: p,
        cuentas: lleva(p.id),
        abre: () => (p.rol === 'gestor' ? abreMesa(p.id) : abrePersona(p)),
      })),
      {
        id: 'bots',
        punto: 'bots',
        texto: 'Bots',
        cuentas: [1, 2, 3].flatMap((i) => lleva(`bot${i}`)),
        abre: () => abreMesa('bots'),
      },
      ...(fase >= 3
        ? [{ id: 'control', punto: 'control', texto: 'Control', abre: () => ve('control') }]
        : []),
    ];
  }
  const rotulos = new Map();
  function pintaRotulos() {
    const lista = mesas();
    for (const [id, r] of rotulos) {
      if (!lista.some((m) => m.id === id)) {
        r.boton.remove();
        rotulos.delete(id);
      }
    }
    for (const m of lista) {
      let r = rotulos.get(m.id);
      if (!r) {
        r = { boton: crea('button', `tag${CHICO ? ' chico' : ''}`) };
        r.boton.id = `tag-${m.id}`;
        r.boton.onclick = () => !ocupado && rotulos.get(m.id).mesa.abre();
        $('rotulos').append(r.boton);
        rotulos.set(m.id, r);
      }
      r.mesa = m;
      const cs = m.cuentas || [];
      const base = cs.reduce((s, c) => s + c.base, 0);
      const hoy = base ? cs.reduce((s, c) => s + C.valor(E, c), 0) / base - 1 : 0;
      const nota = m.persona?.libre ? 'libre' : cs.length && !CHICO ? pct(hoy) : '';
      const f = JSON.stringify([
        m.texto,
        nota,
        cs.map((c) => [c.id, estado(c)]),
        m.persona && m.persona.animo < 25,
        m.carga && Math.round(m.carga * 20),
        m.id === planta && TORRE,
      ]);
      if (r.firma === f) continue;
      r.firma = f;
      r.boton.classList.toggle('sel', TORRE && m.id === planta && pestana === 'torre');
      r.boton.setAttribute(
        'aria-label',
        `${m.persona ? PERSONAS[m.id].nombre : m.texto}${cs.length ? `: ${cs.map((c) => ficha(c.id).nombre).join(', ')}` : ''}`,
      );
      // Con mucha gente no caben las caras de los clientes: se pone un punto de color por cada uno
      const marca = (c) =>
        CHICO
          ? crea('i', `punto ${estado(c)}`)
          : Object.assign(crea('img', estado(c)), { src: cara(c.id), alt: '' });
      const piezas = [];
      if (m.texto) piezas.push(crea('span', m.persona && m.persona.animo < 25 ? 'neg' : '', m.texto));
      piezas.push(...cs.map(marca));
      if (m.carga != null) {
        const c = crea('span', 'carga');
        const i = crea('i', m.carga > 1 ? 'mal' : '');
        i.style.width = `${Math.min(100, m.carga * 100)}%`;
        c.append(i);
        piezas.push(c);
      }
      if (nota) piezas.push(crea('span', cs.length ? (hoy < 0 ? 'neg' : 'pos') : 's', nota));
      r.boton.replaceChildren(...piezas);
    }
  }
  // Coloca cada rótulo sobre su mesa. Si dos se pisan, el de detrás sube
  Sala.alPintar = () => {
    const ancho = $('scene').clientWidth;
    const alto = $('scene').clientHeight;
    const puestos = [];
    const lista = [...rotulos.values()].sort(
      (a, b) => (Sala.puntos[b.mesa.punto]?.[1] || 0) - (Sala.puntos[a.mesa.punto]?.[1] || 0),
    );
    for (const { boton: b, mesa } of lista) {
      const p = Sala.puntos[mesa.punto];
      b.hidden = !p || !b.childElementCount;
      if (b.hidden) continue;
      const w = b.offsetWidth;
      const h = b.offsetHeight;
      const x = Math.max(4, Math.min(ancho - w - 4, p[0] - w / 2));
      let y = p[1] - h;
      for (const q of puestos)
        if (x < q.x + q.w + 3 && q.x < x + w + 3 && y < q.y + h + 2 && q.y < y + h + 2) y = q.y - h - 3;
      // En la torre, la cabecera y los objetivos tapan parte del edificio: ahí no se pone rótulo
      if (TORRE && ((y < 88 && x < 150) || (y < 112 && x + w > ancho - 200) || y < 4 || y + h > alto - 46)) {
        b.hidden = true;
        continue;
      }
      puestos.push({ x, y, w });
      b.style.transform = `translate(${x}px,${y}px)`;
    }
  };
  Sala.alTocar = (que, x, y) => {
    if (ocupado) return;
    if (que === 'gato') {
      Snd.play('cat');
      return flota('Prrr', x - 20, y - 30);
    }
    [...rotulos.values()].find((r) => r.mesa.punto === que)?.mesa.abre();
  };
  function flota(t, x, y) {
    if (calma) return;
    const e = crea('span', 'pop px', t);
    e.style.left = `${x}px`;
    e.style.top = `${y}px`;
    $('scene').append(e);
    setTimeout(() => e.remove(), 900);
  }
  function abrePersona(p) {
    const n = PERSONAS[p.id];
    pregunta(
      n.nombre,
      `${p.area ? `${AREAS[p.area].nombre}. ${AREAS[p.area].detalle}` : n.detalle}\n\nÁnimo ${Math.round(p.animo)}. Cobra ${eur(p.sueldo)} al día.`,
      [
        ['Cerrar', '', null],
        ['Ver todo el equipo', '', () => ve('equipo')],
      ],
      p.id,
    );
  }
  function abreMesa(id) {
    const caja = crea('div');
    const suya = (c) => (id === 'bots' ? c.gestor.startsWith('bot') : c.gestor === id);
    const monta = (aviso) => {
      caja.replaceChildren(
        ...(aviso ? [crea('p', 'neg', aviso)] : []),
        ...(E.cuentas.length ? [] : [crea('p', '', 'Todavía no tienes clientes que repartir.')]),
        ...E.cuentas.map((c) => {
          const f = ficha(c.id);
          const mia = suya(c);
          const d = crea('div', 'fila');
          const i = Object.assign(crea('img', `av ${estado(c)}`), { src: cara(c.id), alt: '' });
          const b = crea('button', mia ? '' : 'gold', mia ? (id === 'tu' ? 'Operar' : 'Quitar') : 'Asignar');
          b.onclick = () => {
            if (mia && id === 'tu') {
              cuenta = c.id;
              $('dop').firstChild.click();
              return ve('mercado');
            }
            const libre =
              [1, 2, 3].find((n) => n <= Math.min(3, C.numBots(E)) && !C.cuentasDe(E, `bot${n}`).length) || 1;
            const r = Motor.aplica(E, {
              tipo: 'asignar',
              cuenta: c.id,
              gestor: mia || id === 'tu' ? 'tu' : id === 'bots' ? `bot${libre}` : id,
            });
            E = r.estado;
            if (!r.error) Snd.play('op');
            monta(r.error);
          };
          const l = nombreGestor(c.gestor);
          d.append(
            i,
            crea('b', '', `${f.nombre}, confianza ${Math.round(c.confianza)}`),
            b,
            crea(
              'small',
              '',
              `${c.gestor === 'tu' ? 'Lo llevas tú' : `Lo lleva ${l[0].toLowerCase() === 'b' ? l.toLowerCase().replace('bot', 'el bot') : l}`}. Tolera perder un ${unDecimal(f.max)} % al día.`,
            ),
          );
          if (mia && id !== 'tu') {
            const s = crea('div', 'seg tres');
            RIESGOS.forEach((t, k) => {
              const x = crea('button', '', t);
              x.setAttribute('aria-pressed', c.riesgo === k);
              x.onclick = () => {
                E = Motor.aplica(E, { tipo: 'riesgo', cuenta: c.id, nivel: k }).estado;
                monta();
              };
              s.append(x);
            });
            d.append(s);
          }
          return d;
        }),
      );
    };
    monta();
    pregunta(
      id === 'tu' ? 'Tu mesa' : id === 'bots' ? 'Los bots' : `La mesa de ${PERSONAS[id].nombre}`,
      caja,
      [['Listo', '', null], ...(id === 'tu' ? [] : [['Ver más detalles', '', () => ve('equipo')]])],
      PERSONAS[id] ? id : '',
    );
  }

  // ---------- Pintar todo ----------
  const valorMeta = ([, a, , tipo]) => (tipo === 'eur' ? eurCorto(a) : num(Math.floor(a), 0));
  const topeMeta = ([, , b, tipo]) => (tipo === 'eur' ? eurCorto(b) : num(b, 0));
  function consejo() {
    if (C.objetivoCumplido(E) && E.final === 'visto')
      return 'Ya puedes dar el salto. Toca la barra de objetivos cuando quieras.';
    if (E.crisis)
      return 'En una crisis casi todo baja. El oro suele aguantar, y quien sabe operar a la baja también.';
    if (!E.cuentas.length)
      return E.visita
        ? 'Alguien viene de camino. Mientras, pulsa Trabajar para ganar experiencia.'
        : 'Sin clientes no hay ingresos. Quizá mañana venga alguien.';
    if (!TORRE && !E.equipo.length) return 'Estás solo. En Equipo puedes contratar a alguien.';
    if (TORRE) {
      const peor = Object.keys(DEPARTAMENTOS).sort((a, b) => C.saturacion(E, b) - C.saturacion(E, a))[0];
      if (C.saturacion(E, peor) > 1)
        return `${DEPARTAMENTOS[peor].nombre} no da abasto. Amplíalo o súbele el presupuesto.`;
    }
    const quieta = E.cuentas.find(
      (c) => c.gestor === 'tu' && !c.operaciones && !Object.keys(c.posiciones).length,
    );
    if (quieta && C.bolsaAbierta(E))
      return `El dinero de ${ficha(quieta.id).nombre} está parado. Opera tú o pásaselo a alguien.`;
    const mal = E.cuentas.find((c) => c.confianza < 30);
    if (mal)
      return `${ficha(mal.id).nombre} está a punto de irse. Si su confianza baja a 10, se marcha con su dinero.`;
    if (C.diasDeCaja(E) < 3) return 'Queda poca caja. Necesitas que tus clientes ganen para cobrar comisión.';
    if (fase >= 3 && E.auditoria.dia - E.dia <= 1) {
      const p = C.revision(E).find((x) => !x.ok);
      if (p) return `Auditoría a la vista. Falla: ${p.nombre.toLowerCase()}. ${p.texto}.`;
    }
    if (C.minuto(E) >= Motor.CIERRE_BOLSA) return 'La bolsa ha cerrado. Revisa tus cuentas y cierra el día.';
    return TORRE
      ? 'Toca una planta para repartir su presupuesto.'
      : 'Toca los rótulos sobre las mesas para repartir el trabajo.';
  }
  function acabaGuia() {
    guiaHecha = true;
    Guardado.guarda({ guiaGaraje: true });
    if (guiaVista) globo('Ya sabes lo básico. Arriba tienes lo que pide el garaje para dar el salto.');
  }
  function pintaGuia() {
    let g = null;
    if (!guiaHecha && fase === 2) {
      const socio = E.equipo.find((p) => p.id === 'leo' || p.id === 'sara');
      g = Guia.muestra(E, toques, socio ? PERSONAS[socio.id].nombre : '');
      if (!g) acabaGuia();
    }
    if (solo) g = null;
    if (g) guiaVista = true;
    $('guia').hidden = !g;
    $('tip').hidden = !!g;
    if (g) {
      pon('guiaN', `Paso ${g.numero} de ${g.total}.`);
      pon('guiaT', g.texto);
    }
    const marca = g?.marca || '';
    if (marca !== guiaMarca) {
      if (guiaMarca) $(guiaMarca)?.classList.remove('guiado');
      if (marca) $(marca)?.classList.add('guiado');
      guiaMarca = marca;
    }
  }
  // Con dos objetivos se ven los dos; con más, un resumen que se abre al tocarlo
  function pintaMetas() {
    const todas = C.objetivos(E);
    const hechas = todas.filter((m) => m[1] >= m[2]).length;
    const media = todas.reduce((t, m) => t + Math.max(0, Math.min(1, m[1] / m[2])), 0) / todas.length;
    const filas =
      todas.length > 2
        ? [['Objetivos de la fase (toca para verlos)', `${hechas} de ${todas.length}`, media]]
        : todas.map((m) => [m[0], `${valorMeta(m)} de ${topeMeta(m)}`, m[1] / m[2]]);
    if ($('metas').childElementCount !== filas.length) {
      $('metas').innerHTML = filas
        .map(
          (_, i) =>
            `<span class="meta"><span><span id="mn${i}"></span><span id="mt${i}"></span></span><span class="bar" style="display:block"><i id="mb${i}"></i></span></span>`,
        )
        .join('');
    }
    filas.forEach(([nombre, valor, avance], i) => {
      pon(`mn${i}`, nombre);
      pon(`mt${i}`, valor);
      $(`mb${i}`).style.width = `${Math.max(0, Math.min(100, avance * 100))}%`;
      $(`mb${i}`).className = avance >= 1 ? 'bien' : '';
    });
    $('toast').style.bottom = `${24 + filas.length * 33}px`;
  }
  function pinta() {
    const f = JSON.stringify([
      E.cuentas.map((c) => [c.id, c.gestor]),
      E.equipo.map((p) => [p.id, p.rol, p.area]),
      E.taller.map((t) => t.nombre),
      C.numBots(E),
      !!E.mejoras.cortos,
    ]);
    if (f !== firma) {
      firma = f;
      montaCuentas();
      montaMercado();
      montaEquipo();
    }
    const d = C.diasDeCaja(E);
    pon('net', eurCorto(E.caja));
    pon('vs', `Aguantas ${d} ${d === 1 ? 'día' : 'días'}`);
    signo('vs', d < 3 ? -1 : 1);
    pon('clock', `Día ${E.dia}, ${hora()}`);
    pon('mk', E.apagon > E.minuto ? 'Sin luz' : C.bolsaAbierta(E) ? 'Bolsa abierta' : 'Bolsa cerrada');
    pintaMetas();
    [0, 1, 3].forEach((v) => $(`s${v}`).setAttribute('aria-pressed', vel === v));
    for (const [id] of PESTANAS) {
      $(`p-${id}`).hidden = id !== pestana;
      $(`t-${id}`).setAttribute('aria-selected', id === pestana);
    }
    $('crisis').hidden = !E.crisis;
    if (E.crisis)
      pon(
        'crisis',
        `Crisis en los mercados. ${E.crisis.quedan === 1 ? 'Queda un día' : `Quedan ${E.crisis.quedan} días`}.`,
      );
    pon('tip', consejo());
    pintaGuia();
    // Solo se repinta la pestaña que se ve
    ({
      cuentas: pintaCuentas,
      mercado: pintaMercado,
      equipo: pintaEquipo,
      sede: pintaSede,
      torre: pintaTorre,
      control: pintaControl,
      diario: pintaDiario,
    })[pestana]();
    pintaRotulos();
    pon('xp', corto(TORRE ? E.investigacion : E.experiencia));
    pon('xr', TORRE ? 'Se gasta en Tecnología' : `+${num(C.ritmo(E), 1)} / s`);
    pon('sx', `+${num(C.porTrabajo(E), 1)} de ${TORRE ? 'investigación' : 'experiencia'}`);
    const puede = C.minuto(E) >= Motor.CIERRE_BOLSA;
    $('cerrar').disabled = !puede;
    pon('cerrar', puede ? 'Cerrar el día' : 'Cerrar a las 17:30');
    pon('solo', solo ? 'Tomar el mando' : 'Ver solo');
    $('solo').setAttribute('aria-pressed', solo);
    $('app').classList.toggle('solo', solo);
    Sala.pinta(E, mercado, planta);
  }

  // ---------- Cierre del día ----------
  function muestraAuditoria(a) {
    const caja = crea('div');
    caja.append(
      ...a.puntos.map(puntoAuditoria),
      crea(
        'p',
        a.fallos ? 'neg' : 'pos',
        a.fallos
          ? `Multa de ${eur(a.multa)} y −${9 * a.fallos} de reputación.`
          : 'Todo en orden. +10 de reputación.',
      ),
    );
    pregunta(a.fallos ? 'Auditoría con fallos' : 'Auditoría limpia', caja, [['Entendido', '', null]]);
    return caja;
  }
  const PORQUE = (f) => {
    const n = ficha(f.cuenta);
    if (f.seVa) return 'Se marcha con su dinero.';
    if (f.normaRota) return 'No has respetado lo que te pidió.';
    if (f.contrato?.ok)
      return `Contrato cumplido (${pct(f.contrato.r / 100)}): prima de ${eur(f.contrato.dinero)}, y amplía.`;
    if (f.contrato?.ok === false)
      return `Contrato fallado (${pct(f.contrato.r / 100)}): pagas ${eur(-f.contrato.dinero)}.`;
    if (f.parada)
      return f.gestor === 'tu'
        ? 'Su dinero ha estado parado todo el día.'
        : 'Hoy no se encontró un buen momento para entrar.';
    if (f.amplia) return `Está feliz con el trabajo y añade ${eur(f.amplia)}.`;
    if (!f.fija) return 'No te paga: has pasado su límite de pérdida.';
    return `Cobras ${eurCorto(f.fija)} fijos${f.exito >= 1 ? ` y ${eurCorto(f.exito)} de éxito` : ''}${n.objetivo ? '' : ''}.`;
  };
  function cierre() {
    if (ocupado || C.minuto(E) < Motor.CIERRE_BOLSA) return;
    const antes = { ...E.comparacion };
    const r = haz('cerrarDia');
    if (!r) return;
    const { filas, gasto, aviso, auditoria } = r.eventos.find((x) => x.tipo === 'cierre');
    const caja = document.createDocumentFragment();
    const cobrado = filas.reduce((s, f) => s + f.exito + f.fija + (f.contrato?.dinero || 0), 0);
    const neto = cobrado - gasto - (auditoria?.multa || 0);
    const hayClientes = filas.length > 0;
    const tuyo = E.comparacion.tuyo / antes.tuyo - 1;
    const mantener = E.comparacion.mantener / antes.mantener - 1;
    // Primero, el día en tres líneas
    const cuentasDia = crea('div', 'cuentas');
    const dato = (a, b, clase) => cuentasDia.append(crea('span', '', a), crea('span', clase || '', b));
    dato('Resultado', conSigno(neto) || eur(0), neto < 0 ? 'neg' : 'pos');
    dato('Caja', eurCorto(E.caja));
    if (hayClientes) dato('Tus clientes', `${pct(tuyo)} (mantener, ${pct(mantener)})`);
    caja.append(cuentasDia);
    const filaCliente = (f) => {
      const d = crea('div', 'fila');
      d.append(
        Object.assign(crea('img', 'av'), { src: cara(f.cuenta), alt: '' }),
        crea('b', '', ficha(f.cuenta).nombre),
        crea('b', f.r < 0 ? 'neg' : 'pos', pct(f.r)),
        crea(
          'small',
          '',
          `Confianza ${f.cambio >= 0 ? '+' : '−'}${Math.abs(f.cambio)}, ahora ${Math.round(f.confianza)}. ${PORQUE(f)}`,
        ),
      );
      return d;
    };
    // Después, lo que pide atención
    const fallados = auditoria?.puntos.filter((p) => !p.ok) || [];
    if (auditoria)
      caja.append(
        crea(
          'p',
          fallados.length ? 'neg' : 'pos',
          fallados.length
            ? `Auditoría con fallos: multa de ${eur(auditoria.multa)} y −${9 * fallados.length} de reputación.`
            : 'Auditoría limpia: +10 de reputación.',
        ),
        ...fallados.map(puntoAuditoria),
      );
    const preocupa = (f) =>
      f.seVa || f.normaRota || !f.fija || f.confianza < 30 || (f.contrato && f.contrato.ok !== true);
    const malos = filas.filter(preocupa);
    if (malos.length) caja.append(crea('h3', '', 'Necesita tu atención'), ...malos.map(filaCliente));
    // Y el resto, plegado
    const resto = filas.filter((f) => !preocupa(f));
    if (resto.length || hayClientes) {
      const mas = crea('details');
      const desglose = crea('div', 'cuentas');
      for (const [a, b] of [
        ['Cobras', conSigno(cobrado)],
        ['Gastos', conSigno(-gasto)],
      ])
        desglose.append(crea('span', '', a), crea('span', '', b));
      mas.append(
        crea(
          'summary',
          '',
          resto.length
            ? `${malos.length ? 'El resto' : 'Todo tranquilo'}: ${resto.length} ${resto.length === 1 ? 'cliente' : 'clientes'}`
            : 'Cobros y gastos',
        ),
        ...resto.map(filaCliente),
        desglose,
      );
      caja.append(mas);
    }
    if (aviso === 'prestamo')
      caja.append(
        crea(
          'p',
          'neg',
          `Te quedaste sin caja. El banco te presta ${eur(Motor.PRESTAMO[fase])}, pero no habrá una segunda vez.`,
        ),
      );
    if (aviso === 'pagada') caja.append(crea('p', 'pos', 'Devuelves el préstamo del banco.'));
    Snd.play(cobrado >= gasto ? 'win' : 'rev');
    const acaba = E.final === 'ganado' || E.final === 'quiebra';
    // En «Ver solo» basta un cartel; el resumen completo solo sale si algo acaba o hay problemas de verdad
    if (solo && !acaba && !aviso && !fallados.length && !malos.some((f) => f.seVa))
      return velo(`Día ${E.dia}: ${conSigno(neto) || eur(0)}`, () => haz('pasarNoche'), 1300);
    pregunta(`Cierre del día ${E.dia}`, caja, [
      [acaba ? 'Seguir' : 'Hasta mañana', '', acaba ? terminaFase : noche],
    ]);
    pinta();
  }
  $('cerrar').onclick = cierre;
  function velo(texto, f, espera = 900) {
    ocupado = true;
    pon('veil', texto);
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
      calma ? 50 : espera,
    );
  }
  const noche = () => velo('Hasta mañana…', () => haz('pasarNoche'));

  // ---------- Final de la fase ----------
  const resumen = () => [
    `Gestionas ${eurCorto(C.gestionado(E))} de ${E.cuentas.length} ${E.cuentas.length === 1 ? 'cliente' : 'clientes'}`,
    `Has cobrado ${eurCorto(E.ingresos)} desde el garaje`,
    E.perdidos
      ? `Perdiste ${E.perdidos} ${E.perdidos === 1 ? 'cliente' : 'clientes'} por el camino`
      : 'No has perdido a ningún cliente',
    `Tus clientes ${pct(E.comparacion.tuyo / 100 - 1)}; comprar y mantener ${pct(E.comparacion.mantener / 100 - 1)}`,
  ];
  function terminaFase() {
    if (E.final === 'vendida') {
      Sala.mudanza(1);
      Snd.mood(1);
      const f = epilogo(E);
      return pregunta(f.titulo, [f.texto, '', ...f.lineas].join('\n'), [
        ['Volver al principio de la torre', 'Como si nunca hubieras firmado', deNuevo],
        ['Volver a la habitación', '', () => Guardado.irA(1, { empresa: E })],
      ]);
    }
    if (E.final === 'quiebra') {
      Sala.animo('sad', 999);
      Snd.mood(1);
      return pregunta(
        'La empresa cierra',
        `Dos veces sin dinero para pagar. Día ${E.dia}.\n\nLo que más suele fallar: gastar antes de tener clientes contentos, o dejar el dinero parado.`,
        [['Volver a intentarlo', 'Empiezas esta fase de nuevo', deNuevo]],
      );
    }
    ocupado = true;
    Sala.animo('win', 4);
    Sala.mudanza(1);
    Snd.play('win');
    Snd.mood(1);
    setTimeout(
      () => {
        const sigue = () => {
          Sala.mudanza(0);
          Sala.animo('', 0);
          Snd.mood(0);
          if (E.final === 'ganado') haz('seguir');
          if (E.momento === 'cerrado') noche();
        };
        const f = TORRE ? epilogo(E) : { ...final, lineas: [] };
        pregunta(
          f.titulo,
          `Día ${E.dia}. ${f.texto}\n\n${[...f.lineas, ...(f.lineas.length ? [''] : []), ...resumen().map((x) => `• ${x}`)].join('\n')}`,
          [
            ...(fase < 5 ? [[final.boton, 'Empieza la siguiente fase', salta]] : []),
            ['Seguir jugando aquí', fase < 5 ? 'Podrás dar el salto más adelante' : '', sigue],
          ],
        );
      },
      calma ? 100 : 3000,
    );
  }
  function salta() {
    if (!haz('subirFase')) return;
    Guardado.irA(fase + 1, { empresa: E, inicioFase: E });
  }
  $('metas').onclick = () => {
    if (C.objetivoCumplido(E) && E.final === 'visto' && fase < 5) return terminaFase();
    const AYUDA = {
      2: 'Cómo cambia la confianza al cerrar:\n+10 si gana lo que esperaba\n+2 si gana menos\n−6 si pierde\n−6 si lo llevas tú y no mueves su dinero\n−20 si pierde más de su límite\n−10 más si no respetas lo que te pidió',
      3: 'Cada tres días hay una auditoría. En Control ves ahora mismo qué saldría bien y qué no.',
      4: 'Un fondo cuenta cuando ha cumplido un contrato y va ganando desde que llegó.',
      5: 'Las plantas con más carga que capacidad son cuellos de botella: amplíalas o súbeles el presupuesto.',
    };
    pregunta(
      fase < 5 ? 'Para pasar de fase' : 'Para llegar a lo más alto',
      `Al cerrar un día necesitas todo esto:\n\n${C.objetivos(E)
        .map((m) => `• ${m[0]}: ${topeMeta(m)} (llevas ${valorMeta(m)})`)
        .join('\n')}\n\n${AYUDA[fase]}`,
      [['Entendido', '', null]],
    );
  };

  // ---------- Botones generales ----------
  for (const [id] of PESTANAS) $(`t-${id}`).onclick = () => ve(id);
  for (const v of [0, 1, 3]) {
    $(`s${v}`).onclick = () => {
      vel = v;
      pinta();
    };
  }
  $('solo').onclick = () => {
    solo = !solo;
    if (solo) {
      vel = vel || 1;
      globo('La empresa funciona sola. Se parará cuando haya algo importante que decidir.');
    }
    pinta();
  };
  $('guiaX').onclick = () => {
    guiaVista = false;
    acabaGuia();
    pinta();
  };
  $('study').onclick = () => {
    const v = C.porTrabajo(E);
    haz('trabajar');
    toques++;
    Sala.teclea();
    Snd.play('key');
    const p = Sala.puntos.tu || Sala.puntos.atico || [100, 100];
    flota(`+${num(v, 1)}`, p[0] - 30 + Math.random() * 60, p[1] - 20);
    pinta();
  };
  $('study').onkeydown = (ev) => {
    if (ev.repeat) ev.preventDefault();
  };
  $('snd').onclick = () => {
    Snd.toggle();
    $('snd').setAttribute('aria-pressed', Snd.on());
  };
  $('snd').setAttribute('aria-pressed', Snd.on());

  // ---------- Menú, introducción y arranque ----------
  function intro(despues) {
    let i = 0;
    let t;
    ocupado = true;
    Sala.acerca?.(1);
    $('intro').hidden = false;
    const fin = () => {
      clearTimeout(t);
      $('intro').hidden = true;
      Sala.acerca?.(0);
      haz('introVista');
      ocupado = false;
      ultimo = Date.now();
      pinta();
      guarda();
      despues?.();
    };
    const sigue = () => {
      clearTimeout(t);
      if (i >= frases.length) return fin();
      pon('it', frases[i]);
      pon('inext', i === frases.length - 1 ? 'Empezar' : 'Seguir');
      if (i === 2) Sala.acerca?.(0);
      i++;
      if (i < frases.length) t = setTimeout(sigue, 6500);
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
  const empieza = () => {
    cierraMenu();
    firma = '';
    pinta();
    const manana = () => E.momento === 'cerrado' && haz('pasarNoche');
    if (E.vistas[fase]) manana();
    else intro(manana);
    if (['quiebra', 'ganado', 'vendida'].includes(E.final)) terminaFase();
  };
  // Lo que llega de la habitación, si está terminada
  function equipaje() {
    const S = Guardado.lee().habitacion;
    if (!S?.won) return {};
    const dinero =
      S.cash +
      S.a.reduce((s, a) => s + a.u * a.px, 0) +
      S.bot.cash +
      S.bot.u * S.a[S.bot.a].px -
      (S.due ? S.due.m : 0);
    return { dinero, casa: S.casa, nota: S.notaFinal, socio: ['', 'leo', 'sara'][S.pal] || '' };
  }
  const semilla = () => (Math.random() * 2 ** 31) | 0;
  function partidaInicial() {
    const p = Guardado.lee();
    if (p.empresa === 'ejemplo') return creaEjemplo(fase, semilla());
    if (p.empresa && typeof p.empresa === 'object' && p.empresa.fase === fase) {
      const motivo = Motor.valida(p.empresa);
      if (!motivo) return Motor.completa(p.empresa);
      // No se borra: se aparta por si alguien quiere revisarla
      Guardado.aparta(p.empresa);
      console.warn(motivo);
      danada = true;
    }
    if (fase === 2 && p.garajeAntiguo) return Motor.desdeGarajeAntiguo(p.garajeAntiguo, semilla());
    return fase === 2 ? Motor.nueva(equipaje(), semilla()) : creaEjemplo(fase, semilla());
  }
  function deNuevo() {
    const p = Guardado.lee().inicioFase;
    E =
      p?.fase === fase
        ? Motor.completa({ ...structuredClone(p), semilla: semilla() })
        : fase === 2
          ? Motor.nueva(equipaje(), semilla())
          : creaEjemplo(fase, semilla());
    Sala.mudanza(0);
    Sala.animo('', 0);
    Sala.visita('');
    Snd.mood(0);
    pestana = 'cuentas';
    empieza();
    guarda();
  }
  function menu() {
    ocupado = true;
    guarda();
    $('app').classList.add('enmenu');
    $('menu').hidden = false;
    const hay = !!E.vistas[fase];
    $('mgo').hidden = !hay;
    $('mnew').className = hay ? '' : 'gold';
    pon(
      'msub',
      `Día ${E.dia}, ${hora()}. Caja ${eurCorto(E.caja)}. ${E.cuentas.length} ${E.cuentas.length === 1 ? 'cliente' : 'clientes'}`,
    );
    pon('mnew', hay ? 'Empezar esta fase de nuevo' : 'Entrar');
    (hay ? $('mgo') : $('mnew')).focus({ preventScroll: true });
  }
  $('mgo').onclick = empieza;
  $('mnew').onclick = () => {
    if (!E.vistas[fase]) return empieza();
    pregunta('¿Empezar esta fase de nuevo?', 'Se pierde lo que has hecho desde que llegaste aquí.', [
      ['Empezar de nuevo', '', deNuevo],
      ['Cancelar', '', menu],
    ]);
  };
  $('mhab').onclick = () => Guardado.irA(1, { empresa: E });
  $('reset').onclick = menu;

  // ---------- Pruebas ----------
  // Pasa unos días de golpe con el piloto automático
  function simula(dias) {
    if ($('dlg').open) return 'Cierra antes el diálogo.';
    if (!$('menu').hidden) empieza();
    let hechos = 0;
    for (; hechos < dias && E.final !== 'quiebra'; hechos++) {
      const aplica = (tipo, datos) => (E = Motor.aplica(E, { tipo, ...datos }).estado);
      while (E.momento === 'abierto' && C.minuto(E) < Motor.FIN_DIA) {
        while (E.cola.length) {
          aplica('responder', { opcion: Automatico.respuesta(E, { dilemas: true }) });
        }
        for (const { tipo, ...datos } of Automatico.gestiona(E)) aplica(tipo, datos);
        aplica('avanzar', { minutos: 30 });
      }
      if (E.momento === 'abierto') aplica('cerrarDia');
      if (E.final === 'ganado') aplica('seguir');
      aplica('pasarNoche');
    }
    firma = '';
    pinta();
    guarda();
    if (E.final === 'quiebra') terminaFase();
    return `Han pasado ${hechos} ${hechos === 1 ? 'día' : 'días'}. Caja: ${eurCorto(E.caja)}.`;
  }
  const prueba = (que, cantidad) => () => {
    if ($('dlg').open) return 'Cierra antes el diálogo.';
    if (!$('menu').hidden) empieza();
    const r = haz('prueba', { que, cantidad });
    pinta();
    guarda();
    return r ? 'Hecho.' : $('toast').textContent;
  };
  const dinero = { 2: 500, 3: 5000, 4: 50000, 5: 500000 }[fase];
  creaPruebas({
    guarda,
    velocidad: (v) => {
      vel = v;
      pinta();
    },
    simula,
    acciones: [
      [`+${corto(dinero)} €`, prueba('caja', dinero), 'mas-caja'],
      [`−${corto(dinero)} €`, prueba('caja', -dinero), 'menos-caja'],
      ['+1.000 de experiencia', prueba('experiencia', 1000), 'mas-experiencia'],
      ['Noticia', prueba('noticia'), 'noticia'],
      ['Dilema', prueba('dilema'), 'dilema'],
      ['Auditoría', prueba('auditoria'), 'auditoria'],
      ['Crisis', prueba('crisis'), 'crisis-ya'],
    ],
  });

  // ---------- Bucle ----------
  const RITMO_SOLO = 9; // un día entero en unos 15 segundos
  function respondeSolo(opcion) {
    const q = E.cola[0];
    haz('responder', { opcion });
    if (q.tipo === 'visita') globo(`Nuevo cliente: ${ficha(q.cuenta).nombre}.`, 'cuentas');
    if (q.tipo === 'llamada') globo(`${ficha(q.cuenta).nombre} llama, preocupado. Se lo explican con calma.`);
    if (q.tipo === 'queja') globo(`${PERSONAS[q.persona].nombre} no puede más y se toma la tarde libre.`);
  }
  function bucle() {
    const ahora = Date.now();
    const dt = Math.min(1.5, (ahora - ultimo) / 1000);
    ultimo = ahora;
    if (ocupado || document.hidden) return;
    E = Motor.aplica(E, { tipo: 'pasaTiempo', segundos: dt }).estado;
    resto += dt * vel * 4 * (solo ? RITMO_SOLO : 1); // a x1, cada segundo son cuatro minutos
    let minutos = Math.floor(resto);
    resto -= minutos;
    if (solo && vel) {
      // De diez en diez minutos, para que el encargado reaccione a tiempo
      for (; minutos > 0 && !E.cola.length && C.minuto(E) < Motor.CIERRE_BOLSA + 5; minutos -= 10) {
        for (const { tipo, ...datos } of Automatico.gestiona(E))
          E = Motor.aplica(E, { tipo, ...datos }).estado;
        haz('avanzar', { minutos: Math.min(10, minutos) });
      }
      const opcion = E.cola.length ? Automatico.respuesta(E) : null;
      if (opcion !== null) respondeSolo(opcion);
      else if (!ocupado && !E.cola.length && C.minuto(E) >= Motor.CIERRE_BOLSA + 5) cierre();
    } else if (minutos && !E.cola.length) haz('avanzar', { minutos });
    if (!ocupado && E.cola.length) atiende(E.cola[0]);
    else if (!ocupado && C.minuto(E) >= Motor.FIN_DIA) cierre();
    if (ahora - guardado > 5000) {
      guardado = ahora;
      guarda();
    }
    pinta();
  }
  E = partidaInicial();
  montaSede();
  montaTorre();
  montaControl();
  Guardado.guarda({ empresa: E, garajeAntiguo: null, fase });
  pinta();
  menu();
  if (danada) globo('Tu partida guardada estaba dañada. Empiezas esta fase con una empresa nueva.');
  setInterval(bucle, 250);
  addEventListener('pagehide', guarda);
  document.fonts?.ready.then(pinta);
}
