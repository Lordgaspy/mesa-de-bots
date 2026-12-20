// PESTAÑA MERCADO: precios, gráfico y operaciones a mano.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaMercado(J) {
  // ---------- Mercado ----------
  const activa = () =>
    J.E.cuentas.find((c) => c.id === J.cuenta && c.gestor === 'tu') ||
    J.E.cuentas.find((c) => c.gestor === 'tu');
  function montaMercado() {
    const ids = Object.keys(J.E.mercados);
    J.$('p-mercado').innerHTML =
      `<div class="card" id="nw"><h3 id="nwt"></h3><p id="nwd"></p></div><div id="sincuenta" class="card"><p>Aquí operas tú por las cuentas que llevas en persona. Asígnate alguna para comprar y vender.</p></div>
<div id="opera"><label>Operas con el dinero de<select id="cuenta">${J.E.cuentas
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
${ids.map((id) => `<div class="card asset" id="as${id}"><div class="row"><div><h3><button id="an${id}" aria-label="Ver ${MERCADOS[id].nombre} en el monitor">${MERCADOS[id].nombre}</button></h3><p id="ad${id}"></p></div><div class="price"><span id="ap${id}"></span><small id="ac${id}"></small></div></div><p id="ah${id}"></p><div class="act" id="ax${id}"><button class="gold" id="ab${id}">Comprar</button><button id="av${id}">Cerrar</button>${J.E.mejoras.cortos ? `<button class="corto-btn" id="at${id}">Apostar a que baja</button>` : ''}</div></div>`).join('')}`;
    J.$('cuenta').onchange = (ev) => {
      J.cuenta = ev.target.value;
      ev.target.blur();
      J.pinta();
    };
    for (const b of document.querySelectorAll('[data-parte]')) {
      b.onclick = () => {
        J.parte = Number(b.dataset.parte);
        J.pinta();
      };
    }
    for (const id of ids) {
      const opera = (lado) => () => {
        J.mercado = id;
        J.haz('operar', { cuenta: activa().id, mercado: id, parte: J.parte, lado });
        J.pinta();
      };
      J.$(`an${id}`).onclick = () => {
        J.mercado = id;
        J.pinta();
      };
      J.$(`ab${id}`).onclick = opera(1);
      if (J.$(`at${id}`)) J.$(`at${id}`).onclick = opera(-1);
      J.$(`av${id}`).onclick = () => {
        J.mercado = id;
        J.haz('cerrarPosicion', { cuenta: activa().id, mercado: id });
        J.pinta();
      };
    }
  }
  const ETIQUETAS = {
    rumor: 'Tu analista dice que es un rumor falso.',
    confirmada: 'Tu analista la da por confirmada.',
  };
  function pintaMercado() {
    const c = activa();
    const n = J.E.noticia;
    const apagon = J.E.apagon > J.E.minuto;
    J.pon('nwt', apagon ? 'No hay luz' : n ? n.texto : 'Sin noticias recientes');
    J.pon(
      'nwd',
      apagon
        ? `Nadie puede operar durante ${J.E.apagon - J.E.minuto} minutos.`
        : n
          ? `Hace ${J.E.minuto - n.desde} min. ${MERCADOS[n.mercado].nombre} va ${J.pct(J.E.mercados[n.mercado].precio / n.precio - 1)} desde entonces. ${n.etiqueta ? ETIQUETAS[n.etiqueta] : J.E.muebles.tele || J.fase > 2 ? `Suele hacerlo ${n.sentido > 0 ? 'subir' : 'bajar'}, pero no siempre.` : 'Piensa a quién afecta y cómo.'}`
          : 'Cuando pase algo, saldrá aquí.',
    );
    J.$('sincuenta').hidden = !!c;
    J.$('opera').hidden = !c;
    if (c) {
      J.cuenta = c.id;
      J.elige('cuenta', c.id);
      J.pon('cash', `Efectivo ${J.eurCorto(c.efectivo)}`);
    }
    for (const b of document.querySelectorAll('[data-parte]'))
      b.setAttribute('aria-pressed', Number(b.dataset.parte) === J.parte);
    for (const id in J.E.mercados) {
      const m = J.E.mercados[id];
      const ab = J.C.abierto(J.E, id);
      const r = m.precio / m.cierre - 1;
      J.$(`as${id}`).classList.toggle('on', id === J.mercado);
      J.pon(`ap${id}`, J.eur(m.precio, 2));
      J.pon(`ac${id}`, J.pct(r));
      J.signo(`ac${id}`, r);
      J.pon(
        `ad${id}`,
        `${MERCADOS[id].detalle}. Pronóstico: ${['baja', 'lateral', 'sube'][m.pronostico + 1]}`,
      );
      J.$(`ax${id}`).hidden = !c;
      const p = c?.posiciones[id];
      const v = p && J.C.valorPosicion(J.E, id, p);
      J.pon(
        `ah${id}`,
        p
          ? `${ficha(c.id).nombre} tiene ${J.eurCorto(v)}${p.lado < 0 ? ' a la baja' : ''} (${J.conSigno(v - p.pagado)})`
          : ab
            ? ''
            : 'Cerrado ahora',
      );
      const nada = !ab || !c || apagon;
      J.$(`ab${id}`).disabled = nada || c.efectivo < 1 || p?.lado === -1;
      J.$(`av${id}`).disabled = nada || !p;
      if (J.$(`at${id}`)) J.$(`at${id}`).disabled = nada || c.efectivo < 1 || p?.lado === 1;
    }
  }

  return { activa, montaMercado, ETIQUETAS, pintaMercado };
}
