// PANTALLA DE LA EMPRESA (fases 2 a 5): pinta el estado y convierte los toques en acciones.
// Aquí no hay reglas del juego: todo cambio pasa por Motor.aplica().
// Objeto con getters (y setters) que leen las variables de la pantalla en el momento de usarlas
function enlaza(lee, escribe = {}) {
  const o = {};
  for (const k of Object.keys(lee))
    Object.defineProperty(o, k, { get: lee[k], set: escribe[k], enumerable: true });
  return o;
}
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
    if (ev.tipo === 'auditoria') P.muestraAuditoria(ev.auditoria);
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
  // opciones: [texto, detalle, función, se puede elegir (sí, si no se dice nada)]
  let sinResponder = false;
  function pregunta(tituloDialogo, cuerpo, opciones, quien) {
    ocupado = true;
    sinResponder = true;
    pon('dt1', tituloDialogo);
    $('dt2').replaceChildren(cuerpo);
    $('dimg').hidden = !quien;
    if (quien) $('dimg').src = cara(quien);
    $('dop').replaceChildren(
      ...opciones.map(([a, b, f, puede = true]) => {
        const e = crea('button', 'gold', a);
        e.disabled = !puede;
        if (b) e.append(crea('small', '', b));
        e.onclick = () => {
          sinResponder = false;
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
    $('dop').querySelector('button:enabled')?.focus({ preventScroll: true });
    $('dlg').scrollTop = 0;
  }
  $('dlg').oncancel = (ev) => ev.preventDefault();
  // Si se insiste con Esc, el navegador cierra el diálogo igualmente: sin respuesta, se vuelve a abrir
  $('dlg').onclose = () => {
    if (sinResponder && !$('dlg').open) $('dlg').showModal();
  };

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
            E.caja >= extra,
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
        t.opciones.map(([a, b, puede], i) => [
          a,
          puede ? b : `${b}. No te llega la caja`,
          responde(i, () => E.final === 'vendida' && P.terminaFase()),
          puede,
        ]),
        q.persona,
      );
    }
  }

  // ---------- Pintar todo ----------
  const valorMeta = ([, a, , tipo]) => (tipo === 'eur' ? eurCorto(a) : num(Math.floor(a), 0));
  const topeMeta = ([, , b, tipo]) => (tipo === 'eur' ? eurCorto(b) : num(b, 0));
  function consejo() {
    if (TORRE && E.final === 'visto')
      return 'Has llegado a lo más alto. Toca la barra de objetivos para volver a ver tu final.';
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
    if (C.minuto(E) >= Motor.CIERRE_BOLSA) {
      // Sin nadie de riesgos, lo que siga abierto de noche no lo corta nadie
      const bots = E.cuentas.find(
        (c) => c.gestor.startsWith('bot') && E.bots[Number(c.gestor.slice(3)) - 1]?.mercado === 'BTC',
      );
      const abierta = E.cuentas.find((c) => c.posiciones.BTC) || bots;
      if (abierta && !TORRE && !C.conRol(E, 'riesgos') && !C.jefe(E, 'riesgos'))
        return `Bitcoin no cierra de noche: ${ficha(abierta.id).nombre} puede amanecer con pérdidas.`;
      return 'La bolsa ha cerrado. Revisa tus cuentas y cierra el día.';
    }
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
      P.montaCuentas();
      P.montaMercado();
      P.montaEquipo();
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
      cuentas: P.pintaCuentas,
      mercado: P.pintaMercado,
      equipo: P.pintaEquipo,
      sede: P.pintaSede,
      torre: P.pintaTorre,
      control: P.pintaControl,
      diario: P.pintaDiario,
    })[pestana]();
    P.pintaRotulos();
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

  // ---------- Pantallas ----------
  // Cada pestaña vive en su archivo y ve lo de aquí a través de J. P junta lo que exportan.
  // J da acceso de lectura a lo que usan las pantallas, y de escritura solo a lo que pueden cambiar
  const P = {};
  const J = enlaza(
    {
      $: () => $,
      C: () => C,
      CHICO: () => CHICO,
      E: () => E,
      RIESGOS: () => P.RIESGOS,
      Sala: () => Sala,
      Snd: () => Snd,
      TORRE: () => TORRE,
      calma: () => calma,
      cara: () => cara,
      conSigno: () => conSigno,
      corto: () => corto,
      crea: () => crea,
      cuenta: () => cuenta,
      deNuevo: () => deNuevo,
      elige: () => elige,
      eligePlanta: () => P.eligePlanta,
      eur: () => eur,
      eurCorto: () => eurCorto,
      exigencias: () => exigencias,
      fase: () => fase,
      final: () => final,
      globo: () => globo,
      guarda: () => guarda,
      haz: () => haz,
      mercado: () => mercado,
      nombreGestor: () => P.nombreGestor,
      num: () => num,
      ocupado: () => ocupado,
      parte: () => parte,
      pct: () => pct,
      pestana: () => pestana,
      pinta: () => pinta,
      planta: () => planta,
      pon: () => pon,
      pregunta: () => pregunta,
      puntoAuditoria: () => P.puntoAuditoria,
      signo: () => signo,
      solo: () => solo,
      tarifa: () => tarifa,
      topeMeta: () => topeMeta,
      ultimo: () => ultimo,
      unDecimal: () => unDecimal,
      valorMeta: () => valorMeta,
      ve: () => ve,
    },
    {
      E: (v) => (E = v),
      cuenta: (v) => (cuenta = v),
      mercado: (v) => (mercado = v),
      ocupado: (v) => (ocupado = v),
      parte: (v) => (parte = v),
      pestana: (v) => (pestana = v),
      planta: (v) => (planta = v),
      solo: (v) => (solo = v),
      ultimo: (v) => (ultimo = v),
    },
  );
  for (const crea of [
    pantallaCuentas,
    pantallaMercado,
    pantallaEquipo,
    pantallaSede,
    pantallaControl,
    pantallaRotulos,
    pantallaCierre,
  ])
    Object.assign(P, crea(J));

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
      globo(
        'La empresa funciona sola y aprendes a la mitad de ritmo. Se parará si hay algo importante que decidir.',
      );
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
    P.flota(`+${num(v, 1)}`, p[0] - 30 + Math.random() * 60, p[1] - 20);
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
    if (['quiebra', 'ganado', 'vendida'].includes(E.final)) P.terminaFase();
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
      if (!motivo) return Motor.abre(p.empresa);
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
  $('reset').onclick = () => ocupado || menu(); // a mitad de una animación, el reloj echaría a andar detrás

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
    if (E.final === 'quiebra') P.terminaFase();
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
  const RITMO_MIRANDO = 0.5; // experiencia que se gana en «Ver solo»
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
    // En pausa no se aprende, y mirando se aprende la mitad que mandando
    if (vel)
      E = Motor.aplica(E, { tipo: 'pasaTiempo', segundos: dt, ritmo: solo ? RITMO_MIRANDO : 1 }).estado;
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
      else if (!ocupado && !E.cola.length && C.minuto(E) >= Motor.CIERRE_BOLSA + 5) P.cierre();
    } else if (minutos && !E.cola.length) haz('avanzar', { minutos });
    if (!ocupado && E.cola.length) atiende(E.cola[0]);
    else if (!ocupado && C.minuto(E) >= Motor.FIN_DIA) P.cierre();
    if (ahora - guardado > 5000) {
      guardado = ahora;
      guarda();
    }
    pinta();
  }
  E = partidaInicial();
  P.montaSede();
  P.montaTorre();
  P.montaControl();
  Guardado.guarda({ empresa: E, garajeAntiguo: null, fase });
  pinta();
  menu();
  if (danada) globo('Tu partida guardada estaba dañada. Empiezas esta fase con una empresa nueva.');
  setInterval(bucle, 250);
  addEventListener('pagehide', guarda);
  document.fonts?.ready.then(pinta);
}
