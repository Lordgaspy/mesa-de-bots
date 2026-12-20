// PESTAÑA CUENTAS: los clientes, quién los lleva y cómo se opera con su dinero.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaCuentas(J) {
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
    ...(J.TORRE ? ['torre'] : []),
    'tu',
    ...(J.TORRE ? [] : J.E.equipo.filter((p) => p.rol === 'gestor').map((p) => p.id)),
    ...(J.TORRE ? [] : Array.from({ length: Math.min(3, J.C.numBots(J.E)) }, (_, i) => `bot${i + 1}`)),
  ];
  function montaCuentas() {
    J.$('p-cuentas').replaceChildren(
      ...J.E.cuentas.map((c) => {
        const f = ficha(c.id);
        const d = J.crea('div', 'card');
        const id = c.id;
        d.innerHTML = `<div class="cli"><img class="av" alt="" src="${J.cara(id)}"><div><div class="row"><h3>${f.nombre}</h3><b id="cv-${id}"></b></div><div class="row s"><span>${f.detalle}</span><b id="ch-${id}"></b></div><div class="conf"><span>Confianza</span><span class="bar"><i id="cb-${id}"></i></span><span id="cc-${id}"></span></div></div></div>
<ul class="lista">${J.exigencias(f)
          .map((x, i) => `<li${i === 2 ? ` id="cr-${id}"` : ''}>${x}</li>`)
          .join('')}<li id="cf-${id}"></li>${c.contrato ? `<li id="ck-${id}"></li>` : ''}</ul>
<div class="act"><label>Lo lleva<select id="cq-${id}">${gestores()
          .map((g) => `<option value="${g}">${nombreGestor(g)}</option>`)
          .join(
            '',
          )}</select></label><label id="cl-${id}">Cómo<select id="cs-${id}">${RIESGOS.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label><button id="co-${id}" class="gold">Operar</button></div><p id="cd-${id}" style="margin-top:8px"></p>`;
        return d;
      }),
      ...(J.E.cuentas.length
        ? []
        : [
            Object.assign(J.crea('div', 'card'), {
              innerHTML: '<h3>Aún no tienes clientes</h3><p>Alguien está a punto de llamar.</p>',
            }),
          ]),
    );
    for (const { id } of J.E.cuentas) {
      J.$(`cq-${id}`).onchange = (ev) => {
        if (!J.haz('asignar', { cuenta: id, gestor: ev.target.value }))
          ev.target.value = J.C.cuentaDe(J.E, id).gestor;
        ev.target.blur();
        J.pinta();
      };
      J.$(`cs-${id}`).onchange = (ev) => {
        J.haz('riesgo', { cuenta: id, nivel: Number(ev.target.value) });
        ev.target.blur();
        J.pinta();
      };
      J.$(`co-${id}`).onclick = () => {
        J.cuenta = id;
        J.ve('mercado');
      };
    }
  }
  function pintaCuentas() {
    for (const c of J.E.cuentas) {
      const f = ficha(c.id);
      const r = J.C.hoy(J.E, c);
      const id = c.id;
      J.pon(`cv-${id}`, J.eurCorto(J.C.valor(J.E, c)));
      J.pon(`ch-${id}`, `Hoy ${J.pct(r)}`);
      J.signo(`ch-${id}`, r);
      J.pon(`cc-${id}`, String(Math.round(c.confianza)));
      J.$(`cb-${id}`).style.width = `${c.confianza}%`;
      J.$(`cb-${id}`).className = c.confianza >= Motor.CONTENTO ? 'bien' : c.confianza < 30 ? 'mal' : '';
      J.elige(`cq-${id}`, c.gestor);
      J.elige(`cs-${id}`, c.riesgo);
      J.$(`cl-${id}`).hidden = c.gestor === 'tu';
      J.$(`co-${id}`).hidden = c.gestor !== 'tu';
      if (f.regla) {
        J.$(`cr-${id}`).className = c.normaRota ? 'rota' : '';
        J.pon(
          `cr-${id}`,
          `${REGLAS[f.regla]}${f.regla === 'calma' ? ` (hoy van ${c.operaciones})` : ''}${c.normaRota ? '. Hoy no lo has cumplido' : ''}`,
        );
      }
      J.pon(`cf-${id}`, `Te paga ${J.tarifa(c.fija, c.exito)}`);
      if (c.contrato)
        J.pon(
          `ck-${id}`,
          `Contrato: lleva ${J.pct(J.C.valor(J.E, c) / c.contrato.inicio - 1)} de un ${J.unDecimal(c.contrato.objetivo)} %. ${c.contrato.quedan === 1 ? 'Acaba hoy' : `Quedan ${c.contrato.quedan} días`}`,
        );
      const dentro = Object.entries(c.posiciones).map(
        ([m, p]) => `${MERCADOS[m].nombre}${p.lado < 0 ? ' a la baja' : ''}`,
      );
      J.pon(
        `cd-${id}`,
        c.cortada
          ? 'Riesgos ha parado esta cuenta hasta mañana.'
          : dentro.length
            ? `Invertido en ${dentro.join(' y ')}. ${J.eurCorto(c.efectivo)} sin invertir.`
            : 'Todo en efectivo, sin invertir.',
      );
    }
  }

  return { RIESGOS, nombreGestor, gestores, montaCuentas, pintaCuentas };
}
