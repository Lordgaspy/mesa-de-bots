// PANEL DE PRUEBAS (añade ?pruebas a la dirección): saltar de fase, acelerar el reloj y provocar situaciones límite.
// Cada fase lo crea con sus propias acciones. Antes de saltar guarda tu partida real.
// guarda: la función que guarda la partida en curso. Se llama antes de hacer la copia, para no perder lo último
function creaPruebas({ guarda, velocidad, simula, acciones }) {
  // Quien viene a jugar no lo ve. Con una partida de prueba abierta sí: hace falta para volver a la tuya
  if (!Guardado.PRUEBAS && !Guardado.hayRespaldo()) return;
  const escena = document.getElementById('scene');
  const abre = Object.assign(document.createElement('button'), { id: 'pruebas-btn', textContent: 'Pruebas' });
  const panel = Object.assign(document.createElement('div'), { id: 'pruebas', hidden: true });
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Panel de pruebas');
  const aviso = document.createElement('p');

  const grupo = (titulo, botones) => {
    const caja = document.createElement('div');
    for (const [texto, f, id] of botones) {
      const b = Object.assign(document.createElement('button'), { textContent: texto });
      if (id) b.id = id;
      b.onclick = () => {
        const r = f();
        if (typeof r === 'string') aviso.textContent = r;
      };
      caja.append(b);
    }
    panel.append(Object.assign(document.createElement('h3'), { textContent: titulo }), caja);
  };

  const NOMBRES = { 1: 'Habitación', 2: 'Garaje', 3: 'Oficina', 4: 'Planta', 5: 'Torre' };
  grupo(
    'Saltar a una fase',
    Object.keys(NOMBRES).map((n) => [
      `${n}. ${NOMBRES[n]}`,
      () => {
        guarda?.();
        Guardado.respalda();
        const fase = Number(n);
        // La habitación empieza de cero; el resto, con una empresa de ejemplo ya en marcha
        Guardado.irA(fase, fase === 1 ? { habitacion: null } : { empresa: 'ejemplo', inicioFase: null });
      },
      `salto-${n}`,
    ]),
  );
  grupo(
    'Reloj',
    [1, 5, 20]
      .map((v) => [`x${v}`, () => (velocidad(v), `Reloj a x${v}.`), `reloj-${v}`])
      .concat([
        ['Pasar un día', () => simula(1), 'dia'],
        ['Pasar una semana', () => simula(7), 'semana'],
      ]),
  );
  grupo('Provocar', acciones);
  if (Guardado.hayRespaldo()) {
    grupo('Tu partida', [
      [
        'Volver a mi partida',
        () => {
          const p = Guardado.recupera();
          if (p) Guardado.recarga(p.fase);
        },
        'recuperar',
      ],
    ]);
  }
  panel.append(aviso);
  aviso.textContent = Guardado.hayRespaldo()
    ? 'Estás en una partida de prueba. La tuya está a salvo.'
    : 'Al saltar de fase se guarda una copia de tu partida.';
  abre.onclick = () => {
    panel.hidden = !panel.hidden;
    abre.setAttribute('aria-expanded', String(!panel.hidden));
  };
  abre.setAttribute('aria-expanded', 'false');
  escena.append(abre, panel);
}
