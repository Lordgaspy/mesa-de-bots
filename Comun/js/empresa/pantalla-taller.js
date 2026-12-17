// PANTALLA DEL TALLER: el formulario para inventar un bot y ver cómo le habría ido.
// Solo recoge datos y pinta resultados; las cuentas las hace taller.js.
function pantallaTaller({ regla, mercados, mercado, coste, pct }) {
  const r = Taller.limpia(regla);
  const caja = document.createElement('div');
  caja.className = 'taller';
  const opciones = (lista, elegido) =>
    lista
      .map(
        ([v, t]) => `<option value="${v}"${String(v) === String(elegido) ? ' selected' : ''}>${t}</option>`,
      )
      .join('');
  const tiempo = (m) => (m < 60 ? `${m} min` : m === 60 ? 'una hora' : `${m / 60} horas`);
  const numero = (id, texto, valor, paso, unidad) =>
    `<label>${texto}<span class="unidad"><input id="${id}" type="number" inputmode="decimal" min="0.1" step="${paso}" value="${valor}" />${unidad}</span></label>`;
  caja.innerHTML = `<label>Nombre<input id="ta-nombre" maxlength="18" autocomplete="off" /></label>
<h3>Compra cuando el precio…</h3>
<select id="ta-cuando" aria-label="Condición para comprar">${opciones(Object.entries(Taller.CONDICIONES), r.cuando)}</select>
<div class="act">${numero('ta-cuanto', 'Cuánto', r.cuanto, 0.1, '%')}<label>En la última ventana de<select id="ta-ventana">${opciones(
    Taller.VENTANAS.map((v) => [v, tiempo(v)]),
    r.ventana,
  )}</select></label></div>
<h3>Vende cuando pase una de estas</h3>
<div class="act tres">${numero('ta-gana', 'Gana', r.gana, 0.1, '%')}${numero('ta-pierde', 'Pierde', r.pierde, 0.1, '%')}${numero('ta-horas', 'Pasan', r.horas, 1, 'h')}</div>
<h3>Pruébalo antes de usar dinero de nadie</h3>
<label>Mercado<select id="ta-mercado">${opciones(mercados, mercado)}</select></label>
<div class="act"><button type="button" class="gold" id="ta-probar">Probar 30 días</button><button type="button" id="ta-otros">Con otros precios</button></div>
<div id="ta-salida" aria-live="polite"></div>`;
  const $ = (id) => caja.querySelector(`#ta-${id}`);
  $('nombre').value = r.nombre;
  let semilla = 1;

  const lee = () =>
    Taller.limpia(
      Object.fromEntries(
        ['nombre', 'cuando', 'cuanto', 'ventana', 'gana', 'pierde', 'horas'].map((k) => [k, $(k).value]),
      ),
    );
  function veredicto({ conocido: a, nuevo: b }) {
    if (!a.operaciones && !b.operaciones)
      return ['', 'No ha comprado ni una vez. Afloja la condición para entrar.'];
    if (a.gana > 0.005 && b.gana < 0)
      return [
        'neg',
        'Ganaba en los días conocidos y falla en los nuevos. Puede ser suerte o una regla demasiado ajustada.',
      ];
    if (a.gana > 0 && b.gana > 0)
      return ['pos', 'Gana en los dos tramos. Buena señal: pruébalo con otros precios antes de fiarte.'];
    if (a.operaciones + b.operaciones > 90)
      return [
        'neg',
        'Opera tanto que se lo comen las comisiones. Pídele que espere a movimientos más grandes.',
      ];
    if (a.gana <= 0 && b.gana > 0) return ['', 'Pierde en un tramo y gana en el otro. De momento, es azar.'];
    return [
      'neg',
      'Pierde en los dos tramos. Le pasa a la mayoría de los bots: cambia una sola cosa y repite.',
    ];
  }
  function dibuja(t) {
    const curva = [
      ...t.conocido.curva,
      // El segundo tramo continúa donde acabó el primero
      ...t.nuevo.curva.map(([x, y]) => [x * (1 + t.conocido.gana), y * (1 + t.conocido.mantener)]),
    ];
    const todos = curva.flat();
    const min = Math.min(...todos);
    const max = Math.max(...todos);
    const linea = (k) =>
      curva
        .map(
          (p, i) =>
            `${((i / (curva.length - 1)) * 296 + 2).toFixed(1)},${(116 - ((p[k] - min) / (max - min || 1)) * 108).toFixed(1)}`,
        )
        .join(' ');
    const corte = (t.conocido.curva.length / curva.length) * 296 + 2;
    const fila = (nombre, x) =>
      `<tr><th scope="row">${nombre}</th><td class="${x.gana < 0 ? 'neg' : 'pos'}">${pct(x.gana)}</td><td>${pct(x.mantener)}</td><td>${x.buenas} de ${x.operaciones}</td><td>${pct(-x.caida)}</td></tr>`;
    const [clase, texto] = veredicto(t);
    $('salida').innerHTML =
      `<svg class="grafico" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Resultado del bot frente a comprar y mantener"><rect x="${corte}" y="0" width="${300 - corte}" height="120" fill="#ffffff" opacity=".06"/><polyline points="${linea(1)}" fill="none" stroke="#8f8378" stroke-width="2" vector-effect="non-scaling-stroke"/><polyline points="${linea(0)}" fill="none" stroke="#ffcb66" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
<div class="leyenda"><span><i style="background:#ffcb66"></i>Tu bot</span><span><i style="background:#8f8378"></i>Mantener</span></div>
<table><thead><tr><th></th><th scope="col">Bot</th><th scope="col">Mantener</th><th scope="col">Aciertos</th><th scope="col">Peor caída</th></tr></thead><tbody>${fila('20 días conocidos', t.conocido)}${fila('10 días nuevos', t.nuevo)}</tbody></table>
<p class="${clase}">${texto}</p>`;
  }
  const prueba = () => {
    dibuja(Taller.prueba(lee(), $('mercado').value, semilla, coste));
    $('salida').scrollIntoView({ block: 'nearest' });
  };
  $('probar').onclick = prueba;
  $('otros').onclick = () => {
    semilla++;
    prueba();
  };
  return { caja, lee };
}
