// CIERRE DEL DÍA Y FINAL DE FASE: el resumen de cada noche y el salto a la siguiente.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaCierre(J) {
  const CODIGO = 'https://github.com/Lordgaspy/mesa-de-bots';
  const WEB = 'https://lordgaspy.github.io/mesa-de-bots/';
  // ---------- Cierre del día ----------
  function muestraAuditoria(a) {
    const caja = J.crea('div');
    caja.append(
      ...a.puntos.map(J.puntoAuditoria),
      ...sanciones(a),
      J.crea(
        'p',
        a.fallos ? 'neg' : 'pos',
        a.fallos
          ? `Multa de ${J.eur(a.multa)} y −${9 * a.fallos} de reputación.`
          : `Todo en orden. +${a.sube} de reputación.`,
      ),
    );
    J.pregunta(a.fallos ? 'Auditoría con fallos' : 'Auditoría limpia', caja, [['Entendido', '', null]]);
    return caja;
  }
  // Lo ilegal se explica aparte: cuánto cuesta y qué pasa si se repite
  const sanciones = (a) =>
    a.sanciones
      ? [
          J.crea(
            'p',
            'neg',
            `${J.eur(a.sancion)} de la multa son por lo ilegal, y sube cada vez que te pillan.${a.sanciones > 1 ? ` Van ${a.sanciones}: tus clientes se enteran, −6 de confianza en todas las cuentas.` : ''}`,
          ),
        ]
      : [];
  const PORQUE = (f) => {
    const n = ficha(f.cuenta);
    if (f.seVa)
      return f.contrato?.ok === false
        ? `Contrato fallado (${J.pct(f.contrato.r / 100)}): pagas ${J.eur(-f.contrato.dinero)} y se marcha con su dinero.`
        : 'Se marcha con su dinero.';
    if (f.normaRota) return 'No has respetado lo que te pidió.';
    if (f.contrato?.ok)
      return `Contrato cumplido (${J.pct(f.contrato.r / 100)}): prima de ${J.eur(f.contrato.dinero)}, y amplía.`;
    if (f.contrato?.ok === false)
      return `Contrato fallado (${J.pct(f.contrato.r / 100)}): pagas ${J.eur(-f.contrato.dinero)}.`;
    if (f.contrato)
      return `Acaba el contrato sin llegar al objetivo (${J.pct(f.contrato.r / 100)}): −8 de confianza, y empieza otro.`;
    if (f.parada)
      return f.gestor === 'tu'
        ? 'Su dinero ha estado parado todo el día.'
        : 'Hoy no se encontró un buen momento para entrar.';
    if (f.amplia) return `Está feliz con el trabajo y añade ${J.eur(f.amplia)}.`;
    if (!f.fija) return 'No te paga: has pasado su límite de pérdida.';
    return `Cobras ${J.eurCorto(f.fija)} fijos${f.exito >= 1 ? ` y ${J.eurCorto(f.exito)} de éxito` : ''}${n.objetivo ? '' : ''}.`;
  };
  function cierre() {
    if (J.ocupado || J.C.minuto(J.E) < Motor.CIERRE_BOLSA) return;
    const antes = { ...J.E.comparacion };
    const r = J.haz('cerrarDia');
    if (!r) return;
    const { filas, gasto, aviso, auditoria, durante } = r.eventos.find((x) => x.tipo === 'cierre');
    const caja = document.createDocumentFragment();
    const cobrado = filas.reduce((s, f) => s + f.exito + f.fija + (f.contrato?.dinero || 0), 0);
    const neto = cobrado - gasto - (auditoria?.multa || 0);
    const hayClientes = filas.length > 0;
    const tuyo = J.E.comparacion.tuyo / antes.tuyo - 1;
    const mantener = J.E.comparacion.mantener / antes.mantener - 1;
    // Primero, el día en tres líneas
    const cuentasDia = J.crea('div', 'cuentas');
    const dato = (a, b, clase) => cuentasDia.append(J.crea('span', '', a), J.crea('span', clase || '', b));
    dato('Resultado', J.conSigno(neto) || J.eur(0), neto < 0 ? 'neg' : 'pos');
    if (durante) dato('Antes del cierre', J.conSigno(durante), durante < 0 ? 'neg' : 'pos'); // compras y dilemas
    dato('Caja', J.eurCorto(J.E.caja));
    if (hayClientes) dato('Tus clientes', `${J.pct(tuyo)} (mantener, ${J.pct(mantener)})`);
    caja.append(cuentasDia);
    const filaCliente = (f) => {
      const d = J.crea('div', 'fila');
      d.append(
        Object.assign(J.crea('img', 'av'), { src: J.cara(f.cuenta), alt: '' }),
        J.crea('b', '', ficha(f.cuenta).nombre),
        J.crea('b', f.r < 0 ? 'neg' : 'pos', J.pct(f.r)),
        J.crea(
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
        J.crea(
          'p',
          fallados.length ? 'neg' : 'pos',
          fallados.length
            ? `Auditoría con fallos: multa de ${J.eur(auditoria.multa)} y −${9 * fallados.length} de reputación.`
            : `Auditoría limpia: +${auditoria.sube} de reputación.`,
        ),
        ...fallados.map(J.puntoAuditoria),
        ...sanciones(auditoria),
      );
    const preocupa = (f) =>
      f.seVa || f.normaRota || !f.fija || f.confianza < 30 || (f.contrato && f.contrato.ok !== true);
    const malos = filas.filter(preocupa);
    if (malos.length) caja.append(J.crea('h3', '', 'Necesita tu atención'), ...malos.map(filaCliente));
    // Y el resto, plegado
    const resto = filas.filter((f) => !preocupa(f));
    if (resto.length || hayClientes) {
      const mas = J.crea('details');
      const desglose = J.crea('div', 'cuentas');
      for (const [a, b] of [
        ['Cobras', J.conSigno(cobrado)],
        ['Gastos', J.conSigno(-gasto)],
      ])
        desglose.append(J.crea('span', '', a), J.crea('span', '', b));
      mas.append(
        J.crea(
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
        J.crea(
          'p',
          'neg',
          `Te quedaste sin caja. El banco te presta ${J.eur(Motor.PRESTAMO[J.fase])}, pero no habrá una segunda vez.`,
        ),
      );
    if (aviso === 'pagada') caja.append(J.crea('p', 'pos', 'Devuelves el préstamo del banco.'));
    J.Snd.play(cobrado >= gasto ? 'win' : 'rev');
    const acaba = J.E.final === 'ganado' || J.E.final === 'quiebra';
    // En «Ver solo» basta un cartel; el resumen completo solo sale si algo acaba o hay problemas de verdad
    if (J.solo && !acaba && !aviso && !fallados.length && !malos.some((f) => f.seVa))
      return velo(`Día ${J.E.dia}: ${J.conSigno(neto) || J.eur(0)}`, () => J.haz('pasarNoche'), 1300);
    J.pregunta(`Cierre del día ${J.E.dia}`, caja, [
      [acaba ? 'Seguir' : 'Hasta mañana', '', acaba ? terminaFase : noche],
    ]);
    J.pinta();
  }
  J.$('cerrar').onclick = cierre;
  function velo(texto, f, espera = 900) {
    J.ocupado = true;
    J.pon('veil', texto);
    J.$('veil').classList.add('on');
    setTimeout(
      () => {
        f();
        J.$('veil').classList.remove('on');
        J.ocupado = false;
        J.ultimo = Date.now();
        J.pinta();
        J.guarda();
      },
      J.calma ? 50 : espera,
    );
  }
  const noche = () => velo('Hasta mañana…', () => J.haz('pasarNoche'));

  // ---------- Final de la fase ----------
  const resumen = () => [
    `Gestionas ${J.eurCorto(J.C.gestionado(J.E))} de ${J.E.cuentas.length} ${J.E.cuentas.length === 1 ? 'cliente' : 'clientes'}`,
    `Has cobrado ${J.eurCorto(J.E.ingresos)} desde el garaje`,
    J.E.perdidos
      ? `Perdiste ${J.E.perdidos} ${J.E.perdidos === 1 ? 'cliente' : 'clientes'} por el camino`
      : 'No has perdido a ningún cliente',
    `Tus clientes ${J.pct(J.E.comparacion.tuyo / 100 - 1)}; comprar y mantener ${J.pct(J.E.comparacion.mantener / 100 - 1)}`,
  ];
  function terminaFase() {
    if (J.E.final === 'vendida') {
      J.Sala.mudanza(1);
      J.Snd.mood(1);
      const f = epilogo(J.E);
      return J.pregunta(f.titulo, [f.texto, '', ...f.lineas].join('\n'), [
        ['Volver al principio de la torre', 'Como si nunca hubieras firmado', J.deNuevo],
        ['Volver a la habitación', '', () => Guardado.irA(1, { empresa: J.E })],
      ]);
    }
    if (J.E.final === 'quiebra') {
      J.Sala.animo('sad', 999);
      J.Snd.mood(1);
      return J.pregunta(
        'La empresa cierra',
        `Dos veces sin dinero para pagar. Día ${J.E.dia}.\n\nLo que más suele fallar: gastar antes de tener clientes contentos, o dejar el dinero parado.`,
        [['Volver a intentarlo', 'Empiezas esta fase de nuevo', J.deNuevo]],
      );
    }
    J.ocupado = true;
    J.Sala.animo('win', 4);
    J.Sala.mudanza(1);
    J.Snd.play('win');
    J.Snd.mood(1);
    setTimeout(
      () => {
        const sigue = () => {
          J.Sala.mudanza(0);
          J.Sala.animo('', 0);
          J.Snd.mood(0);
          if (J.E.final === 'ganado') J.haz('seguir');
          if (J.E.momento === 'cerrado') noche();
        };
        const f = J.TORRE ? epilogo(J.E) : { ...J.final, lineas: [] };
        const cuerpo = `Día ${J.E.dia}. ${f.texto}\n\n${[...f.lineas, ...(f.lineas.length ? [''] : []), ...resumen().map((x) => `• ${x}`)].join('\n')}`;
        const ensena = (aviso = '') =>
          J.pregunta(f.titulo, cuerpo, [
            ...(J.fase < 5 ? [[J.final.boton, 'Empieza la siguiente fase', salta]] : []),
            ['Seguir jugando aquí', J.fase < 5 ? 'Podrás dar el salto más adelante' : '', sigue],
            ...(J.TORRE ? despedida(f.titulo, aviso, ensena) : []),
          ]);
        ensena();
      },
      J.calma ? 100 : 3000,
    );
  }
  // Qué hacer al acabar el juego. Copiar o mirar el código no cierra el final: se vuelve a enseñar
  const despedida = (titulo, aviso, ensena) => [
    [
      'Copiar mi resultado',
      aviso,
      () => {
        const texto = `Mesa de bots: ${titulo}, en ${J.E.dia} días. ${resumen().join('. ')}. ${WEB}`;
        const listo = (t) => $abierto() && ensena(t);
        ensena(aviso);
        // Sin permiso para usar el portapapeles se avisa, sin romper nada
        Promise.resolve(navigator.clipboard?.writeText(texto) ?? Promise.reject()).then(
          () => listo('Copiado'),
          () => listo('No se pudo copiar'),
        );
      },
    ],
    [
      'Ver el código del juego',
      'Se abre en GitHub',
      () => {
        open(CODIGO, '_blank', 'noopener');
        ensena();
      },
    ],
    [
      'Empezar una partida nueva',
      'Desde la habitación',
      () =>
        J.pregunta('¿Empezar de nuevo?', 'Se borrarán tu habitación y tu empresa, y no se puede recuperar.', [
          ['Borrar y empezar', '', () => Guardado.deCero()],
          ['Cancelar', '', () => ensena()],
        ]),
    ],
  ];
  const $abierto = () => J.$('dlg').open;
  function salta() {
    if (!J.haz('subirFase')) return;
    Guardado.irA(J.fase + 1, { empresa: J.E, inicioFase: J.E });
  }
  J.$('metas').onclick = () => {
    // La torre ya terminada vuelve a enseñar su final; en las demás, hay que seguir cumpliendo
    if (J.E.final === 'visto' && (J.TORRE || J.C.objetivoCumplido(J.E))) return terminaFase();
    const AYUDA = {
      2: 'Cómo cambia la confianza al cerrar:\n+10 si gana lo que esperaba\n+2 si gana menos\n−6 si pierde\n−6 si lo llevas tú y no mueves su dinero\n−20 si pierde más de su límite\n−10 más si no respetas lo que te pidió',
      3: 'Cada tres días hay una auditoría. En Control ves ahora mismo qué saldría bien y qué no.',
      4: 'Un fondo cuenta cuando ha cumplido un contrato y va ganando desde que llegó.',
      5: 'Las plantas con más carga que capacidad son cuellos de botella: amplíalas o súbeles el presupuesto.',
    };
    J.pregunta(
      J.fase < 5 ? 'Para pasar de fase' : 'Para llegar a lo más alto',
      `Al cerrar un día necesitas todo esto:\n\n${J.C.objetivos(J.E)
        .map((m) => `• ${m[0]}: ${J.topeMeta(m)} (llevas ${J.valorMeta(m)})`)
        .join('\n')}\n\n${AYUDA[J.fase]}`,
      [['Entendido', '', null]],
    );
  };

  return { muestraAuditoria, PORQUE, cierre, velo, noche, resumen, terminaFase, salta };
}
