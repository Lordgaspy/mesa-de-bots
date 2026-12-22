// PESTAÑAS SEDE Y TORRE: mejoras, compras y plantas de la torre.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaSede(J) {
  // ---------- Sede: mejoras y compras ----------
  const boton = (id) => `<button class="gold" id="${id}" style="flex:none;min-width:92px"></button>`;
  const fila = (m, id, extra = '') =>
    `<div class="card row"><div><h3>${m.nombre} ${extra}</h3><p>${m.detalle}</p></div>${boton(id)}</div>`;
  const comprables = Object.keys(COMPRAS).filter(
    (id) => COMPRAS[id].desde <= J.fase && COMPRAS[id].hasta >= J.fase,
  );
  const mejorables = Object.keys(MEJORAS_XP).filter((id) => MEJORAS_XP[id].desde <= J.fase);
  function montaSede() {
    J.$('p-sede').innerHTML = J.TORRE
      ? `<div class="card"><div class="row"><h3>Investigación</h3><b id="inv"></b></div><p id="invd"></p></div>${Object.keys(
          TECNOLOGIAS,
        )
          .map((id) => fila(TECNOLOGIAS[id], `te-${id}`))
          .join('')}`
      : `<div class="card"><div class="row"><h3>Gastos de cada día</h3><b id="gt"></b></div><p id="gd"></p></div><h2 class="px sec">Con la caja</h2>${comprables.map((id) => fila(COMPRAS[id], `me-${id}`)).join('')}<h2 class="px sec">Con experiencia</h2>${fila({ nombre: 'Preparar el día', detalle: 'Hoy tu equipo acierta un 3 % más. Una vez al día' }, 'prep')}${mejorables.map((id) => fila(MEJORAS_XP[id], `mx-${id}`, `<span id="mn-${id}"></span>`)).join('')}`;
    const pulsa = (id, tipo, datos) => {
      J.$(id).onclick = () => {
        J.haz(tipo, datos);
        J.pinta();
      };
    };
    if (J.TORRE) for (const id in TECNOLOGIAS) pulsa(`te-${id}`, 'investigar', { id });
    else {
      comprables.forEach((id) => pulsa(`me-${id}`, 'comprar', { id }));
      pulsa('prep', 'preparar', {});
      mejorables.forEach((id) => pulsa(`mx-${id}`, 'mejorar', { id }));
    }
  }
  const alDia = () =>
    `Tus clientes te pagan ${J.eurCorto(J.E.cuentas.reduce((s, c) => s + c.fija, 0))} fijos al día, si no pasas su límite de pérdida, más tu parte de lo que les ganes.${J.E.deuda ? ` Debes ${J.eur(J.E.deuda)} al banco.` : ''}`;
  function pintaSede() {
    if (J.TORRE) {
      const d = J.E.departamentos.investigacion;
      J.pon('inv', J.corto(J.E.investigacion));
      J.pon('invd', `La planta 3 genera ${Math.round(15 * d.nivel * (0.6 + 0.4 * d.presupuesto))} cada día.`);
      for (const id in TECNOLOGIAS) {
        const ya = J.E.tecnologias.includes(id);
        J.pon(`te-${id}`, ya ? 'Lista' : J.corto(TECNOLOGIAS[id].c));
        J.$(`te-${id}`).disabled = ya || J.E.investigacion < TECNOLOGIAS[id].c;
      }
      return;
    }
    J.pon('gt', J.eur(J.C.gastos(J.E)));
    J.pon(
      'gd',
      `Local y luz ${J.eur(J.C.gastos(J.E) - J.C.sueldos(J.E))}${J.E.equipo.length ? `, sueldos ${J.eur(J.C.sueldos(J.E))}` : ''}. ${alDia()}`,
    );
    for (const id of comprables) {
      J.pon(`me-${id}`, J.E.compras[id] ? 'Comprado' : J.eur(COMPRAS[id].c));
      J.$(`me-${id}`).disabled = !!J.E.compras[id] || J.E.caja < COMPRAS[id].c;
    }
    const hoy = J.E.preparado === J.E.dia;
    J.pon('prep', hoy ? 'Hecho hoy' : J.corto(Motor.PREPARAR[J.fase]));
    J.$('prep').disabled = hoy || J.E.experiencia < Motor.PREPARAR[J.fase];
    for (const id of mejorables) {
      const n = J.E.mejoras[id];
      const lleno = n >= MEJORAS_XP[id].m;
      J.pon(`mn-${id}`, n && MEJORAS_XP[id].m > 1 ? `(${n})` : '');
      J.pon(`mx-${id}`, lleno ? 'Listo' : J.corto(J.C.precioMejora(J.E, id)));
      J.$(`mx-${id}`).disabled = lleno || J.E.experiencia < J.C.precioMejora(J.E, id);
    }
  }

  // ---------- Torre ----------
  function montaTorre() {
    if (!J.TORRE) return;
    J.$('p-torre').innerHTML =
      `<div class="card"><div class="row"><h3>Ático: cuadro de mando</h3><b id="atg"></b></div><p id="atd"></p></div>
${Object.entries(DEPARTAMENTOS)
  .sort((a, b) => b[1].planta - a[1].planta)
  .map(
    ([id, d]) =>
      `<div class="card" id="dep-${id}"><div class="row"><h3>${d.planta}. ${d.nombre}</h3><b id="dn-${id}"></b></div><p>${d.detalle}</p>${d.carga ? `<div class="conf"><span>Carga</span><span class="bar"><i id="db-${id}"></i></span><span id="dc-${id}"></span></div>` : ''}<p id="dt-${id}" style="margin-top:6px"></p><label style="margin-top:8px">Presupuesto</label><div class="seg" role="group" aria-label="Presupuesto de ${d.nombre}">${PRESUPUESTOS.map((t, i) => `<button data-dep="${id}" data-nivel="${i}">${t}</button>`).join('')}</div><button class="gold" id="da-${id}" style="width:100%"></button></div>`,
  )
  .join('')}`;
    for (const b of J.$('p-torre').querySelectorAll('[data-dep]')) {
      b.onclick = () => {
        J.haz('presupuesto', { departamento: b.dataset.dep, nivel: Number(b.dataset.nivel) });
        eligePlanta(b.dataset.dep);
      };
    }
    for (const id in DEPARTAMENTOS) {
      J.$(`da-${id}`).onclick = () => {
        J.haz('ampliar', { departamento: id });
        eligePlanta(id);
      };
    }
  }
  function eligePlanta(id) {
    J.planta = id;
    J.Sala.enfoca?.(id);
    J.pinta();
  }
  const EFECTO = {
    servidores: () =>
      `${J.C.numBots(J.E)} bots trabajando. Operar cuesta un ${J.num(J.C.costeOperar(J.E, J.E.cuentas[0] || { gestor: 'torre' }) * 100, 2)} %.`,
    trading: () => `La torre acierta cerca del ${Math.round(J.C.aciertoTorre(J.E) * 100)} % de las veces.`,
    investigacion: () => `${J.corto(J.E.investigacion)} de investigación acumulada.`,
    riesgo: () =>
      J.C.saturacion(J.E, 'riesgo') <= 1
        ? 'Corta las pérdidas antes del límite y cubre un fallo en las auditorías.'
        : 'No da abasto: nadie corta las pérdidas.',
    comercial: () =>
      J.C.saturacion(J.E, 'comercial') <= 1
        ? 'Trae un fondo nuevo cada dos días si tienes buena reputación.'
        : 'No da abasto: la confianza baja cada día.',
  };
  function pintaTorre() {
    if (!J.TORRE) return;
    J.pon('atg', J.eurCorto(J.C.gestionado(J.E)));
    J.pon(
      'atd',
      `Gastas ${J.eur(J.C.gastos(J.E))} al día: edificio y luz, sueldos ${J.eur(J.C.sueldos(J.E))} y plantas ${J.eur(Object.values(J.E.departamentos).reduce((s, d) => s + J.C.costeDepartamento(d), 0))}. ${alDia()}`,
    );
    for (const id in DEPARTAMENTOS) {
      const d = J.E.departamentos[id];
      const s = J.C.saturacion(J.E, id);
      J.$(`dep-${id}`).className = `card asset${id === J.planta ? ' on' : ''}`;
      J.pon(`dn-${id}`, `Nivel ${d.nivel}`);
      if (DEPARTAMENTOS[id].carga) {
        J.$(`db-${id}`).style.width = `${Math.min(100, s * 100)}%`;
        J.$(`db-${id}`).className = s > 1 ? 'mal' : 'bien';
        J.pon(`dc-${id}`, `${Math.round(s * 100)} %`);
      }
      J.pon(
        `dt-${id}`,
        `${s > 1 ? 'Cuello de botella. ' : ''}${EFECTO[id]()} Cuesta ${J.eur(J.C.costeDepartamento(d))} al día.`,
      );
      J.pon(`da-${id}`, d.nivel >= 5 ? 'Al máximo' : `Ampliar por ${J.eur(J.C.costeAmpliar(J.E, id))}`);
      J.$(`da-${id}`).disabled = d.nivel >= 5 || J.E.caja < J.C.costeAmpliar(J.E, id);
    }
    for (const b of J.$('p-torre').querySelectorAll('[data-dep]'))
      b.setAttribute(
        'aria-pressed',
        J.E.departamentos[b.dataset.dep].presupuesto === Number(b.dataset.nivel),
      );
  }

  return {
    boton,
    fila,
    comprables,
    mejorables,
    montaSede,
    alDia,
    pintaSede,
    montaTorre,
    eligePlanta,
    EFECTO,
    pintaTorre,
  };
}
