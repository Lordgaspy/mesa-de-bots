// MOTOR DE LA EMPRESA (fases 2 a 5).
// Todo el juego es un objeto JSON, el estado, y una función pura:
//   Motor.aplica(estado, accion) -> { estado, eventos, error }
// No cambia el estado que recibe, no toca la pantalla y no usa Math.random: la semilla va en el
// estado, así que la misma partida con las mismas acciones da siempre el mismo resultado.
const Motor = (() => {
  // ---------- Reglas ----------
  const APERTURA = 510; // 8:30
  const CIERRE_BOLSA = 1050; // 17:30
  const FIN_DIA = 1200; // 20:00
  const CONTENTO = 70; // confianza a partir de la cual un cliente está contento
  const ALQUILER = { 2: 22, 3: 85, 4: 700, 5: 5200 };
  const LUZ = { 2: 10, 3: 25, 4: 160, 5: 1200 };
  const PRESTAMO = { 2: 250, 3: 1500, 4: 12000, 5: 90000 };
  // Parte del dinero que se invierte: prudente, normal, atrevido. Cuanto más grande es la empresa,
  // menos arriesga en cada operación
  // «Preparar el día»: experiencia a cambio de que hoy el equipo acierte más
  const PREPARAR = { 2: 150, 3: 500, 4: 1500 };
  const NIVEL_MAXIMO = 12;
  const PARTE = { 2: [0.35, 0.65, 1], 3: [0.18, 0.34, 0.6], 4: [0.09, 0.18, 0.34], 5: [0.07, 0.14, 0.26] };
  const DIAS_AUDITORIA = { 3: 3, 4: 4, 5: 4 };
  const DIAS_PARA_VOLVER = 10; // lo que tarda en volver un fondo que se ha marchado
  const DIAS_ENTRE_LLAMADAS = 8; // lo que espera el rival antes de tentar a otro cliente
  const MAX_CUENTAS = { 2: 4, 3: 6, 4: 7, 5: 12 };
  const METAS = {
    2: { contentos: 3, caja: 420 },
    3: { auditorias: 2, reputacion: 65, caja: 9000 },
    4: { fondos: 2, caja: 75000 },
    5: { gestionado: 20e6, reputacion: 80, niveles: 3, crisis: 1 },
  };

  // ---------- Utilidades ----------
  const entre = (x, min, max) => Math.min(max, Math.max(min, x));
  const media = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  const suma = (l, f) => l.reduce((s, x) => s + f(x), 0);
  // Generador «mulberry32»: cabe en cuatro líneas y es fácil de copiar a Java
  function azarDe(e) {
    return () => {
      e.semilla = (e.semilla + 0x6d2b79f5) | 0;
      let t = Math.imul(e.semilla ^ (e.semilla >>> 15), 1 | e.semilla);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const elige = (azar, l) => l[Math.floor(azar() * l.length)];

  // ---------- Consultas: leen el estado y no lo cambian ----------
  const minuto = (e) => e.minuto % 1440;
  const abierto = (e, id) => mercadoAbierto(id, minuto(e), !!e.compras.sucursal || e.fase === 5);
  const bolsaAbierta = (e) => minuto(e) >= 540 && minuto(e) < CIERRE_BOLSA;
  const cuentaDe = (e, id) => e.cuentas.find((c) => c.id === id);
  const persona = (e, id) => e.equipo.find((p) => p.id === id);
  const conRol = (e, rol) => e.equipo.find((p) => p.rol === rol && !p.libre);
  const jefe = (e, area) => e.equipo.find((p) => p.area === area);
  const esBot = (gestor) => gestor.startsWith('bot');
  // Una posición larga vale lo que cuesta venderla. Una corta gana cuando el precio baja,
  // y como mucho se pierde lo que se puso.
  function valorPosicion(e, id, p) {
    const bruto = p.unidades * e.mercados[id].precio;
    return p.lado === 1 ? bruto : Math.max(0, 2 * p.entrada - bruto);
  }
  const valor = (e, c) =>
    c.efectivo + suma(Object.entries(c.posiciones), ([id, p]) => valorPosicion(e, id, p));
  const hoy = (e, c) => valor(e, c) / c.base - 1;
  const gestionado = (e) => suma(e.cuentas, (c) => valor(e, c));
  const contentos = (e) => e.cuentas.filter((c) => c.confianza >= CONTENTO).length;
  const sueldos = (e) => suma(e.equipo, (p) => p.sueldo);
  const costeDepartamento = (d) => Math.round(900 * d.nivel * (0.5 + 0.5 * d.presupuesto));
  function gastos(e) {
    const torre = e.departamentos ? suma(Object.values(e.departamentos), costeDepartamento) : 0;
    return ALQUILER[e.fase] + LUZ[e.fase] + sueldos(e) + torre;
  }
  const diasDeCaja = (e) => Math.max(0, Math.floor(e.caja / gastos(e)));
  const ritmo = (e) => 1 + 0.8 * e.mejoras.rutina;
  // En la torre ya no hay mejoras de experiencia: el trabajo en persona suma investigación
  const porTrabajo = (e) => (e.fase === 5 ? 0.2 : (1 + ritmo(e) * 0.3) * (e.muebles.silla ? 1.5 : 1));
  const precioMejora = (e, id) => Math.ceil(MEJORAS_XP[id].c * MEJORAS_XP[id].g ** e.mejoras[id]);
  const precioFormar = (p) => Math.ceil(150 * 1.4 ** p.nivel);
  // Lo que pide alguien por venir ahora. Leo y Sara cobran más si no empezaron contigo
  function sueldoDe(e, id) {
    const p = PERSONAS[id];
    const base = p.desde === 2 && id !== 'nora' ? 26 : p.sueldo;
    const escala = {
      2: 1,
      3: p.desde === 2 ? 1.8 : 1,
      4: p.desde === 4 ? 1 : p.desde === 3 ? 2.2 : 4,
      5: 5,
    }[e.fase];
    return Math.round(base * escala);
  }
  const numBots = (e) =>
    e.fase === 5 ? 2 * e.departamentos.servidores.nivel : 1 + !!e.compras.bot2 + !!e.compras.bot3;

  // Torre: un departamento se satura cuando tiene más carga que capacidad
  const capacidad = (d) => d.nivel * (0.7 + 0.3 * d.presupuesto);
  function cargaDepartamento(e, id) {
    const n = e.cuentas.length;
    return {
      servidores: 0.3 * n,
      trading: 0.32 * n,
      investigacion: 0,
      riesgo: gestionado(e) / 7e6,
      comercial: 0.28 * n,
    }[id];
  }
  const saturacion = (e, id) =>
    e.departamentos ? cargaDepartamento(e, id) / capacidad(e.departamentos[id]) : 0;
  const exceso = (e, id) => Math.max(0, saturacion(e, id) - 1);
  const costeAmpliar = (e, id) => Math.round(16000 * e.departamentos[id].nivel ** 1.35);

  const limiteCuentas = (e, p) => (p.area === 'operaciones' ? 5 : 2);
  const cuentasDe = (e, gestor) => e.cuentas.filter((c) => c.gestor === gestor);
  // Cuánto pesa el talento frente al azar. Es el mando principal de la dificultad
  const DESTREZA = 0.3;
  function acierto(e, p) {
    const base =
      PERSONAS[p.id].acierto +
      0.03 * e.mejoras.curso +
      0.015 * p.nivel +
      (p.area ? 0.03 : 0) +
      (e.preparado === e.dia ? 0.1 : 0);
    return 0.4 + (base - 0.4) * DESTREZA * Math.min(1, p.animo / 55); // cansado, acierta como al azar
  }
  const aciertoTorre = (e) =>
    entre(
      0.5 +
        0.025 * e.departamentos.trading.nivel +
        (e.tecnologias.includes('predictor') ? 0.05 : 0) +
        0.004 * numBots(e) -
        0.25 * exceso(e, 'trading'),
      0.35,
      0.7,
    );
  // Comisión más deslizamiento: lo que se pierde en cada operación
  function costeOperar(e, c) {
    const bot = esBot(c.gestor);
    const comision =
      0.0015 *
      0.5 ** e.mejoras.tarifa *
      (bot && persona(e, 'leo') ? 0.5 : 1) *
      (bot && e.compras.refrigera ? 0.5 : 1) *
      (bot ? (ESTILOS[e.estilo]?.bots ?? 1) : 1);
    let desliza =
      0.0008 * (e.compras.fibra ? 0.45 : 1) * (e.compras.servidor ? 0.5 : 1) * (conRol(e, 'quant') ? 0.5 : 1);
    if (e.fase === 5) desliza *= 0.6 + exceso(e, 'servidores') * 2;
    return (comision + desliza) * (e.tecnologias.includes('ejecucion') ? 0.5 : 1);
  }
  const permitido = (c, id) => {
    const regla = ficha(c.id).regla;
    return !(regla === 'sincripto' && id === 'BTC') && !(regla === 'sinpetroleo' && id === 'PET');
  };

  // Cada auditoría limpia sube el listón de la siguiente
  const diasExigidos = (e) => Math.min(8, 5 + e.auditoria.limpias);
  // Lo que mira la auditoría. Se puede consultar en cualquier momento
  function revision(e) {
    const a = e.auditoria;
    const mal = e.cuentas.filter((c) => ficha(c.id).max <= 2.5 && c.riesgo === 2 && c.gestor !== 'tu');
    return [
      {
        id: 'riesgo',
        nombre: 'Límites de pérdida',
        ok: a.excesos === 0,
        texto: a.excesos
          ? `${a.excesos} ${a.excesos === 1 ? 'vez' : 'veces'} por encima del límite de un cliente`
          : 'Nadie ha perdido más de lo que tolera',
      },
      {
        id: 'liquidez',
        nombre: 'Dinero en caja',
        ok: e.caja - e.deuda >= diasExigidos(e) * gastos(e),
        texto: `Necesitas ${diasExigidos(e)} días de gastos: ${euros(diasExigidos(e) * gastos(e))}`,
      },
      {
        id: 'perfiles',
        nombre: 'Perfil de los clientes',
        ok: !a.normas && !mal.length,
        texto: mal.length
          ? `Demasiado riesgo para ${ficha(mal[0].id).nombre}`
          : a.normas
            ? 'No has respetado lo que pidió un cliente'
            : 'Cada cliente, con el riesgo que le toca',
      },
      {
        id: 'legalidad',
        nombre: 'Legalidad',
        ok: !e.expediente,
        texto: e.expediente ? 'Hay algo en tu expediente' : 'Expediente limpio',
      },
    ];
  }
  // Objetivos de la fase: [texto, actual, necesario]
  function objetivos(e) {
    const m = METAS[e.fase];
    const libre = Math.max(0, e.caja - e.deuda);
    if (e.fase === 2)
      return [
        ['Clientes contentos', contentos(e), m.contentos],
        ['Caja', libre, m.caja, 'eur'],
      ];
    if (e.fase === 3)
      return [
        ['Auditorías limpias', e.auditoria.limpias, m.auditorias],
        ['Reputación', e.reputacion, m.reputacion],
        ['Caja', libre, m.caja, 'eur'],
      ];
    if (e.fase === 4)
      return [
        ['Fondos en positivo', fondosEnPositivo(e), m.fondos],
        ['Caja para el edificio', libre, m.caja, 'eur'],
      ];
    const nivel = Math.min(...Object.values(e.departamentos).map((d) => d.nivel));
    return [
      ['Dinero gestionado', gestionado(e), m.gestionado, 'eur'],
      ['Reputación', e.reputacion, m.reputacion],
      ['Nivel de todas las plantas', nivel, m.niveles],
      ['Crisis superadas', e.crisisSuperadas, m.crisis],
    ];
  }
  // Un fondo cuenta si ya ha cumplido un contrato y va ganando desde que llegó
  const fondosEnPositivo = (e) =>
    e.cuentas.filter((c) => c.contrato?.cumplidos > 0 && valor(e, c) >= c.aportado).length;
  const objetivoCumplido = (e) => objetivos(e).every(([, a, b]) => a >= b);

  // ---------- Partida nueva ----------
  function cuentaNueva(id, { caro = false, confianza = 45, escala = 1 } = {}) {
    const f = ficha(id);
    const capital = f.capital * escala;
    return {
      id,
      tipo: FONDOS[id] ? 'fondo' : 'particular',
      aportado: capital,
      efectivo: capital,
      posiciones: {},
      base: capital, // valor al empezar el día
      techo: capital, // mejor marca: solo se cobra éxito por encima
      confianza: entre(confianza, 0, 100),
      fija: f.fija * escala,
      exito: f.exito * (caro ? 1.5 : 1),
      gestor: 'tu',
      riesgo: 1,
      operaciones: 0,
      normaRota: false,
      avisada: false,
      cortada: false,
      ampliada: false,
      proxima: 0, // minuto en que su gestor vuelve a decidir
      dias: 0,
      contrato: FONDOS[id]
        ? { objetivo: f.objetivo, quedan: f.plazo, inicio: capital, cumplidos: 0, fallados: 0 }
        : null,
    };
  }
  const personaNueva = (id, sueldo = PERSONAS[id].sueldo) => ({
    id,
    rol: PERSONAS[id].rol,
    area: '',
    animo: 85,
    nivel: 0,
    sueldo,
    libre: false,
    queja: false,
    vinculo: 50, // cómo se lleva contigo, de 0 a 100
    dias: 0,
  });

  // Campos que se añadieron después de la primera versión: una partida guardada antes también los recibe
  function completa(e) {
    e.estilo ??= '';
    e.memoria ??= []; // consecuencias pendientes: { dia, evento, persona }
    e.marcas ??= {}; // lo que ha pasado y no se olvida
    e.rival ??= { fuerza: 30, robados: 0 };
    e.rival.proxima ??= 0; // día desde el que puede volver a tentar a un cliente
    e.rival.ultimo ??= ''; // a quién tentó la última vez
    e.indultos ??= 0;
    e.cajaManana ??= e.caja; // con cuánto empezó el día
    e.preparado ??= 0; // último día que se preparó
    e.sanciones ??= 0; // auditorías que han encontrado algo ilegal
    e.entrada ??= 1; // día en que se llegó a esta fase
    e.idos ??= {}; // día en que se marchó cada cliente
    e.proximaHistoria ??= 0;
    e.taller = (Array.isArray(e.taller) ? e.taller : []).slice(0, 3).map((r) => Taller.limpia(r)); // bots del jugador
    for (const p of e.equipo) {
      p.vinculo ??= 50;
      p.dias ??= 0;
    }
    return e;
  }

  // previa: lo que llega de la habitación (puede faltar)
  function nueva(previa = {}, semilla = 1) {
    const casa = previa.casa || {};
    const extra = (casa.cama ? 20 : 0) + (casa.lib ? 20 : 0); // los muebles que no caben se venden
    const e = {
      version: 1,
      fase: 2,
      semilla: semilla | 0,
      minuto: APERTURA,
      dia: 1,
      momento: 'abierto', // o 'cerrado', entre el cierre y la noche
      // La fianza y las mesas se llevan casi todo: lo que ganaste de más lo conservas
      caja: Math.round(entre(280 + ((previa.dinero ?? 1000) - 1000), 200, 380) + extra),
      deuda: 0,
      impagos: 0,
      experiencia: 0,
      reputacion: 50,
      investigacion: 0,
      nota: previa.nota ?? 0,
      muebles: { silla: !!casa.silla, tele: !!casa.tele, cafe: !!casa.cafe },
      mercados: {},
      noticia: null,
      proximaNoticia: APERTURA + 50,
      noticiasUsadas: [],
      cuentas: [],
      equipo: previa.socio ? [personaNueva(previa.socio)] : [],
      bots: [
        { mercado: 'BTC', estrategia: 'tendencia' },
        { mercado: 'KIL', estrategia: 'rebote' },
        { mercado: 'PIX', estrategia: 'tendencia' },
      ],
      mejoras: Object.fromEntries(Object.keys(MEJORAS_XP).map((k) => [k, 0])),
      compras: {},
      politica: { corte: 80, verificar: false },
      auditoria: { dia: 0, limpias: 0, sucias: 0, excesos: 0, normas: 0, ultima: null },
      expediente: 0,
      departamentos: null,
      tecnologias: [],
      crisis: null,
      crisisSuperadas: 0,
      crisisDia: 0,
      apagon: 0, // minuto en que vuelve la luz
      visita: { id: 'carmen', minuto: APERTURA + 12 },
      vistos: [],
      proximoEvento: 2 * 1440,
      eventosVistos: [],
      cola: [],
      comparacion: { tuyo: 100, mantener: 100, precios: {} },
      historico: [],
      ingresos: 0,
      perdidos: 0,
      llamadas: 0,
      decisiones: 0,
      segundos: 0,
      final: '', // 'ganado' o 'quiebra'
      vistas: {}, // introducciones ya vistas, por fase
      diario: [],
    };
    completa(e);
    const azar = azarDe(e);
    e.mercados = FuenteSimulada.crea(azar, mercadosDeFase(2));
    for (const id in e.mercados) pronostica(e, id, azar);
    anotaPrecios(e);
    return e;
  }
  const anotaPrecios = (e) => {
    for (const id in e.mercados) e.comparacion.precios[id] = e.mercados[id].precio;
  };
  function pronostica(e, id, azar) {
    const m = e.mercados[id];
    const real = Math.sign(m.deriva);
    const p = e.mejoras.pizarra ? 0.85 : 0.7;
    m.pronostico =
      azar() < p
        ? real
        : elige(
            azar,
            [-1, 0, 1].filter((x) => x !== real),
          );
    m.visto = m.deriva;
  }

  // ---------- Contexto de una acción: estado copiado, azar y avisos ----------
  function contexto(estado) {
    const e = completa(structuredClone(estado));
    const eventos = [];
    const di = (tipo, texto, datos) => {
      eventos.push({ tipo, texto, ...datos });
      if (texto) {
        const m = minuto(e);
        e.diario.unshift(`Día ${e.dia}, ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}: ${texto}`);
        e.diario.length = Math.min(40, e.diario.length);
      }
    };
    return { e, azar: azarDe(e), di, eventos };
  }
  const euros = (x) =>
    `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' }).format(Math.round(x))}\u00a0€`;
  const porcentaje = (x) =>
    `${x < -0.0005 ? '−' : x > 0.0005 ? '+' : ''}${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(x) * 100)}\u00a0%`;

  // ---------- Operar ----------
  function apuntaOperacion(e, c, id, lado) {
    const regla = ficha(c.id).regla;
    c.operaciones++;
    if (
      !permitido(c, id) ||
      (regla === 'sincortos' && lado === -1) ||
      (regla === 'calma' && c.operaciones > MAX_OPERACIONES)
    )
      c.normaRota = true;
  }
  function abre(e, c, id, dinero, lado = 1) {
    dinero = Math.min(dinero, c.efectivo);
    const p = c.posiciones[id];
    if (dinero < 1 || !abierto(e, id) || e.apagon > e.minuto || (p && p.lado !== lado)) return false;
    const neto = dinero * (1 - costeOperar(e, c));
    c.efectivo -= dinero;
    const q = p || { lado, unidades: 0, entrada: 0, pagado: 0, desde: e.minuto };
    q.unidades += neto / e.mercados[id].precio;
    q.entrada += neto;
    q.pagado += dinero;
    c.posiciones[id] = q;
    apuntaOperacion(e, c, id, lado);
    return true;
  }
  function cierra(e, c, id) {
    const p = c.posiciones[id];
    if (!p || !abierto(e, id) || e.apagon > e.minuto) return null;
    const cobro = valorPosicion(e, id, p) * (1 - costeOperar(e, c));
    c.efectivo += cobro;
    delete c.posiciones[id];
    apuntaOperacion(e, c, id, p.lado);
    return cobro - p.pagado;
  }
  const cierraTodo = (e, c) => Object.keys(c.posiciones).forEach((id) => cierra(e, c, id));

  // ---------- Quién lleva cada cuenta ----------
  // Devuelve '' si se puede, o el motivo por el que no
  function asigna(e, c, gestor) {
    if (gestor === c.gestor) return '';
    if (esBot(gestor)) {
      const n = Number(gestor.slice(3));
      if (!(n >= 1 && n <= Math.min(3, numBots(e)))) return 'Todavía no tienes ese bot.';
      if (cuentasDe(e, gestor).length) return 'Ese bot ya lleva otra cuenta.';
    } else if (gestor === 'torre') {
      if (e.fase < 5) return 'Todavía no tienes una torre.';
    } else if (gestor !== 'tu') {
      const p = persona(e, gestor);
      if (!p || p.rol !== 'gestor') return 'Esa persona no lleva cuentas.';
      if (cuentasDe(e, gestor).length >= limiteCuentas(e, p))
        return `${PERSONAS[p.id].nombre} ya lleva ${limiteCuentas(e, p)} cuentas.`;
    }
    c.gestor = gestor;
    c.proxima = e.minuto + 2;
    return '';
  }
  const ESTRATEGIAS = {
    // Sigue el movimiento: 1 comprar, 0 salir, null esperar
    tendencia(h, vol) {
      const d = media(h.slice(-20)) / media(h.slice(-110)) - 1;
      return d > vol * 4 ? 1 : d < -vol * 1.5 ? 0 : null;
    },
    // Compra lo que acaba de caer
    rebote(h) {
      const w = h.slice(-90);
      const m = media(w);
      const z = (h[h.length - 1] - m) / (Math.sqrt(media(w.map((x) => (x - m) ** 2))) || 1);
      return z < -2.2 ? 1 : z > 1.3 ? 0 : null;
    },
  };
  function trabajaBot(e, c, azar) {
    const b = e.bots[Number(c.gestor.slice(3)) - 1];
    for (const id in c.posiciones) if (id !== b.mercado) cierra(e, c, id);
    if (!abierto(e, b.mercado) || !permitido(c, b.mercado)) return;
    // Si el cliente quiere pocas operaciones, no entra cuando ya no le quedaría una para salir
    const sinMargen = ficha(c.id).regla === 'calma' && c.operaciones > MAX_OPERACIONES - 2;
    const m = e.mercados[b.mercado];
    const p = c.posiciones[b.mercado];
    const dentro = !!p;
    const propia = b.estrategia.startsWith('propia') && e.taller[Number(b.estrategia.slice(6)) - 1];
    if (!propia && !ESTRATEGIAS[b.estrategia]) return;
    // Los bots del jugador miran el mercado cada cinco minutos, como en su prueba
    if (propia && e.minuto % 5) return;
    const opina = propia
      ? Taller.opina(
          propia,
          m.historial,
          p && { entrada: p.entrada / p.unidades, minutos: e.minuto - (p.desde ?? e.minuto) },
        )
      : ESTRATEGIAS[b.estrategia](m.historial, MERCADOS[b.mercado].vol);
    // Afinado, descarta parte de las compras contra la tendencia
    if (opina === 1 && !dentro && !sinMargen && !(m.deriva < 0 && azar() < 0.25 * e.mejoras.algoritmo))
      abre(e, c, b.mercado, valor(e, c) * PARTE[e.fase][c.riesgo]);
    else if (opina === 0 && dentro) cierra(e, c, b.mercado);
  }
  // Un gestor (o la torre) elige el mercado que mejor va. Con `p` de acertar; si falla, al azar
  function decide(e, c, p, azar) {
    if (e.minuto < c.proxima) return;
    const regla = ficha(c.id).regla;
    c.proxima = e.minuto + (regla === 'calma' ? 150 : 75) + Math.floor(azar() * 60);
    if (regla === 'calma' && c.operaciones >= MAX_OPERACIONES - 1) return;
    const puede = Object.keys(e.mercados).filter((id) => abierto(e, id) && permitido(c, id));
    if (!puede.length) return;
    const cortos = e.mejoras.cortos && regla !== 'sincortos' && c.riesgo > 0;
    // Con un rumor sin confirmar, quien sabe filtrarlo no se acerca
    const fuerza = (id) =>
      e.noticia?.mercado === id && e.noticia.etiqueta === 'rumor'
        ? 0
        : cortos
          ? Math.abs(e.mercados[id].deriva)
          : e.mercados[id].deriva;
    // Acertar es entrar en uno que va a favor, no adivinar siempre el mejor de todos
    const aFavor = puede.filter((x) => fuerza(x) > 0);
    // Con prisa se decide peor: ir a lo atrevido también cuesta acierto
    const bien = azar() < p + [0.02, 0, -0.14][c.riesgo];
    const id = bien ? (aFavor.length ? elige(azar, aFavor) : '') : elige(azar, [...puede, '']);
    const lado = bien && cortos && id && e.mercados[id].deriva < 0 ? -1 : 1;
    for (const x in c.posiciones) if (x !== id || c.posiciones[x].lado !== lado) cierra(e, c, x);
    if (id && !c.posiciones[id]) abre(e, c, id, valor(e, c) * PARTE[e.fase][c.riesgo], lado);
  }
  function trabaja(e, c, azar, noche) {
    if (c.cortada || e.apagon > e.minuto || c.gestor === 'tu') return;
    if (e.fase === 5 && c.gestor === 'torre') return decide(e, c, aciertoTorre(e), azar);
    if (esBot(c.gestor)) return trabajaBot(e, c, azar);
    const p = persona(e, c.gestor);
    if (p && !p.libre && (!noche || e.compras.sucursal)) decide(e, c, acierto(e, p), azar);
  }
  // Corte automático: sale antes de que la pérdida llegue al límite del cliente
  // De noche también corta, pero nadie llama por teléfono hasta la mañana
  function vigila(e, c, di, noche) {
    const hayCorte =
      conRol(e, 'riesgos') || jefe(e, 'riesgos') || (e.fase === 5 && saturacion(e, 'riesgo') <= 1);
    const limite = ficha(c.id).max;
    const pierde = -hoy(e, c) * 100;
    if (
      hayCorte &&
      !c.cortada &&
      pierde >= (limite * e.politica.corte) / 100 &&
      Object.keys(c.posiciones).some((id) => abierto(e, id))
    ) {
      cierraTodo(e, c);
      c.cortada = true;
      di('op', `Riesgos corta las pérdidas de ${ficha(c.id).nombre} en ${porcentaje(-pierde / 100)}.`);
    }
    if (!noche && !c.avisada && pierde >= limite) {
      c.avisada = true;
      e.auditoria.excesos++;
      if (e.fase === 5) c.confianza = entre(c.confianza - 4, 0, 100);
      else if (jefe(e, 'clientes')) {
        e.llamadas++;
        di('op', `${PERSONAS[jefe(e, 'clientes').id].nombre} atiende la llamada de ${ficha(c.id).nombre}.`);
      } else e.cola.push({ tipo: 'llamada', cuenta: c.id });
    }
  }

  // ---------- Noticias ----------
  function pasaNoticias(e, azar, di) {
    const n = e.noticia;
    if (n && n.giro && e.minuto >= n.giro) {
      n.giro = 0;
      e.mercados[n.mercado].deriva *= -1.3; // era mentira: el precio se da la vuelta
      pronostica(e, n.mercado, azar);
      if (!n.etiqueta) di('op', `Era un rumor falso: ${MERCADOS[n.mercado].nombre} se da la vuelta.`);
    }
    if (n && e.minuto >= n.fin) {
      const cambio = e.mercados[n.mercado].precio / n.precio - 1;
      di('op', `Tras la noticia, ${MERCADOS[n.mercado].nombre} se movió ${porcentaje(cambio)}.`);
      e.noticia = null;
      e.proximaNoticia = e.minuto + 40 + Math.floor(azar() * 80);
    }
    if (e.noticia || e.minuto < e.proximaNoticia || minuto(e) > 1090 || minuto(e) < APERTURA) return;
    publica(e, azar, di);
  }
  function publica(e, azar, di, forzada) {
    const vale = (k) =>
      e.mercados[NOTICIAS[k][0]] &&
      abierto(e, NOTICIAS[k][0]) &&
      (MERCADOS[NOTICIAS[k][0]].horario !== 'bolsa' || minuto(e) < 930);
    let libres = NOTICIAS.map((_, k) => k).filter((k) => vale(k) && !e.noticiasUsadas.includes(k));
    if (!libres.length) {
      e.noticiasUsadas = [];
      libres = NOTICIAS.map((_, k) => k).filter(vale);
    }
    const k = forzada ?? elige(azar, libres);
    const [mercado, sentido, texto] = NOTICIAS[k];
    const m = e.mercados[mercado];
    const rumor = e.fase >= 3 && azar() < 0.35;
    const real = rumor || azar() < 0.78 ? sentido : -sentido;
    e.noticiasUsadas.push(k);
    m.deriva = MERCADOS[mercado].vol * 0.17 * real;
    m.quedan = 110;
    m.precio *= 1 + MERCADOS[mercado].vol * (mercado === 'PET' ? 9 : 3) * real;
    pronostica(e, mercado, azar);
    const experto = conRol(e, 'noticias') || e.tecnologias.includes('lectura');
    const etiqueta = experto && azar() < 0.88 ? (rumor ? 'rumor' : 'confirmada') : '';
    e.noticia = {
      mercado,
      sentido,
      texto,
      precio: m.precio,
      desde: e.minuto,
      fin: e.minuto + 110,
      giro: rumor ? e.minuto + 30 : 0,
      etiqueta,
    };
    // Sara y la pantalla de cotizaciones hacen que el equipo reaccione enseguida; verificar lo retrasa
    const espera = e.politica.verificar ? 32 : 3;
    for (const c of e.cuentas)
      if ((c.gestor === 'sara' || e.compras.ticker || e.fase === 5) && !esBot(c.gestor))
        c.proxima = Math.min(c.proxima, e.minuto + espera);
    di('noticia', texto + '.', { mercado });
  }

  // ---------- Dilemas ----------
  const peorCuenta = (e) => [...e.cuentas].sort((a, b) => a.confianza - b.confianza)[0];
  // De quién habla un dilema: el cliente más descontento de los que encajan (con: 'fondo' o 'negocio')
  const encajaCliente = (c, con) =>
    !con || c.tipo === 'fondo' || (con === 'negocio' && !!ficha(c.id).negocio);
  const deQuien = (e, v) => peorCuenta({ cuentas: e.cuentas.filter((c) => encajaCliente(c, v.con)) });
  const socio = (e) => persona(e, 'leo') || persona(e, 'sara');
  const importe = (e, x) => x * ESCALA[e.fase];
  // Lo que se paga por elegirlo hay que tenerlo. Una multa o una subida de precios (forzoso) llega igual
  const puedePagar = (e, o) => {
    // Con azar, solo es un precio si se paga salga lo que salga
    const pago = o.ef?.caja ?? Math.max(o.azar?.si.caja ?? 0, o.azar?.no.caja ?? 0);
    return !!o.forzoso || pago >= 0 || e.caja + importe(e, pago) >= 0;
  };
  // Fondos que podrían llegar: ni están ya contigo ni se han ido hace poco
  const fondosLibres = (e) =>
    e.cuentas.length >= MAX_CUENTAS[5]
      ? []
      : Object.keys(FONDOS).filter((id) => !cuentaDe(e, id) && !(e.dia - e.idos[id] < DIAS_PARA_VOLVER));
  function eventoPosible(e, id) {
    const v = EVENTOS[id];
    if (v.oculto) return false;
    if (!v.fases.includes(e.fase) || (v.unico && e.eventosVistos.includes(id))) return false;
    if (v.pide === 'socio' && !socio(e)) return false;
    if (v.pide === 'fondoLibre' && !fondosLibres(e).length) return false;
    // Cuando Sara ya es socia, nadie se la puede llevar
    if (id === 'rival' && socio(e).id === 'sara' && e.marcas.saraSocia) return false;
    return !(v.evita && e.compras[v.evita]) && (!v.titulo.includes('{peor}') || !!deQuien(e, v));
  }
  function lanzaEvento(e, azar, di, forzado) {
    let posibles = Object.keys(EVENTOS).filter((id) => eventoPosible(e, id));
    // No se repite ninguno de los ocho últimos. Si no queda otro, vuelve el que hace más que no sale
    const nuevos = posibles.filter((id) => !e.eventosVistos.slice(-8).includes(id));
    const hace = (id) => e.eventosVistos.lastIndexOf(id);
    posibles = nuevos.length ? nuevos : posibles.sort((a, b) => hace(a) - hace(b)).slice(0, 1);
    const id = forzado || (posibles.length && elige(azar, posibles));
    e.proximoEvento = e.minuto + 1440 * (e.fase === 2 ? 1.4 : 0.9) + Math.floor(azar() * 500);
    if (!id) return;
    e.eventosVistos.push(id);
    if (e.eventosVistos.length > 40) e.eventosVistos.shift();
    const v = EVENTOS[id];
    const ops = jefe(e, 'operaciones');
    if (v.leve && ops) {
      const o = puedePagar(e, v.opciones[v.auto]) ? v.opciones[v.auto] : v.opciones[1 - v.auto];
      const txt = resuelve(e, o, azar);
      return di(
        'op',
        `${PERSONAS[ops.id].nombre} resuelve: ${v.titulo.toLowerCase()}. ${o.t}. ${txt}`.trim(),
      );
    }
    e.cola.push({ tipo: 'dilema', evento: id, cuenta: deQuien(e, v)?.id || '' });
  }
  function aplicaEfecto(e, ef, azar, q = {}) {
    const peor = cuentaDe(e, q.cuenta) || peorCuenta(e);
    const s = socio(e);
    const quien = persona(e, q.persona);
    const anima = (p, x) => (p.animo = entre(p.animo + x, 0, 100));
    const reglas = {
      caja: (x) => (e.caja += importe(e, x)),
      apagon: (x) => (e.apagon = e.minuto + x),
      reputacion: (x) => (e.reputacion = entre(e.reputacion + x, 0, 100)),
      confianza: (x) => e.cuentas.forEach((c) => (c.confianza = entre(c.confianza + x, 0, 100))),
      confianzaPeor: (x) => peor && (peor.confianza = entre(peor.confianza + x, 0, 100)),
      vendePeor: () => peor && cierraTodo(e, peor),
      expediente: (x) => (e.expediente += x),
      animo: (x) => e.equipo.forEach((p) => anima(p, x)),
      animoSocio: (x) => s && anima(s, x),
      sueldoSocio: (x) => s && (s.sueldo += importe(e, x)),
      socioFuera: () => s && despide(e, s.id),
      investigacion: (x) => (e.investigacion = Math.max(0, e.investigacion + x)),
      auditoriaEn: (x) => (e.auditoria.dia = Math.max(e.dia, e.auditoria.dia + x)),
      fondoNuevo: () => llegaFondo(e, azar),
      // Historias
      estilo: (x) => (e.estilo = x),
      experiencia: (x) => (e.experiencia += x),
      marca: (x) => (e.marcas[x] = true),
      limpia: () => (e.expediente = 0),
      indulto: (x) => (e.indultos += x),
      rival: (x) => (e.rival.fuerza = entre(e.rival.fuerza + x, 0, 100)),
      vende: () => (e.final = 'vendida'),
      fijaPeor: (x) => peor && (peor.fija = Math.round(peor.fija * x)),
      seVaPeor: () => {
        if (!peor) return;
        e.cuentas = e.cuentas.filter((c) => c !== peor);
        e.idos[peor.id] = e.dia;
        e.perdidos++;
      },
      pierdePeor: () => {
        if (!peor) return;
        reglas.seVaPeor();
        e.rival.robados++;
      },
      vinculo: (x) => quien && (quien.vinculo = entre(quien.vinculo + x, 0, 100)),
      animoDe: (x) => quien && anima(quien, x),
      nivel: (x) => quien && (quien.nivel = Math.min(12, quien.nivel + x)),
      sueldoDe: (x) => quien && (quien.sueldo += Math.round(importe(e, x) / (e.fase >= 4 ? 2 : 1))),
      libreHoy: () => quien && (quien.libre = true),
      fuera: () => quien && despide(e, quien.id),
    };
    for (const k in ef) reglas[k](ef[k]);
  }
  function resuelve(e, opcion, azar, q = {}) {
    if (opcion.luego) recuerda(e, opcion.luego.evento, opcion.luego.dias, q.persona, q.cuenta);
    if (!opcion.azar) {
      aplicaEfecto(e, opcion.ef, azar, q);
      return '';
    }
    const a = opcion.azar;
    const p =
      {
        animoSocio: entre((socio(e)?.animo ?? 0) / 90, 0.1, 0.95),
        vinculo: entre((persona(e, q.persona)?.vinculo ?? 0) / 85, 0.1, 0.95),
        reputacion: entre(e.reputacion / 90, 0.1, 0.95),
      }[a.p] ?? a.p;
    const bien = azar() < p;
    aplicaEfecto(e, bien ? a.si : a.no, azar, q);
    return bien ? a.txtSi : a.txtNo;
  }
  function despide(e, id) {
    e.cuentas.filter((c) => c.gestor === id).forEach((c) => (c.gestor = 'tu'));
    e.equipo = e.equipo.filter((p) => p.id !== id);
  }
  // Textos de un dilema con los nombres y los importes de esta partida
  function textoDilema(e, q) {
    const v = EVENTOS[q.evento];
    const pon = (t, ef = {}) =>
      t
        .replace('{peor}', ficha(q.cuenta)?.nombre || 'Un cliente')
        .replace('{socio}', socio(e) ? PERSONAS[socio(e).id].nombre : 'tu socio')
        .replace('{caja}', euros(Math.abs(importe(e, ef.caja || 0))))
        .replace(
          '{sueldo}',
          euros(
            ef.sueldoDe ? importe(e, ef.sueldoDe) / (e.fase >= 4 ? 2 : 1) : importe(e, ef.sueldoSocio || 0),
          ),
        );
    return {
      titulo: pon(v.titulo),
      texto: pon(v.texto),
      opciones: v.opciones.map((o) => [pon(o.t), pon(o.d, o.ef || o.azar?.si), puedePagar(e, o)]),
    };
  }

  // ---------- Historias: memoria, personas y rival ----------
  function recuerda(e, evento, dias, quien = '', cuenta = '') {
    e.memoria.push({ dia: e.dia + dias, evento, persona: quien, cuenta });
  }
  // Saca la primera consecuencia que toque hoy, si todavía tiene sentido
  function cuentaHistoria(e) {
    if (!e.estilo) {
      e.cola.push({ tipo: 'dilema', evento: 'estilo', cuenta: '' });
      return;
    }
    const i = e.memoria.findIndex((x) => x.dia <= e.dia);
    if (i < 0 || e.minuto < e.proximaHistoria) return;
    const [x] = e.memoria.splice(i, 1);
    const v = EVENTOS[x.evento];
    const quien = v.quien || x.persona || '';
    if (v.quien && !persona(e, v.quien)) return; // ya no trabaja aquí
    let cliente = deQuien(e, v);
    if (`${v.titulo} ${v.texto}`.includes('{peor}')) {
      // Si la historia empezó con un cliente, es ese y no otro. Si se ha ido, se acaba aquí
      if (x.cuenta) cliente = cuentaDe(e, x.cuenta);
      if (x.cuenta && !cliente) return;
      if (!cliente) return void e.memoria.push({ ...x, dia: e.dia + 2 }); // ya aparecerá alguien que encaje
    }
    e.proximaHistoria = e.minuto + 200;
    e.cola.push({ tipo: 'dilema', evento: x.evento, cuenta: cliente?.id || '', persona: quien });
  }
  // Cada mañana: alguien puede empezar su historia, y el rival mueve ficha
  function amaneceHistoria(e, azar, rendimiento) {
    for (const p of e.equipo) p.dias++;
    const nuevos = e.equipo.filter((p) => ARCOS[p.id] && p.dias >= 2 && !e.marcas[`arco_${p.id}`]);
    const enCurso = e.memoria.some((x) => EVENTOS[x.evento].quien);
    if (nuevos.length && !enCurso && azar() < 0.6) {
      const p = elige(azar, nuevos);
      e.marcas[`arco_${p.id}`] = true;
      recuerda(e, ARCOS[p.id], 0, p.id);
    }
    if (e.fase < 3 || e.marcas.rivalComprada || e.marcas.rivalCerrada) return;
    const r = e.rival;
    if (!e.marcas.rivalLlega) {
      e.marcas.rivalLlega = true;
      return recuerda(e, 'rivalLlega', 0);
    }
    // Crece cuando tú flojeas y se apaga cuando la gente habla bien de ti
    r.fuerza = entre(r.fuerza + (rendimiento < 0 ? 4 : 0) + (60 - e.reputacion) / 12, 0, 100);
    if (e.memoria.some((x) => x.evento.startsWith('rival'))) return;
    const una = (id, si) => {
      if (!si || e.marcas[id]) return false;
      e.marcas[id] = true;
      recuerda(e, id, 0);
      return true;
    };
    if (e.fase === 5 && una('rivalOferta', r.fuerza >= 60)) return;
    if (
      e.fase === 5 &&
      una('rivalVenta', r.fuerza <= 22 && e.dia - e.entrada >= 4 && fondosLibres(e).length > 0)
    )
      return;
    if (e.fase === 4 && una('rivalPacto', e.dia % 3 === 0)) return;
    if (una(`rivalRumor`, r.fuerza >= 35 && azar() < 0.3)) return;
    // Tienta a un cliente descontento, sin insistir: ni al mismo dos veces seguidas ni cada pocos días
    if (e.marcas.pacto || e.dia < r.proxima) return;
    const debil = peorCuenta({ cuentas: e.cuentas.filter((c) => c.id !== r.ultimo) });
    if (!debil || debil.confianza >= 55 || azar() >= 0.1 + r.fuerza / 250) return;
    r.proxima = e.dia + DIAS_ENTRE_LLAMADAS;
    r.ultimo = debil.id;
    recuerda(e, 'rivalCliente', 0, '', debil.id);
  }

  // ---------- Un minuto de juego ----------
  function pasaMinuto({ e, azar, di }, noche) {
    e.minuto++;
    const m = minuto(e);
    FuenteSimulada.avanza(e.mercados, e.minuto, azar, {
      sucursal: !!e.compras.sucursal || e.fase === 5,
      crisis: e.crisis ? 1 : 0,
    });
    if (e.mercados.FUT) e.mercados.FUT.deriva = e.mercados.IDX.deriva * 3;
    for (const id in e.mercados) if (e.mercados[id].visto !== e.mercados[id].deriva) pronostica(e, id, azar);
    if (e.apagon && e.apagon === e.minuto) {
      e.apagon = 0;
      di('op', 'Vuelve la luz.');
    }
    for (const c of e.cuentas) {
      trabaja(e, c, azar, noche);
      vigila(e, c, di, noche);
    }
    if (noche) return;
    if (m === 540) di('campana', 'Abre la bolsa.');
    if (m === CIERRE_BOLSA) di('campana', 'Cierra la bolsa. Ya puedes cerrar el día.');
    pasaNoticias(e, azar, di);
    cansaEquipo(e, di);
    if (e.visita && e.minuto >= e.visita.minuto) {
      e.cola.push({ tipo: 'visita', cuenta: e.visita.id });
      if (!e.vistos.includes(e.visita.id)) e.vistos.push(e.visita.id);
      e.visita = null;
    }
    if (m > 590 && m < 1080 && !e.cola.length) cuentaHistoria(e);
    if (e.minuto >= e.proximoEvento && m > 560 && m < 1100 && !e.cola.length) lanzaEvento(e, azar, di);
  }
  function cansaEquipo(e, di) {
    const alivio =
      (e.compras.calor ? 0.75 : 1) *
      (e.muebles.cafe ? 0.85 : 1) *
      (e.compras.descanso ? 0.7 : 1) *
      (ESTILOS[e.estilo]?.cansancio ?? 1);
    for (const p of e.equipo) {
      if (p.libre) continue;
      const n = cuentasDe(e, p.id).length;
      const carga =
        p.rol !== 'gestor' || p.area === 'operaciones' ? 0.011 : [0.008, 0.02, 0.05][Math.min(2, n)];
      p.animo = entre(p.animo - carga * alivio, 0, 100);
      if (p.animo >= 25 || p.queja) continue;
      p.queja = true;
      if (jefe(e, 'operaciones') && jefe(e, 'operaciones') !== p) {
        p.libre = true;
        p.animo = entre(p.animo + 35, 0, 100);
        di(
          'op',
          `${PERSONAS[p.id].nombre} está ${PERSONAS[p.id].mujer ? 'agotada' : 'agotado'} y se le da la tarde libre.`,
        );
      } else e.cola.push({ tipo: 'queja', persona: p.id });
    }
  }

  // ---------- Cierre del día ----------
  function cierraCuenta(e, c) {
    const f = ficha(c.id);
    const v = valor(e, c);
    const r = v / c.base - 1;
    const p = r * 100;
    // Solo se cobra por superar el máximo anterior: no se cobra dos veces la misma subida
    const estilo = ESTILOS[e.estilo] || { enfado: 1, exito: 1 };
    const exito = c.exito * estilo.exito * Math.max(0, v - c.techo);
    const fija = p <= -f.max ? 0 : c.fija;
    retira(e, c, exito);
    c.techo = Math.max(c.techo, v - exito);
    const parada = !c.operaciones && !Object.keys(c.posiciones).length;
    // Si la lleva otro y no encontró dónde entrar, el cliente lo entiende
    let d = parada ? (c.gestor === 'tu' ? -6 : 0) : p <= -f.max ? -20 : p < -0.05 ? -6 : p >= f.min ? 10 : 2;
    if (d < 0) d *= estilo.enfado;
    if (d < 0 && e.tecnologias.includes('asistente')) d /= 2;
    if (jefe(e, 'clientes')) d += 2;
    if (e.fase === 5)
      d += saturacion(e, 'comercial') <= 1 ? 2 : -3 * Math.min(2, exceso(e, 'comercial') + 0.5);
    if (c.normaRota) {
      d -= 10;
      e.auditoria.normas++;
    }
    // Sin reputación, los clientes empiezan a buscar la salida
    if (e.fase >= 3 && e.reputacion < 20) d -= 10;
    const antes = c.confianza;
    c.confianza = entre(c.confianza + d, 0, 100);
    c.dias++;
    e.caja += exito + fija;
    e.ingresos += exito + fija;
    // El contrato también cambia la confianza: se revisa antes de apuntar cómo queda
    const contrato = c.contrato ? revisaContrato(e, c, f) : null;
    const fila = {
      cuenta: c.id,
      r,
      exito,
      fija,
      cambio: Math.round(c.confianza - antes),
      confianza: c.confianza,
      normaRota: c.normaRota,
      parada,
      gestor: c.gestor,
      amplia: 0,
      contrato,
      seVa: c.confianza <= 10,
    };
    if (c.confianza >= 80 && !c.ampliada && c.tipo === 'particular') {
      c.ampliada = true;
      fila.amplia = c.aportado / 2;
      aporta(c, fila.amplia);
      c.fija = Math.round(c.fija * 1.5);
    }
    return fila;
  }
  const aporta = (c, x) => {
    c.efectivo += x;
    c.aportado += x;
    c.techo += x;
  };
  // Saca dinero de una cuenta, también de lo invertido si hace falta
  function retira(e, c, x) {
    const queda = 1 - x / valor(e, c);
    c.efectivo *= queda;
    for (const p of Object.values(c.posiciones)) {
      p.unidades *= queda;
      p.entrada *= queda;
      p.pagado *= queda;
    }
  }
  function revisaContrato(e, c, f) {
    const k = c.contrato;
    if (--k.quedan > 0) return null;
    const v = valor(e, c);
    const r = (v / k.inicio - 1) * 100;
    let res;
    if (r >= k.objetivo) {
      k.cumplidos++;
      const prima = Math.round(f.penaliza * 0.8);
      e.caja += prima;
      e.ingresos += prima;
      e.reputacion = entre(e.reputacion + 4, 0, 100);
      aporta(c, f.capital * 0.2);
      res = { ok: true, r, dinero: prima };
    } else if (r < 0) {
      k.fallados++;
      e.caja -= f.penaliza;
      c.confianza = entre(c.confianza - 15, 0, 100);
      e.reputacion = entre(e.reputacion - 4, 0, 100);
      res = { ok: false, r, dinero: -f.penaliza };
    } else {
      // Ni pierde ni cumple: no hay multa, pero el fondo se impacienta
      c.confianza = entre(c.confianza - 8, 0, 100);
      res = { ok: null, r, dinero: 0 };
    }
    k.quedan = f.plazo;
    k.inicio = valor(e, c);
    return res;
  }
  function audita(e) {
    const puntos = revision(e).map((p) => ({ ...p }));
    const ayuda = jefe(e, 'riesgos') || (e.fase === 5 && saturacion(e, 'riesgo') <= 1);
    if (ayuda) {
      const salva = puntos.find((p) => !p.ok && p.id !== 'legalidad');
      if (salva) Object.assign(salva, { ok: true, texto: salva.texto + '. Riesgos lo justificó a tiempo' });
    }
    if (e.indultos && puntos.some((p) => !p.ok)) {
      e.indultos--;
      for (const p of puntos)
        if (!p.ok) Object.assign(p, { ok: true, texto: `${p.texto}. Omar lo paró a tiempo` });
    }
    const fallos = puntos.filter((p) => !p.ok).length;
    // Lo ilegal se paga según lo que tengas y las veces que te hayan pillado
    const ilegal = puntos.some((p) => p.id === 'legalidad' && !p.ok);
    let sancion = 0;
    if (ilegal) {
      const parte = Math.min(0.5, 0.06 * (e.expediente + e.sanciones));
      sancion = Math.round(Math.max(0, e.caja) * parte);
      e.sanciones++;
      if (e.sanciones > 1) for (const c of e.cuentas) c.confianza = entre(c.confianza - 6, 0, 100);
    }
    const multa = Math.round(fallos * gastos(e) * 1.2 * (1 + e.expediente * 0.5)) + sancion;
    e.caja -= multa;
    const a = e.auditoria;
    if (fallos) a.sucias++;
    else a.limpias++;
    // Cuanto mejor te conocen, menos sorprende que lo hagas bien
    const sube = fallos ? -9 * fallos : e.reputacion < 60 ? 10 : e.reputacion < 80 ? 6 : 3;
    e.reputacion = entre(e.reputacion + sube, 0, 100);
    e.expediente = 0;
    Object.assign(a, {
      excesos: 0,
      normas: 0,
      dia: e.dia + DIAS_AUDITORIA[e.fase],
      ultima: { dia: e.dia, fallos, multa },
    });
    return { puntos, fallos, multa, sancion, sube, sanciones: ilegal ? e.sanciones : 0 };
  }
  function compara(e) {
    const base = suma(e.cuentas, (c) => c.base);
    const k = e.comparacion;
    if (base) k.tuyo *= gestionado(e) / base;
    k.mantener *= media(
      Object.keys(e.mercados).map((id) => e.mercados[id].precio / (k.precios[id] || e.mercados[id].precio)),
    );
    anotaPrecios(e);
  }
  function cierraDia({ e, azar, di }) {
    if (e.momento !== 'abierto' || minuto(e) < CIERRE_BOLSA) return 'Todavía no se puede cerrar el día.';
    const durante = Math.round(e.caja - e.cajaManana); // compras, dilemas y extras de hoy
    compara(e);
    const filas = e.cuentas.map((c) => cierraCuenta(e, c));
    for (const f of filas.filter((x) => x.seVa)) {
      e.perdidos++;
      e.idos[f.cuenta] = e.dia;
    }
    e.cuentas = e.cuentas.filter((c) => c.confianza > 10);
    const gasto = gastos(e);
    e.caja -= gasto;
    const auditoria = e.fase >= 3 && e.dia >= e.auditoria.dia ? audita(e) : null;
    if (e.fase >= 3 && e.cuentas.length)
      e.reputacion = entre(
        // Por encima de 75 se desgasta sola: hay que seguir ganándosela
        e.reputacion +
          (media(e.cuentas.map((c) => c.confianza)) - 70) / 12 -
          Math.max(0, e.reputacion - 75) / 4,
        0,
        100,
      );
    if (e.departamentos)
      e.investigacion += Math.round(
        15 * e.departamentos.investigacion.nivel * (0.6 + 0.4 * e.departamentos.investigacion.presupuesto),
      );
    let aviso = '';
    if (e.deuda && e.caja > e.deuda * 2) {
      e.caja -= e.deuda;
      e.deuda = 0;
      aviso = 'pagada';
    }
    if (e.caja < 0) {
      if (e.impagos) e.final = 'quiebra';
      else {
        e.impagos = 1;
        e.deuda = PRESTAMO[e.fase];
        e.caja += e.deuda;
        aviso = 'prestamo';
      }
    } else if (!e.final && objetivoCumplido(e)) e.final = 'ganado';
    e.historico.push({
      dia: e.dia,
      fase: e.fase,
      caja: Math.round(e.caja),
      gestionado: Math.round(gestionado(e)),
      tuyo: e.comparacion.tuyo,
      mantener: e.comparacion.mantener,
    });
    if (e.historico.length > 60) e.historico.shift();
    e.momento = 'cerrado';
    e.cola = [];
    di('cierre', '', { filas, gasto, aviso, auditoria, durante });
    void azar;
    return '';
  }
  function pasaNoche(ctx) {
    const { e, azar } = ctx;
    if (e.momento !== 'cerrado') return 'Primero hay que cerrar el día.';
    for (const c of e.cuentas)
      Object.assign(c, {
        base: valor(e, c),
        operaciones: 0,
        normaRota: false,
        avisada: false,
        cortada: false,
      });
    do pasaMinuto(ctx, true);
    while (minuto(e) !== APERTURA);
    const ayer = e.historico[e.historico.length - 1];
    const anterior = e.historico[e.historico.length - 2];
    e.dia++;
    e.cajaManana = e.caja;
    e.momento = 'abierto';
    e.noticia = null;
    e.apagon = 0;
    e.proximaNoticia = e.minuto + 40 + Math.floor(azar() * 40);
    for (const p of e.equipo) {
      p.animo = entre(p.animo + 14 + (e.compras.sofa || e.compras.descanso ? 10 : 0), 0, 100);
      p.libre = p.queja = false;
      if (p.id === 'nora') p.nivel = Math.min(12, p.nivel + 1);
    }
    amaneceHistoria(e, azar, ayer && anterior ? ayer.tuyo - anterior.tuyo : 0);
    if (e.crisis && --e.crisis.quedan <= 0) {
      e.crisis = null;
      e.crisisSuperadas++;
      ctx.di('bien', 'La crisis ha pasado, y sigues en pie.');
    }
    if (e.fase === 5 && !e.crisis && e.dia === e.crisisDia) empiezaCrisis(ctx);
    if (e.fase === 5) torreCreceSola(e, azar, ctx.di);
    else buscaVisita(e, azar);
    return '';
  }
  const VUELVEN = 10; // días que tarda en volver a llamar alguien que se fue
  function buscaVisita(e, azar) {
    if (e.visita || e.cuentas.length >= MAX_CUENTAS[e.fase]) return;
    const posibles = Object.entries(e.fase >= 4 ? FONDOS : CLIENTES).filter(
      ([id, f]) => f.desde <= e.fase && !(e.fase === 3 && f.desde === 2) && !cuentaDe(e, id),
    );
    let lista = posibles.filter(([id]) => !e.vistos.includes(id));
    // Si ya han pasado todos, los que rechazaste o se marcharon hace días te dan otra oportunidad.
    // Solo si los que tienes están contentos (o no te queda ninguno): siempre hay salida, pero no gratis
    if (!lista.length && contentos(e) === e.cuentas.length)
      lista = posibles
        .filter(([id]) => e.dia - (e.idos[id] ?? -VUELVEN) >= VUELVEN)
        .sort(([a], [b]) => (e.idos[a] ?? 0) - (e.idos[b] ?? 0));
    if (lista.length) e.visita = { id: lista[0][0], minuto: e.minuto + 60 + Math.floor(azar() * 120) };
  }

  // ---------- Torre y crisis ----------
  function llegaFondo(e, azar) {
    const libres = fondosLibres(e);
    if (!libres.length) return '';
    const grandes = libres.filter((id) => FONDOS[id].desde === 5);
    const id = elige(azar, grandes.length ? grandes : libres);
    const c = cuentaNueva(id, { confianza: 45 + e.reputacion / 5 });
    c.gestor = 'torre';
    c.riesgo = ficha(id).max <= 2.5 ? 0 : 1;
    e.cuentas.push(c);
    e.vistos.push(id);
    return id;
  }
  function torreCreceSola(e, azar, di) {
    if (e.dia % 2 || saturacion(e, 'comercial') > 1 || e.reputacion < 45 || e.crisis) return;
    const id = llegaFondo(e, azar);
    if (id) di('bien', `Comercial consigue un fondo nuevo: ${ficha(id).nombre}.`);
  }
  function empiezaCrisis({ e, di }) {
    e.crisis = { quedan: 3 };
    const golpe = e.tecnologias.includes('cobertura') ? 0.5 : 1;
    for (const id in e.mercados) {
      const refugio = MERCADOS[id].grupo === 'refugio';
      e.mercados[id].precio *= 1 + (refugio ? 0.03 : -0.05 * golpe);
      e.mercados[id].deriva = MERCADOS[id].vol * 0.3 * (refugio ? 1 : -1);
      e.mercados[id].quedan = 300;
    }
    di('crisis', 'Crisis en los mercados: todo cae menos el oro. Durará tres días.');
  }

  // ---------- Cambio de fase ----------
  function subeFase({ e, azar, di }, forzado) {
    if (e.fase >= 5) return 'Ya estás en la última fase.';
    if (!forzado && e.final !== 'ganado' && !(e.final === 'visto' && objetivoCumplido(e)))
      return 'Aún no has cumplido los objetivos.';
    e.fase++;
    e.final = '';
    e.entrada = e.dia;
    e.deuda = e.impagos = e.expediente = 0;
    e.cola = [];
    e.visita = null;
    e.apagon = 0;
    e.auditoria = {
      dia: e.dia + DIAS_AUDITORIA[e.fase],
      limpias: 0,
      sucias: 0,
      excesos: 0,
      normas: 0,
      ultima: null,
    };
    e.proximoEvento = e.minuto + 1300;
    e.mercados = FuenteSimulada.crea(azar, mercadosDeFase(e.fase), e.mercados);
    for (const id in e.mercados) pronostica(e, id, azar);
    anotaPrecios(e);
    if (e.fase === 3) {
      // Con oficina propia, los clientes del garaje traen el resto de sus ahorros
      for (const c of e.cuentas) escalaCuenta(e, c, 5);
      e.caja = Math.max(1600, Math.round(e.caja * 2));
      for (const p of e.equipo) p.sueldo = Math.round(p.sueldo * 1.8);
    } else if (e.fase === 4) {
      e.caja = Math.max(14000, Math.round(e.caja * 2.6));
      for (const p of e.equipo) p.sueldo = Math.round(p.sueldo * 2.2);
      // Solo siguen las mejores cuentas particulares, con más dinero
      e.cuentas = [...e.cuentas].sort((a, b) => b.confianza - a.confianza).slice(0, 3);
      for (const c of e.cuentas) escalaCuenta(e, c, 2.5);
    } else {
      e.caja = Math.max(110000, Math.round(e.caja * 2.4));
      e.departamentos = Object.fromEntries(
        Object.keys(DEPARTAMENTOS).map((k) => [k, { nivel: k === 'trading' ? 2 : 1, presupuesto: 1 }]),
      );
      e.crisisDia = e.dia + 5;
      e.rival.fuerza = Math.max(40, e.rival.fuerza); // también él ha crecido
      // En la torre, cada persona dirige una planta: las cuentas las lleva el equipo entero
      e.cuentas = e.cuentas.filter((c) => c.tipo === 'fondo');
      for (const c of e.cuentas) {
        escalaCuenta(e, c, 2.5);
        c.gestor = 'torre';
      }
      while (e.cuentas.length < 3) if (!llegaFondo(e, azar)) break;
    }
    for (const c of e.cuentas)
      Object.assign(c, {
        base: valor(e, c),
        operaciones: 0,
        normaRota: false,
        avisada: false,
        cortada: false,
      });
    e.cajaManana = e.caja;
    di('fase', '', { fase: e.fase });
    return '';
  }
  function escalaCuenta(e, c, k) {
    const extra = valor(e, c) * (k - 1);
    aporta(c, extra);
    c.fija = Math.round(c.fija * k);
    if (c.contrato) c.contrato.inicio = valor(e, c);
  }

  // ---------- Respuestas a lo que está en la cola ----------
  function responde(ctx, i) {
    const { e, azar, di } = ctx;
    const q = e.cola.shift();
    if (!q) return 'No hay nada que responder.';
    e.decisiones++;
    const c = cuentaDe(e, q.cuenta);
    if (q.tipo === 'visita') {
      const f = ficha(q.cuenta);
      if (i === 2) return (di('op', `Rechazas a ${f.nombre}.`), '');
      const extra =
        (e.compras.neon && e.fase === 2 ? 10 : 0) +
        (e.compras.juntas ? 10 : 0) +
        (q.cuenta === 'carmen' && e.nota >= 7 ? 15 : 0) +
        (e.fase >= 3 ? (e.reputacion - 50) / 5 : 0) -
        (e.idos[q.cuenta] ? 15 : 0); // quien ya se fue una vez vuelve con recelo
      const nueva = cuentaNueva(q.cuenta, { caro: i === 1, confianza: 45 + extra - (i === 1 ? 12 : 0) });
      nueva.riesgo = f.max <= 2.5 ? 0 : 1;
      e.cuentas.push(nueva);
      di('bien', `${f.nombre} te confía ${euros(f.capital)}.`);
    } else if (q.tipo === 'llamada' && c) {
      const n = ficha(c.id).nombre;
      e.llamadas++;
      if (i === 0) {
        cierraTodo(e, c);
        c.gestor = 'tu';
        c.confianza = entre(c.confianza - 3, 0, 100);
        di('op', `Vendes lo que se puede de ${n}. Ahora su cuenta la llevas tú.`);
      } else if (i === 1) {
        for (let k = 0; k < 30; k++) pasaMinuto(ctx);
        di('op', `${n} agradece que se lo expliques con calma.`);
      } else {
        c.confianza = entre(c.confianza - 10, 0, 100);
        di('op', `${n} cuelga: −10 de confianza.`);
      }
    } else if (q.tipo === 'queja' && persona(e, q.persona)) {
      const p = persona(e, q.persona);
      const n = PERSONAS[p.id].nombre;
      const extra = importe(e, 25);
      if (i === 0) {
        p.libre = true;
        p.animo = entre(p.animo + 35, 0, 100);
        di('op', `${n} se va a casa a descansar.`);
      } else if (i === 1) {
        if (e.caja < extra) return 'No hay dinero en caja.';
        e.caja -= extra;
        p.animo = entre(p.animo + 22, 0, 100);
        di('op', `Le pagas un extra a ${n}.`);
      } else if (p.animo < 12) {
        despide(e, p.id);
        di('mal', `${n} no aguanta más y se va.`);
      } else {
        p.animo = entre(p.animo - 10, 0, 100);
        di('op', `${n} aguanta, de mala gana.`);
      }
    } else if (q.tipo === 'dilema') {
      if (!puedePagar(e, EVENTOS[q.evento].opciones[i])) return 'No hay dinero en caja.';
      const t = textoDilema(e, q);
      const txt = resuelve(e, EVENTOS[q.evento].opciones[i], azar, q);
      di('op', `${t.titulo}: ${t.opciones[i][0].toLowerCase()}. ${txt}`.trim(), { resultado: txt });
    }
    return '';
  }

  // Lo que estaba pendiente con alguien que ya no está (un cliente que se fue, una persona despedida)
  // deja de tener sentido, y la pantalla no sabría a quién enseñar
  function limpiaCola(e) {
    e.cola = e.cola.filter((q) => {
      if (q.tipo === 'llamada') return !!cuentaDe(e, q.cuenta);
      if (q.tipo === 'queja') return !!persona(e, q.persona);
      if (q.tipo !== 'dilema') return true;
      const v = EVENTOS[q.evento];
      return (
        !(v.quien && !persona(e, v.quien)) &&
        !(`${v.titulo} ${v.texto}`.includes('{peor}') && !cuentaDe(e, q.cuenta))
      );
    });
    return e;
  }

  // ---------- Acciones ----------
  const ACCIONES = {
    avanzar(ctx, { minutos = 1 }) {
      const { e } = ctx;
      for (let i = 0; i < minutos && !e.cola.length && e.momento === 'abierto' && minuto(e) < FIN_DIA; i++)
        pasaMinuto(ctx);
    },
    pasaTiempo({ e }, { segundos, ritmo: parte = 1 }) {
      e.segundos += segundos;
      e.experiencia += ritmo(e) * segundos * parte;
    },
    trabajar({ e }) {
      e[e.fase === 5 ? 'investigacion' : 'experiencia'] += porTrabajo(e);
    },
    responder: (ctx, { opcion }) => responde(ctx, opcion),
    asignar({ e }, { cuenta, gestor }) {
      e.decisiones++;
      return asigna(e, cuentaDe(e, cuenta), gestor);
    },
    riesgo({ e }, { cuenta, nivel }) {
      cuentaDe(e, cuenta).riesgo = entre(nivel, 0, 2);
      e.decisiones++;
    },
    operar({ e, di }, { cuenta, mercado, parte = 1, lado = 1 }) {
      const c = cuentaDe(e, cuenta);
      if (!c || c.gestor !== 'tu') return 'Esa cuenta no la llevas tú.';
      if (lado === -1 && !e.mejoras.cortos) return 'Todavía no sabes abrir posiciones cortas.';
      if (e.apagon > e.minuto) return 'Sin luz no se puede operar.';
      if (!abierto(e, mercado)) return 'Ese mercado está cerrado.';
      if (c.posiciones[mercado] && c.posiciones[mercado].lado !== lado)
        return 'Cierra antes la posición contraria.';
      const dinero = c.efectivo * entre(parte, 0, 1);
      if (!abre(e, c, mercado, dinero, lado)) return 'No queda efectivo en esa cuenta.';
      di(
        'op',
        `${lado === 1 ? 'Compras' : 'Apuestas a que baja'} ${MERCADOS[mercado].nombre}: ${euros(dinero)} de ${ficha(c.id).nombre}.`,
      );
    },
    cerrarPosicion({ e, di }, { cuenta, mercado }) {
      const c = cuentaDe(e, cuenta);
      if (!c || c.gestor !== 'tu') return 'Esa cuenta no la llevas tú.';
      if (e.apagon > e.minuto) return 'Sin luz no se puede operar.';
      const r = cierra(e, c, mercado);
      if (r === null) return 'No se puede cerrar ahora.';
      di(
        r > 0 ? 'bien' : 'op',
        `Cierras ${MERCADOS[mercado].nombre} de ${ficha(c.id).nombre}: ${r < 0 ? '−' : '+'}${euros(Math.abs(r))}.`,
        { ganado: r },
      );
    },
    bot({ e }, { indice, mercado, estrategia }) {
      const b = e.bots[indice];
      if (mercado && e.mercados[mercado]) b.mercado = mercado;
      const propia = /^propia[1-3]$/.test(estrategia) && e.taller[Number(estrategia.slice(6)) - 1];
      if (estrategia && (ESTRATEGIAS[estrategia] || propia)) b.estrategia = estrategia;
      e.decisiones++;
    },
    // Guarda un bot inventado por el jugador en uno de los tres huecos del taller
    taller({ e, di }, { indice, regla }) {
      if (!(indice >= 0 && indice < 3) || indice > e.taller.length)
        return 'Solo caben tres bots en el taller.';
      e.taller[indice] = Taller.limpia(regla);
      e.decisiones++;
      di('bien', `Bot «${e.taller[indice].nombre}» guardado en el taller.`);
    },
    mejorar({ e, di }, { id }) {
      const m = MEJORAS_XP[id];
      const precio = precioMejora(e, id);
      if (m.desde > e.fase || e.mejoras[id] >= m.m) return 'No se puede mejorar más.';
      if (e.experiencia < precio) return 'Te falta experiencia.';
      e.experiencia -= precio;
      e.mejoras[id]++;
      e.decisiones++;
      di('bien', `${m.nombre}: hecho.`);
    },
    // Sube de nivel a quien lleva cuentas. Cada nivel cuesta más: siempre hay en qué gastar
    formar({ e, di }, { id }) {
      const p = persona(e, id);
      if (!p || p.rol !== 'gestor' || e.fase === 5) return 'No se puede formar.';
      if (p.nivel >= NIVEL_MAXIMO) return 'Ya no puedes enseñarle más.';
      const precio = precioFormar(p);
      if (e.experiencia < precio) return 'Te falta experiencia.';
      e.experiencia -= precio;
      p.nivel++;
      e.decisiones++;
      di('bien', `${PERSONAS[id].nombre} sube al nivel ${p.nivel}.`);
    },
    preparar({ e, di }) {
      if (!PREPARAR[e.fase]) return 'Aquí no hace falta.';
      if (e.preparado === e.dia) return 'Hoy ya está preparado.';
      if (e.experiencia < PREPARAR[e.fase]) return 'Te falta experiencia.';
      e.experiencia -= PREPARAR[e.fase];
      e.preparado = e.dia;
      e.decisiones++;
      di('bien', 'Repasas el día con tu equipo: hoy acertarán más.');
    },
    comprar({ e, di }, { id }) {
      const m = COMPRAS[id];
      if (m.desde > e.fase || e.compras[id]) return 'Ya lo tienes.';
      if (e.caja < m.c) return 'No hay dinero en caja.';
      e.caja -= m.c;
      e.compras[id] = true;
      e.decisiones++;
      di('bien', `Estrenas: ${m.nombre.toLowerCase()}.`);
    },
    contratar({ e, di }, { id }) {
      const p = PERSONAS[id];
      if (persona(e, id) || p.desde > e.fase) return 'No se puede contratar.';
      if (e.equipo.length >= { 2: 2, 3: 5, 4: 7, 5: 7 }[e.fase]) return 'No caben más personas aquí.';
      e.equipo.push(personaNueva(id, sueldoDe(e, id)));
      e.decisiones++;
      di('bien', `${p.nombre} se une a la empresa.`);
    },
    despedir({ e, di }, { id }) {
      if (!persona(e, id)) return 'No trabaja aquí.';
      const finiquito = persona(e, id).sueldo * 3;
      if (e.caja < finiquito) return `La indemnización son ${euros(finiquito)} y no te llega.`;
      e.caja -= finiquito;
      despide(e, id);
      for (const p of e.equipo) p.animo = entre(p.animo - 6, 0, 100);
      e.decisiones++;
      di('mal', `${PERSONAS[id].nombre} deja la empresa. Indemnización de tres días.`);
    },
    ascender({ e, di }, { id, area }) {
      const p = persona(e, id);
      if (e.fase < 4 || !p || !AREAS[area]) return 'No se puede ascender.';
      if (p.area) return 'Ya dirige un área.';
      if (jefe(e, area)) return 'Esa jefatura ya está ocupada.';
      if (area === 'operaciones' && p.rol !== 'gestor') return 'Hace falta alguien que sepa llevar cuentas.';
      p.area = area;
      p.sueldo = Math.round(p.sueldo * 1.6);
      p.animo = entre(p.animo + 20, 0, 100);
      if (area !== 'operaciones') e.cuentas.filter((c) => c.gestor === id).forEach((c) => (c.gestor = 'tu'));
      if (area !== 'operaciones') p.rol = area === 'riesgos' ? 'riesgos' : 'clientes';
      e.decisiones++;
      di('bien', `${PERSONAS[id].nombre} asciende: ${cargo(id, area).toLowerCase()}.`);
    },
    politica({ e }, { clave, valor: v }) {
      if (clave === 'corte') e.politica.corte = entre(v, 40, 100);
      if (clave === 'verificar') e.politica.verificar = !!v;
      e.decisiones++;
    },
    presupuesto({ e }, { departamento, nivel }) {
      if (!e.departamentos) return 'Aún no tienes departamentos.';
      e.departamentos[departamento].presupuesto = entre(nivel, 0, 3);
      e.decisiones++;
    },
    ampliar({ e, di }, { departamento }) {
      if (!e.departamentos) return 'Aún no tienes departamentos.';
      const d = e.departamentos[departamento];
      const precio = costeAmpliar(e, departamento);
      if (d.nivel >= 5) return 'Ya está al máximo.';
      if (e.caja < precio) return 'No hay dinero en caja.';
      e.caja -= precio;
      d.nivel++;
      e.decisiones++;
      di('bien', `${DEPARTAMENTOS[departamento].nombre} sube al nivel ${d.nivel}.`);
    },
    investigar({ e, di }, { id }) {
      const t = TECNOLOGIAS[id];
      if (e.tecnologias.includes(id)) return 'Ya está investigado.';
      if (e.investigacion < t.c) return 'Falta investigación.';
      e.investigacion -= t.c;
      e.tecnologias.push(id);
      e.decisiones++;
      di('bien', `Tecnología lista: ${t.nombre.toLowerCase()}.`);
    },
    cerrarDia: (ctx) => cierraDia(ctx),
    pasarNoche: (ctx) => pasaNoche(ctx),
    subirFase: (ctx) => subeFase(ctx),
    seguir({ e }) {
      e.final = 'visto'; // ha ganado la fase, pero prefiere quedarse un rato más
    },
    introVista({ e }) {
      e.vistas[e.fase] = true;
    },
    // Herramientas de prueba. No se usan en una partida normal
    prueba(ctx, { que, cantidad = 0 }) {
      const { e, azar, di } = ctx;
      if (que === 'caja') e.caja += cantidad;
      else if (que === 'experiencia') e.experiencia += cantidad;
      else if (que === 'noticia') {
        if (e.noticia) e.noticia = null;
        publica(e, azar, di);
      } else if (que === 'crisis') empiezaCrisis(ctx);
      else if (que === 'dilema') lanzaEvento(e, azar, di);
      else if (que === 'auditoria') {
        if (e.fase < 3) return 'Las auditorías empiezan en la fase 3.';
        di('auditoria', '', { auditoria: audita(e) });
      } else if (que === 'subir') return subeFase(ctx, true);
      else return 'Prueba desconocida.';
    },
  };

  // ---------- Revisión de cada acción ----------
  // El motor puede acabar en un servidor que recibe acciones de cualquiera. Antes de tocar nada se comprueba
  // que la acción existe y que cada dato es del tipo y del rango esperado. Lo que no encaja se rechaza.
  const tiene = (o, k) => typeof k === 'string' && o != null && Object.hasOwn(o, k);
  const numero = (x, min = -Infinity, max = Infinity) =>
    typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
  const entero = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const opcional = (x, f) => x === undefined || f(x);
  const cuentaValida = (e, id) => typeof id === 'string' && e.cuentas.some((c) => c.id === id);
  const OPCIONES = { visita: 3, llamada: 3, queja: 3 };
  const REVISA = {
    avanzar: (e, a) => opcional(a.minutos, (x) => numero(x, 0, 1440)),
    pasaTiempo: (e, a) => numero(a.segundos, 0, 3600) && opcional(a.ritmo, (x) => numero(x, 0, 1)),
    trabajar: () => true,
    responder: (e, a) =>
      e.cola.length > 0 &&
      entero(a.opcion, 0, (OPCIONES[e.cola[0].tipo] ?? EVENTOS[e.cola[0].evento]?.opciones.length ?? 0) - 1),
    asignar: (e, a) => cuentaValida(e, a.cuenta) && typeof a.gestor === 'string',
    riesgo: (e, a) => cuentaValida(e, a.cuenta) && entero(a.nivel, 0, 2),
    operar: (e, a) =>
      cuentaValida(e, a.cuenta) &&
      tiene(e.mercados, a.mercado) &&
      opcional(a.parte, (x) => numero(x, 0, 1)) &&
      opcional(a.lado, (x) => x === 1 || x === -1),
    cerrarPosicion: (e, a) => cuentaValida(e, a.cuenta) && tiene(e.mercados, a.mercado),
    bot: (e, a) =>
      entero(a.indice, 0, e.bots.length - 1) &&
      opcional(a.mercado, (x) => typeof x === 'string') &&
      opcional(a.estrategia, (x) => typeof x === 'string'),
    taller: (e, a) => entero(a.indice, 0, 2) && opcional(a.regla, (x) => x !== null && typeof x === 'object'),
    mejorar: (e, a) => tiene(MEJORAS_XP, a.id),
    formar: (e, a) => tiene(PERSONAS, a.id),
    preparar: () => true,
    comprar: (e, a) => tiene(COMPRAS, a.id),
    investigar: (e, a) => tiene(TECNOLOGIAS, a.id),
    contratar: (e, a) => tiene(PERSONAS, a.id),
    despedir: (e, a) => tiene(PERSONAS, a.id),
    ascender: (e, a) => tiene(PERSONAS, a.id) && tiene(AREAS, a.area),
    politica: (e, a) =>
      (a.clave === 'corte' && numero(a.valor)) || (a.clave === 'verificar' && typeof a.valor === 'boolean'),
    presupuesto: (e, a) => tiene(e.departamentos, a.departamento) && entero(a.nivel, 0, 3),
    ampliar: (e, a) => tiene(e.departamentos, a.departamento),
    cerrarDia: () => true,
    pasarNoche: () => true,
    subirFase: () => true,
    seguir: () => true,
    introVista: () => true,
    prueba: (e, a) => typeof a.que === 'string' && opcional(a.cantidad, (x) => numero(x, -1e12, 1e12)),
  };

  // ---------- Revisión de una partida guardada ----------
  // Una partida puede llegar manipulada (desde las herramientas del navegador o, mañana, desde un cliente web).
  // Devuelve '' si se puede cargar, o el motivo por el que no.
  const PROHIBIDAS = ['__proto__', 'constructor', 'prototype'];
  function datosLimpios(x, ruta, profundidad = 0) {
    if (profundidad > 12) return `${ruta}: demasiado anidado`;
    if (typeof x === 'number') return Number.isFinite(x) ? '' : `${ruta}: número no válido`;
    if (x === null || ['string', 'boolean'].includes(typeof x)) return '';
    if (typeof x !== 'object') return `${ruta}: tipo no válido`;
    for (const k of Object.keys(x)) {
      if (PROHIBIDAS.includes(k)) return `${ruta}: clave prohibida`;
      const r = datosLimpios(x[k], `${ruta}.${k}`, profundidad + 1);
      if (r) return r;
    }
    return '';
  }
  // Compara con un modelo recién creado: `falla` devuelve la ruta del primer campo con otro tipo, y
  // `rellena` añade los que faltan. Un campo vacío (null) en el modelo se revisa aparte.
  // Números y sí/no valen lo mismo: las partidas antiguas guardaban 1 y 0
  const clase = (x) => (Array.isArray(x) ? 'lista' : typeof x === 'boolean' ? 'number' : typeof x);
  const esObjeto = (x) => !!x && clase(x) === 'object';
  function falla(modelo, dato, ruta) {
    for (const k of Object.keys(modelo)) {
      if (modelo[k] == null || dato[k] == null) continue;
      if (clase(modelo[k]) !== clase(dato[k])) return ruta + k;
      const dentro = esObjeto(modelo[k]) && falla(modelo[k], dato[k], `${ruta}${k}.`);
      if (dentro) return dentro;
    }
    return '';
  }
  function rellena(modelo, dato) {
    for (const k of Object.keys(modelo))
      if (dato[k] == null) dato[k] = structuredClone(modelo[k]);
      else if (esObjeto(modelo[k])) rellena(modelo[k], dato[k]);
  }
  // El modelo de una partida de la misma fase. Las listas de cuentas y personas se revisan una a una
  function modeloDe(e) {
    const m = nueva();
    m.mercados = FuenteSimulada.crea(() => 0.5, mercadosDeFase(e.fase));
    for (const id in m.mercados) Object.assign(m.mercados[id], { pronostico: 0, visto: 0 });
    m.comparacion.precios = {};
    if (e.fase === 5) {
      m.departamentos = Object.fromEntries(
        Object.keys(DEPARTAMENTOS).map((k) => [k, { nivel: 1, presupuesto: 1 }]),
      );
      m.crisisDia = e.dia + 5;
    }
    for (const k of ['visita', 'cuentas', 'equipo', 'bots', 'cajaManana']) delete m[k];
    return m;
  }
  const CAMPOS_POSICION = ['lado', 'unidades', 'entrada', 'pagado', 'desde'];
  const modeloCuenta = (c) => cuentaNueva(c.id);
  // Abre una partida ya validada: añade lo que le falte para que ninguna pantalla se quede a medias
  function recupera(guardada) {
    const e = structuredClone(guardada);
    rellena(modeloDe(e), e);
    e.visita ??= null;
    for (const c of e.cuentas) rellena(modeloCuenta(c), c);
    for (const p of e.equipo) rellena(personaNueva(p.id), p);
    for (const id in e.mercados) e.comparacion.precios[id] ??= e.mercados[id].precio;
    return limpiaCola(completa(e));
  }
  // Primer campo con un tipo que no toca, o ''
  function tipoCambiado(e) {
    const lista = (l, modelo, nombre) =>
      l.map((x, i) => falla(modelo(x), x, `${nombre} ${i + 1}, `)).find(Boolean);
    return (
      falla(modeloDe(e), e, '') ||
      lista(e.cuentas, modeloCuenta, 'cuenta') ||
      lista(e.equipo, (p) => personaNueva(p.id), 'persona') ||
      ''
    );
  }
  function valida(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return 'No es una partida.';
    const limpio = datosLimpios(e, 'partida');
    if (limpio) return limpio;
    const motivos = [
      [entero(e.fase, 2, 5), 'fase'],
      [['minuto', 'dia', 'caja', 'experiencia', 'reputacion'].every((k) => numero(e[k])), 'números básicos'],
      [Array.isArray(e.cuentas) && Array.isArray(e.equipo) && Array.isArray(e.bots), 'listas'],
      [
        !!e.mercados &&
          Object.keys(e.mercados).every((k) => tiene(MERCADOS, k) && numero(e.mercados[k]?.precio, 1e-9)),
        'mercados',
      ],
      [
        e.cuentas?.every?.(
          (c) =>
            (tiene(CLIENTES, c?.id) || tiene(FONDOS, c?.id)) &&
            ['efectivo', 'confianza', 'fija', 'exito', 'base'].every((k) => numero(c[k])) &&
            typeof c.gestor === 'string' &&
            Object.entries(c.posiciones || {}).every(
              ([m, p]) => tiene(e.mercados, m) && CAMPOS_POSICION.every((k) => numero(p?.[k])),
            ),
        ),
        'cuentas',
      ],
      [e.equipo?.every?.((p) => tiene(PERSONAS, p?.id) && numero(p.animo) && numero(p.sueldo)), 'equipo'],
      [e.bots?.every?.((b) => typeof b?.mercado === 'string' && typeof b.estrategia === 'string'), 'bots'],
      [
        (e.cola || []).every?.(
          (q) =>
            ['visita', 'llamada', 'queja', 'dilema'].includes(q?.tipo) &&
            (q.tipo !== 'dilema' || tiene(EVENTOS, q.evento)),
        ),
        'pendientes',
      ],
      [(e.memoria || []).every?.((x) => tiene(EVENTOS, x?.evento) && numero(x.dia)), 'memoria'],
      [
        !e.visita ||
          ((tiene(CLIENTES, e.visita.id) || tiene(FONDOS, e.visita.id)) && numero(e.visita.minuto)),
        'visita',
      ],
      [!e.noticia || (tiene(MERCADOS, e.noticia.mercado) && numero(e.noticia.fin)), 'noticia'],
      [!e.crisis || numero(e.crisis.quedan), 'crisis'],
      [!e.auditoria?.ultima || numero(e.auditoria.ultima.fallos), 'auditoría'],
      [(e.historico || []).every?.((x) => numero(x?.tuyo) && numero(x.mantener)), 'histórico'],
      [!e.estilo || tiene(ESTILOS, e.estilo), 'estilo'],
      [(e.diario || []).every?.((x) => typeof x === 'string'), 'diario'],
      [
        !e.departamentos ||
          (e.fase === 5 && Object.keys(e.departamentos).every((k) => tiene(DEPARTAMENTOS, k))),
        'departamentos',
      ],
    ];
    const fallo = motivos.find(([ok]) => !ok)?.[1] || tipoCambiado(e);
    return fallo ? `Partida dañada: ${fallo}.` : '';
  }

  // opciones.pruebas: false en un servidor real, para que nadie se regale dinero
  function aplica(estado, accion, opciones = {}) {
    const tipo = accion?.tipo;
    if (!tiene(ACCIONES, tipo) || !tiene(REVISA, tipo) || (tipo === 'prueba' && opciones.pruebas === false))
      return { estado, eventos: [], error: 'Acción desconocida.' };
    if (!REVISA[tipo](estado, accion)) return { estado, eventos: [], error: 'Datos no válidos.' };
    const ctx = contexto(estado);
    const error = ACCIONES[accion.tipo](ctx, accion) || '';
    if (error) return { estado, eventos: [], error };
    return { estado: limpiaCola(ctx.e), eventos: ctx.eventos, error: '' };
  }

  // ---------- Partidas antiguas ----------
  // El primer garaje guardaba los datos con otros nombres
  function desdeGarajeAntiguo(g, semilla = 1) {
    const ids = ['BTC', 'PIX', 'GAL', 'KIL'];
    const e = nueva({}, semilla);
    const gestor = (q) => (q === 'socio' ? g.socio?.k || 'tu' : q);
    g.m.forEach((m, i) =>
      Object.assign(e.mercados[ids[i]], {
        precio: m.px,
        cierre: m.ayer,
        historial: m.h,
        deriva: m.dr,
        ancla: m.ancla,
        quedan: m.quedan,
        pronostico: m.dice,
        visto: m.dr,
      }),
    );
    Object.assign(e, {
      minuto: g.t,
      dia: g.dia,
      caja: g.caja,
      deuda: g.deuda,
      impagos: g.impagos,
      experiencia: g.xp,
      nota: g.nota,
      ingresos: g.ingresos,
      perdidos: g.idos,
      llamadas: g.llamadas,
      decisiones: g.dec,
      segundos: g.secs,
      diario: g.log,
      vistas: { 2: true },
    });
    e.muebles = { silla: !!g.casa.silla, tele: !!g.casa.tele, cafe: !!g.casa.cafe };
    e.equipo = g.socio
      ? [{ ...personaNueva(g.socio.k, g.socio.sueldo), animo: g.socio.ani, libre: !!g.socio.libre }]
      : [];
    for (const k of ['curso', 'rutina', 'pizarra', 'tarifa']) e.mejoras[k] = g.mej[k];
    for (const k of ['calor', 'sofa', 'fibra', 'neon', 'bot2']) if (g.mej[k]) e.compras[k] = true;
    e.bots = [0, 1]
      .map((i) => ({ mercado: ids[g.bots[i].m], estrategia: g.bots[i].s ? 'rebote' : 'tendencia' }))
      .concat(e.bots[2]);
    e.cuentas = g.cl.map((c) => {
      const n = {
        ...cuentaNueva(c.k),
        efectivo: c.cash,
        base: c.base,
        techo: c.techo,
        confianza: c.conf,
        fija: c.fija,
        exito: c.exito,
        gestor: gestor(c.quien),
        riesgo: c.riesgo,
        operaciones: c.ops,
        normaRota: !!c.rota,
        avisada: !!c.aviso,
        ampliada: !!c.mas,
        dias: c.dias,
      };
      if (c.mas) n.aportado *= 1.5;
      c.u.forEach(
        (u, i) => u && (n.posiciones[ids[i]] = { lado: 1, unidades: u, entrada: c.c[i], pagado: c.c[i] }),
      );
      return n;
    });
    e.vistos = Object.keys(CLIENTES).slice(0, g.vistos);
    e.visita = g.visita ? { id: g.visita.k, minuto: g.visita.t } : null;
    e.proximaNoticia = g.t + 30;
    e.proximoEvento = g.t + 900;
    anotaPrecios(e);
    return e;
  }

  return {
    aplica,
    nueva,
    completa,
    limpiaCola,
    valida,
    abre: recupera,
    desdeGarajeAntiguo,
    cuentaNueva,
    personaNueva,
    APERTURA,
    CIERRE_BOLSA,
    FIN_DIA,
    CONTENTO,
    METAS,
    PRESTAMO,
    PREPARAR,
    NIVEL_MAXIMO,
    MAX_CUENTAS,
    consulta: {
      minuto,
      abierto,
      bolsaAbierta,
      cuentaDe,
      persona,
      conRol,
      jefe,
      valor,
      valorPosicion,
      hoy,
      gestionado,
      contentos,
      gastos,
      diasDeCaja,
      ritmo,
      porTrabajo,
      precioMejora,
      precioFormar,
      numBots,
      capacidad,
      cargaDepartamento,
      saturacion,
      costeAmpliar,
      costeDepartamento,
      limiteCuentas,
      cuentasDe,
      acierto,
      aciertoTorre,
      costeOperar,
      revision,
      objetivos,
      objetivoCumplido,
      textoDilema,
      importe,
      puedePagar,
      sueldos,
      sueldoDe,
    },
  };
})();
