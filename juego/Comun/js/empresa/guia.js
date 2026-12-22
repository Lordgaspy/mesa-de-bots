// Guía del primer día en el garaje: cuatro pasos que se deducen del estado de la partida.
// No toca el motor; solo dice qué toca hacer ahora y qué botón resaltar.
const Guia = (() => {
  const TOQUES = 3; // veces que hay que pulsar Trabajar para dar el paso por hecho

  const PASOS = [
    {
      hecho: (e) => e.cuentas.length > 0,
      texto: () => 'Espera a tu primer cliente. Cuando llegue, escúchale y acéptale.',
      marca: '',
    },
    {
      hecho: (e) => e.cuentas.some((c) => c.gestor !== 'tu' || c.operaciones > 0),
      texto: (socio) =>
        `Su dinero no se mueve solo. En Clientes, pásaselo a ${socio || 'un bot'} o pulsa Operar tú.`,
      marca: 't-cuentas',
    },
    {
      hecho: (e, toques) => toques >= TOQUES,
      texto: () => 'Mientras la bolsa trabaja, pulsa Trabajar: la experiencia mejora a tu equipo.',
      marca: 'study',
    },
    {
      hecho: (e) => e.dia > 1,
      texto: () => 'A las 17:30 cierra la bolsa. Entonces pulsa Cerrar el día y mira el resumen.',
      marca: 'cerrar',
    },
  ];

  // Índice del primer paso sin hacer, o -1 si la guía ha terminado
  function paso(e, toques = 0) {
    if (e.dia > 1) return -1;
    return PASOS.findIndex((p) => !p.hecho(e, toques));
  }

  function muestra(e, toques, socio) {
    const i = paso(e, toques);
    if (i < 0) return null;
    return { numero: i + 1, total: PASOS.length, texto: PASOS[i].texto(socio), marca: PASOS[i].marca };
  }

  return { paso, muestra, TOQUES, total: PASOS.length };
})();
