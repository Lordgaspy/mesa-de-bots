// RÓTULOS SOBRE LA ESCENA: mesas, personas y lo que se toca en el dibujo.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaRotulos(J) {
  // ---------- Rótulos sobre la escena ----------
  // Cada mesa es un botón: muestra quién está y a quién lleva, y al tocarlo se gestiona
  const estado = (c) =>
    c.confianza < 30 || J.C.hoy(J.E, c) * 100 <= -ficha(c.id).max * 0.7
      ? 'mal'
      : c.confianza >= Motor.CONTENTO
        ? 'bien'
        : 'normal';
  function mesas() {
    if (J.TORRE) {
      return [
        ...Object.entries(DEPARTAMENTOS).map(([id, d]) => ({
          id,
          punto: id,
          texto: J.CHICO && innerWidth < 600 ? d.nombre.split(' ')[0] : d.nombre,
          carga: d.carga ? J.C.saturacion(J.E, id) : null,
          abre: () => (
            J.eligePlanta(id),
            J.ve('torre'),
            J.$(`dep-${id}`).scrollIntoView({ block: 'nearest' })
          ),
        })),
        { id: 'atico', punto: 'atico', texto: 'Ático', abre: () => J.ve('control') },
      ];
    }
    const lleva = (g) => J.C.cuentasDe(J.E, g);
    return [
      { id: 'tu', punto: 'tu', texto: 'Tú', cuentas: lleva('tu'), abre: () => abreMesa('tu') },
      ...J.E.equipo.map((p, i) => ({
        id: p.id,
        punto: `p${i}`,
        // En la planta hay mucha gente: el nombre sale al tocar a la persona, o si está agotada
        texto: J.fase === 4 && p.animo >= 25 ? '' : PERSONAS[p.id].nombre,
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
      ...(J.fase >= 3
        ? [{ id: 'control', punto: 'control', texto: 'Control', abre: () => J.ve('control') }]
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
        r = { boton: J.crea('button', `tag${J.CHICO ? ' chico' : ''}`) };
        r.boton.id = `tag-${m.id}`;
        r.boton.onclick = () => !J.ocupado && rotulos.get(m.id).mesa.abre();
        J.$('rotulos').append(r.boton);
        rotulos.set(m.id, r);
      }
      r.mesa = m;
      const cs = m.cuentas || [];
      const base = cs.reduce((s, c) => s + c.base, 0);
      const hoy = base ? cs.reduce((s, c) => s + J.C.valor(J.E, c), 0) / base - 1 : 0;
      const nota = m.persona?.libre ? 'libre' : cs.length && !J.CHICO ? J.pct(hoy) : '';
      const f = JSON.stringify([
        m.texto,
        nota,
        cs.map((c) => [c.id, estado(c)]),
        m.persona && m.persona.animo < 25,
        m.carga && Math.round(m.carga * 20),
        m.id === J.planta && J.TORRE,
      ]);
      if (r.firma === f) continue;
      r.firma = f;
      r.boton.classList.toggle('sel', J.TORRE && m.id === J.planta && J.pestana === 'torre');
      r.boton.setAttribute(
        'aria-label',
        `${m.persona ? PERSONAS[m.id].nombre : m.texto}${cs.length ? `: ${cs.map((c) => ficha(c.id).nombre).join(', ')}` : ''}`,
      );
      // Con mucha gente no caben las caras de los clientes: se pone un punto de color por cada uno
      const marca = (c) =>
        J.CHICO
          ? J.crea('i', `punto ${estado(c)}`)
          : Object.assign(J.crea('img', estado(c)), { src: J.cara(c.id), alt: '' });
      const piezas = [];
      if (m.texto) piezas.push(J.crea('span', m.persona && m.persona.animo < 25 ? 'neg' : '', m.texto));
      piezas.push(...cs.map(marca));
      if (m.carga != null) {
        const c = J.crea('span', 'carga');
        const i = J.crea('i', m.carga > 1 ? 'mal' : '');
        i.style.width = `${Math.min(100, m.carga * 100)}%`;
        c.append(i);
        piezas.push(c);
      }
      if (nota) piezas.push(J.crea('span', cs.length ? (hoy < 0 ? 'neg' : 'pos') : 's', nota));
      r.boton.replaceChildren(...piezas);
    }
  }
  // Coloca cada rótulo sobre su mesa. Si dos se pisan, el de detrás sube
  J.Sala.alPintar = () => {
    const ancho = J.$('scene').clientWidth;
    const alto = J.$('scene').clientHeight;
    const puestos = [];
    const lista = [...rotulos.values()].sort(
      (a, b) => (J.Sala.puntos[b.mesa.punto]?.[1] || 0) - (J.Sala.puntos[a.mesa.punto]?.[1] || 0),
    );
    for (const { boton: b, mesa } of lista) {
      const p = J.Sala.puntos[mesa.punto];
      b.hidden = !p || !b.childElementCount;
      if (b.hidden) continue;
      const w = b.offsetWidth;
      const h = b.offsetHeight;
      const x = Math.max(4, Math.min(ancho - w - 4, p[0] - w / 2));
      let y = p[1] - h;
      for (const q of puestos)
        if (x < q.x + q.w + 3 && q.x < x + w + 3 && y < q.y + h + 2 && q.y < y + h + 2) y = q.y - h - 3;
      // En la torre, la cabecera y los objetivos tapan parte del edificio: ahí no se pone rótulo
      if (
        J.TORRE &&
        ((y < 88 && x < 150) || (y < 112 && x + w > ancho - 200) || y < 4 || y + h > alto - 46)
      ) {
        b.hidden = true;
        continue;
      }
      puestos.push({ x, y, w });
      b.style.transform = `translate(${x}px,${y}px)`;
    }
  };
  J.Sala.alTocar = (que, x, y) => {
    if (J.ocupado) return;
    if (que === 'gato') {
      J.Snd.play('cat');
      return flota('Prrr', x - 20, y - 30);
    }
    [...rotulos.values()].find((r) => r.mesa.punto === que)?.mesa.abre();
  };
  function flota(t, x, y) {
    if (J.calma) return;
    const e = J.crea('span', 'pop px', t);
    e.style.left = `${x}px`;
    e.style.top = `${y}px`;
    J.$('scene').append(e);
    setTimeout(() => e.remove(), 900);
  }
  function abrePersona(p) {
    const n = PERSONAS[p.id];
    J.pregunta(
      n.nombre,
      `${p.area ? `${AREAS[p.area].nombre}. ${AREAS[p.area].detalle}` : n.detalle}\n\nÁnimo ${Math.round(p.animo)}. Cobra ${J.eur(p.sueldo)} al día.`,
      [
        ['Cerrar', '', null],
        ['Ver todo el equipo', '', () => J.ve('equipo')],
      ],
      p.id,
    );
  }
  function abreMesa(id) {
    const caja = J.crea('div');
    const suya = (c) => (id === 'bots' ? c.gestor.startsWith('bot') : c.gestor === id);
    const monta = (aviso) => {
      caja.replaceChildren(
        ...(aviso ? [J.crea('p', 'neg', aviso)] : []),
        ...(J.E.cuentas.length ? [] : [J.crea('p', '', 'Todavía no tienes clientes que repartir.')]),
        ...J.E.cuentas.map((c) => {
          const f = ficha(c.id);
          const mia = suya(c);
          const d = J.crea('div', 'fila');
          const i = Object.assign(J.crea('img', `av ${estado(c)}`), { src: J.cara(c.id), alt: '' });
          const b = J.crea(
            'button',
            mia ? '' : 'gold',
            mia ? (id === 'tu' ? 'Operar' : 'Quitar') : 'Asignar',
          );
          b.onclick = () => {
            if (mia && id === 'tu') {
              J.cuenta = c.id;
              J.$('dop').firstChild.click();
              return J.ve('mercado');
            }
            const libre =
              [1, 2, 3].find(
                (n) => n <= Math.min(3, J.C.numBots(J.E)) && !J.C.cuentasDe(J.E, `bot${n}`).length,
              ) || 1;
            const r = Motor.aplica(J.E, {
              tipo: 'asignar',
              cuenta: c.id,
              gestor: mia || id === 'tu' ? 'tu' : id === 'bots' ? `bot${libre}` : id,
            });
            J.E = r.estado;
            if (!r.error) J.Snd.play('op');
            monta(r.error);
          };
          const l = J.nombreGestor(c.gestor);
          d.append(
            i,
            J.crea('b', '', `${f.nombre}, confianza ${Math.round(c.confianza)}`),
            b,
            J.crea(
              'small',
              '',
              `${c.gestor === 'tu' ? 'Lo llevas tú' : `Lo lleva ${l[0].toLowerCase() === 'b' ? l.toLowerCase().replace('bot', 'el bot') : l}`}. Tolera perder un ${J.unDecimal(f.max)} % al día.`,
            ),
          );
          if (mia && id !== 'tu') {
            const s = J.crea('div', 'seg tres');
            J.RIESGOS.forEach((t, k) => {
              const x = J.crea('button', '', t);
              x.setAttribute('aria-pressed', c.riesgo === k);
              x.onclick = () => {
                J.E = Motor.aplica(J.E, { tipo: 'riesgo', cuenta: c.id, nivel: k }).estado;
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
    J.pregunta(
      id === 'tu' ? 'Tu mesa' : id === 'bots' ? 'Los bots' : `La mesa de ${PERSONAS[id].nombre}`,
      caja,
      [['Listo', '', null], ...(id === 'tu' ? [] : [['Ver más detalles', '', () => J.ve('equipo')]])],
      PERSONAS[id] ? id : '',
    );
  }

  return { estado, mesas, rotulos, pintaRotulos, flota, abrePersona, abreMesa };
}
