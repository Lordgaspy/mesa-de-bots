// PESTAÑA EQUIPO: contratar, despedir, ascender y el taller de bots.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaEquipo(J) {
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
    `<div class="card"><div class="cli"><img class="av" alt="" src="${J.cara(p.id)}"><div><div class="row"><h3>${PERSONAS[p.id].nombre}</h3><b id="pe-${p.id}"></b></div><p>${p.area ? cargo(p.id, p.area) : PERSONAS[p.id].detalle}</p><div class="conf"><span>Ánimo</span><span class="bar"><i id="pb-${p.id}"></i></span><span id="pa-${p.id}"></span></div></div></div><p id="pd-${p.id}" style="margin-top:8px"></p><div class="act">${J.fase === 4 && !p.area ? `<button class="gold" data-asciende="${p.id}">Ascender</button>` : ''}${p.rol === 'gestor' ? `<button data-forma="${p.id}"></button>` : ''}<button data-despide="${p.id}">Despedir</button></div></div>`;
  function montaEquipo() {
    if (J.TORRE) return;
    const fuera = Object.keys(PERSONAS).filter((id) => PERSONAS[id].desde <= J.fase && !J.C.persona(J.E, id));
    const bots = Array.from({ length: Math.min(3, J.C.numBots(J.E)) }, (_, i) => i);
    const maximo = { 2: 2, 3: 5, 4: 7 }[J.fase];
    J.$('p-equipo').innerHTML = `${J.E.equipo.map(tarjetaPersona).join('')}
${bots
  .map(
    (i) =>
      `<div class="card"><div class="row"><h3>Bot ${i + 1}</h3><b id="be${i}"></b></div><div class="act"><label>Mercado<select id="bm${i}">${Object.keys(
        J.E.mercados,
      )
        .map((id) => `<option value="${id}">${MERCADOS[id].nombre}</option>`)
        .join(
          '',
        )}</select></label><label>Estrategia<select id="bs${i}"><option value="tendencia">Tendencia</option><option value="rebote">Rebote</option>${J.E.taller.map((t, k) => `<option value="propia${k + 1}">${t.nombre}</option>`).join('')}</select></label></div></div>`,
  )
  .join('')}
<p class="s">Tendencia compra lo que sube y falla en un mercado lateral. Rebote compra lo que acaba de caer y falla si sigue cayendo.</p>
<h2 class="px sec">Taller de bots</h2><div class="card"><p>Inventa tu propia regla y pruébala con 30 días de precios antes de dejarle dinero de nadie.</p><div class="act">${J.E.taller.map((t, k) => `<button data-taller="${k}">${t.nombre}</button>`).join('')}${J.E.taller.length < 3 ? `<button class="gold" data-taller="${J.E.taller.length}">Crear un bot</button>` : ''}</div></div>
<h2 class="px sec">Contratar (${J.E.equipo.length} de ${maximo})</h2>${fuera.map((id) => `<div class="card row"><img class="av" alt="" src="${J.cara(id)}"><div style="flex:1"><h3>${PERSONAS[id].nombre}</h3><p>${PERSONAS[id].detalle} <b>Cobra ${J.eur(J.C.sueldoDe(J.E, id))} al día.</b></p></div><button class="gold" data-contrata="${id}" style="flex:none">Contratar</button></div>`).join('')}`;
    for (const b of J.$('p-equipo').querySelectorAll('[data-contrata]')) {
      b.disabled = J.E.equipo.length >= maximo;
      b.onclick = () => {
        J.haz('contratar', { id: b.dataset.contrata });
        J.pinta();
      };
    }
    for (const b of J.$('p-equipo').querySelectorAll('[data-despide]'))
      b.onclick = () => despide(b.dataset.despide);
    for (const b of J.$('p-equipo').querySelectorAll('[data-forma]'))
      b.onclick = () => {
        J.haz('formar', { id: b.dataset.forma });
        J.pinta();
      };
    for (const b of J.$('p-equipo').querySelectorAll('[data-asciende]'))
      b.onclick = () => asciende(b.dataset.asciende);
    for (const b of J.$('p-equipo').querySelectorAll('[data-taller]'))
      b.onclick = () => abreTaller(Number(b.dataset.taller));
    for (const i of bots) {
      const cambia = (clave) => (ev) => {
        J.haz('bot', { indice: i, [clave]: ev.target.value });
        ev.target.blur();
        J.pinta();
      };
      J.$(`bm${i}`).onchange = cambia('mercado');
      J.$(`bs${i}`).onchange = cambia('estrategia');
    }
  }
  function abreTaller(indice) {
    const { caja, lee } = pantallaTaller({
      regla: J.E.taller[indice] || {
        nombre: `Bot casero ${indice + 1}`,
        cuando: 'debajo',
        cuanto: 2,
        ventana: 60,
      },
      mercados: Object.keys(J.E.mercados).map((id) => [id, MERCADOS[id].nombre]),
      mercado: J.E.bots[0].mercado,
      coste: J.C.costeOperar(J.E, { gestor: 'bot1' }),
      pct: J.pct,
    });
    J.pregunta(J.E.taller[indice] ? 'Ajustar el bot' : 'Nuevo bot', caja, [
      [
        'Guardar en el taller',
        'Después, elígelo como estrategia de un bot',
        () => {
          if (J.haz('taller', { indice, regla: lee() })) J.globo(`${J.E.taller[indice].nombre} está listo.`);
        },
      ],
      ['Salir sin guardar', '', null],
    ]);
  }
  function despide(id) {
    const p = J.C.persona(J.E, id);
    J.pregunta(
      `¿Despedir a ${PERSONAS[id].nombre}?`,
      `Le pagas tres días: ${J.eur(p.sueldo * 3)}. Sus cuentas pasan a ti y el resto del equipo pierde 6 de ánimo.`,
      [
        ...(J.E.caja >= p.sueldo * 3 ? [['Despedir', '', () => J.haz('despedir', { id })]] : []),
        ['Dejarlo como está', J.E.caja >= p.sueldo * 3 ? '' : 'No te llega para la indemnización', null],
      ],
      id,
    );
  }
  function asciende(id) {
    const libres = Object.keys(AREAS).filter(
      (a) => !J.C.jefe(J.E, a) && (a !== 'operaciones' || J.C.persona(J.E, id).rol === 'gestor'),
    );
    J.pregunta(
      `Ascender a ${PERSONAS[id].nombre}`,
      libres.length
        ? 'Cobrará un 60 % más. Decidirá por su cuenta y solo te traerá lo importante.'
        : 'No queda ninguna jefatura libre.',
      [
        ...libres.map((a) => [cargo(id, a), AREAS[a].detalle, () => J.haz('ascender', { id, area: a })]),
        ['Ahora no', '', null],
      ],
      id,
    );
  }
  function pintaEquipo() {
    if (J.TORRE) return;
    for (const p of J.E.equipo) {
      if (!J.$(`pe-${p.id}`)) continue;
      const n = J.C.cuentasDe(J.E, p.id).length;
      const max = J.C.limiteCuentas(J.E, p);
      const gestor = p.rol === 'gestor';
      const forma = J.$('p-equipo').querySelector(`[data-forma="${p.id}"]`);
      if (forma) {
        const tope = p.nivel >= Motor.NIVEL_MAXIMO;
        const texto = tope ? 'Nivel máximo' : `Formar: ${J.corto(J.C.precioFormar(p))} exp.`;
        if (forma.textContent !== texto) forma.textContent = texto;
        forma.disabled = tope || J.E.experiencia < J.C.precioFormar(p);
      }
      J.pon(
        `pe-${p.id}`,
        p.libre ? 'Tarde libre' : gestor ? `${n} de ${max} cuentas` : p.area ? 'Al mando' : 'Trabajando',
      );
      J.pon(`pa-${p.id}`, String(Math.round(p.animo)));
      J.$(`pb-${p.id}`).style.width = `${p.animo}%`;
      J.$(`pb-${p.id}`).className = p.animo >= 55 ? 'bien' : p.animo < 25 ? 'mal' : '';
      J.pon(
        `pd-${p.id}`,
        `${gestor ? `Nivel ${p.nivel}. Acierta cerca del ${Math.round(J.C.acierto(J.E, p) * 100)} % de las veces. ` : p.area ? `${AREAS[p.area].detalle} ` : ''}Cobra ${J.eur(p.sueldo)} al día. ${relacion(p)}${gestor && n === 2 && max === 2 ? ' Con dos cuentas se cansa más del doble.' : ''}`,
      );
    }
    J.E.bots.forEach((b, i) => {
      if (!J.$(`bm${i}`)) return;
      const c = J.E.cuentas.find((x) => x.gestor === `bot${i + 1}`);
      J.pon(`be${i}`, c ? `Lleva a ${ficha(c.id).nombre}` : 'Libre');
      J.elige(`bm${i}`, b.mercado);
      J.elige(`bs${i}`, b.estrategia);
    });
  }

  return { relacion, tarjetaPersona, montaEquipo, abreTaller, despide, asciende, pintaEquipo };
}
