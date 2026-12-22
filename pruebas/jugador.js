// Jugador automático: sirve para medir el equilibrio y para probar que cada fase se puede terminar.
const { cargar } = require('./cargar.js');

const EMPRESA = ['mercado', 'datos', 'historias', 'taller', 'motor', 'ejemplos'].map(
  (x) => `Comun/js/empresa/${x}.js`,
);
const juego = cargar(EMPRESA, [
  'Motor',
  'CLIENTES',
  'FONDOS',
  'PERSONAS',
  'MEJORAS_XP',
  'COMPRAS',
  'EVENTOS',
  'MERCADOS',
  'TECNOLOGIAS',
  'DEPARTAMENTOS',
  'NOTICIAS',
  'FuenteSimulada',
  'ficha',
  'cargo',
  'Taller',
  'ARCOS',
  'ESTILOS',
  'epilogo',
  'creaEjemplo',
]);
const { Motor, MEJORAS_XP, COMPRAS, EVENTOS, TECNOLOGIAS, ficha } = juego;
const C = Motor.consulta;

class Jugador {
  // estilo: 'listo' reparte y cuida; 'dejado' solo acepta y deja pasar el tiempo;
  // 'temerario' arriesga todo, acepta lo ilegal y exprime a su equipo
  constructor(estado, estilo = 'listo') {
    this.e = estado;
    this.estilo = estilo;
    this.segundos = 0;
    this.errores = [];
  }
  haz(accion) {
    const r = Motor.aplica(this.e, accion);
    this.e = r.estado;
    this.ultimo = r;
    return !r.error;
  }
  responde() {
    const { e, estilo } = this;
    const q = e.cola[0];
    let opcion = 0;
    if (estilo === 'dejado') opcion = q.tipo === 'visita' ? 0 : q.tipo === 'llamada' ? 2 : 1;
    else if (estilo === 'temerario')
      opcion = {
        visita: 1,
        llamada: 2,
        queja: 2,
        dilema: EVENTOS[q.evento]?.opciones.findIndex((o) => o.ef?.expediente) === 1 ? 1 : 0,
      }[q.tipo];
    else if (q.tipo === 'llamada') opcion = 1;
    else if (q.tipo === 'dilema') {
      // Nunca elige lo ilegal y evita gastar si va justo
      const o = EVENTOS[q.evento].opciones;
      const mala = (x) =>
        (x.ef?.expediente ? 100 : 0) +
        (x.ef?.caja < 0 && C.diasDeCaja(e) < 4 ? 20 : 0) +
        (x.ef?.apagon ? 5 : 0) +
        (x.ef?.vende || x.ef?.fuera ? 60 : 0) -
        (x.ef?.vinculo || 0) / 4 -
        (x.ef?.reputacion || 0);
      opcion = mala(o[0]) <= mala(o[1]) ? 0 : 1;
    }
    // Si no llega la caja, la otra
    if (q.tipo === 'dilema' && !C.puedePagar(e, EVENTOS[q.evento].opciones[opcion]))
      opcion = EVENTOS[q.evento].opciones.findIndex((o) => C.puedePagar(e, o));
    this.haz({ tipo: 'responder', opcion });
  }
  gestiona() {
    const { e } = this;
    if (this.estilo === 'dejado') return;
    const colchon = C.gastos(e) * 5;
    if (e.fase < 5) {
      for (const id of this.estilo === 'temerario'
        ? ['nora', 'clara', 'bruno', 'rosa']
        : ['nora', 'omar', 'irene', 'dani', 'clara', 'bruno'])
        if (e.equipo.length < { 2: 2, 3: 5, 4: 7 }[e.fase] && C.diasDeCaja(e) > 4)
          this.haz({ tipo: 'contratar', id });
      for (const id in COMPRAS)
        if (
          COMPRAS[id].desde <= e.fase &&
          COMPRAS[id].hasta >= e.fase &&
          !this.e.compras[id] &&
          this.e.caja > COMPRAS[id].c + colchon * 0.7
        )
          this.haz({ tipo: 'comprar', id });
      for (const [area, id] of [
        ['operaciones', 'sara'],
        ['operaciones', 'leo'],
        ['riesgos', 'omar'],
        ['clientes', 'nora'],
      ])
        if (e.fase === 4) this.haz({ tipo: 'ascender', id, area });
      this.reparte();
    } else {
      for (const id in TECNOLOGIAS) this.haz({ tipo: 'investigar', id });
      const d = Object.entries(this.e.departamentos).sort(
        (a, b) => C.saturacion(this.e, b[0]) - C.saturacion(this.e, a[0]) || a[1].nivel - b[1].nivel,
      );
      const peor =
        C.saturacion(this.e, d[0][0]) > 1 ? d[0][0] : [...d].sort((a, b) => a[1].nivel - b[1].nivel)[0][0];
      if (this.e.caja > C.costeAmpliar(this.e, peor) + colchon * 0.6)
        this.haz({ tipo: 'ampliar', departamento: peor });
      for (const [id] of d)
        this.haz({
          tipo: 'presupuesto',
          departamento: id,
          nivel: this.estilo === 'temerario' ? 0 : C.saturacion(this.e, id) > 0.95 ? 2 : 1,
        });
    }
    for (const id in MEJORAS_XP) this.haz({ tipo: 'mejorar', id });
    // Lo que sobra: preparar el día y formar a quien menos sabe
    this.haz({ tipo: 'preparar' });
    const novato = this.e.equipo.filter((p) => p.rol === 'gestor').sort((a, b) => a.nivel - b.nivel)[0];
    if (novato) this.haz({ tipo: 'formar', id: novato.id });
  }
  reparte() {
    const orden = [...this.e.cuentas].sort((a, b) => ficha(b.id).capital - ficha(a.id).capital);
    for (const c of orden) {
      if (c.gestor !== 'tu') continue;
      const gente = this.e.equipo
        .filter(
          (p) =>
            p.rol === 'gestor' &&
            !p.libre &&
            C.cuentasDe(this.e, p.id).length < (p.area ? 5 : this.e.fase > 2 ? 2 : 1),
        )
        .sort((a, b) => C.acierto(this.e, b) - C.acierto(this.e, a));
      if (gente[0] && this.haz({ tipo: 'asignar', cuenta: c.id, gestor: gente[0].id })) {
        this.haz({
          tipo: 'riesgo',
          cuenta: c.id,
          nivel: this.estilo === 'temerario' ? 2 : ficha(c.id).max <= 2.5 ? 0 : 1,
        });
        continue;
      }
    }
  }
  opera() {
    if (this.estilo === 'dejado') return;
    for (const c of this.e.cuentas) {
      if (c.gestor !== 'tu') continue;
      const f = ficha(c.id);
      for (const id in c.posiciones)
        if (this.e.mercados[id].pronostico !== c.posiciones[id].lado)
          this.haz({ tipo: 'cerrarPosicion', cuenta: c.id, mercado: id });
      const yo = C.cuentaDe(this.e, c.id);
      if (Object.keys(yo.posiciones).length || (f.regla === 'calma' && yo.operaciones > 4)) continue;
      const id = Object.keys(this.e.mercados).find(
        (m) =>
          C.abierto(this.e, m) &&
          this.e.mercados[m].pronostico === 1 &&
          !(f.regla === 'sincripto' && m === 'BTC') &&
          !(f.regla === 'sinpetroleo' && m === 'PET'),
      );
      if (id) this.haz({ tipo: 'operar', cuenta: c.id, mercado: id, parte: f.max < 3 ? 0.4 : 0.6 });
    }
  }
  // Juega hasta ganar, quebrar o llegar al límite de días
  juega(maxDias = 30) {
    const primero = this.e.dia;
    while (this.e.final !== 'ganado' && this.e.final !== 'quiebra' && this.e.dia - primero < maxDias) {
      for (let k = 0; C.minuto(this.e) < (this.estilo === 'dejado' ? Motor.FIN_DIA : 1065); k++) {
        while (this.e.cola.length) this.responde();
        if (k % 4 === 0) this.gestiona();
        if (k % 3 === 0) this.opera();
        this.haz({ tipo: 'avanzar', minutos: 20 }); // cinco segundos a velocidad normal
        this.haz({ tipo: 'pasaTiempo', segundos: 5 });
        if (this.estilo !== 'dejado') for (let i = 0; i < 5; i++) this.haz({ tipo: 'trabajar' });
        this.segundos += 5;
      }
      while (this.e.cola.length) this.responde();
      this.haz({ tipo: 'cerrarDia' });
      if (this.e.final === 'ganado' || this.e.final === 'quiebra') break;
      this.haz({ tipo: 'pasarNoche' });
    }
    return this;
  }
}
module.exports = { Jugador, ...juego };
