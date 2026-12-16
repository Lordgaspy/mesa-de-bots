// MERCADO: de dónde salen los precios. El resto del juego solo conoce la interfaz FuenteMercado:
//   crea(azar, ids)                        -> estado inicial de esos mercados
//   avanza(mercados, minuto, azar, modo)   -> mueve los precios un minuto
// Para usar precios reales (Binance, Alpaca...) basta con otra fuente que cumpla lo mismo.

const MERCADOS = {
  BTC: {
    nombre: 'Bitcoin',
    detalle: 'Cripto, abierto 24 h',
    precio: 60000,
    vol: 0.0012,
    horario: 'siempre',
    grupo: 'cripto',
    desde: 2,
  },
  PIX: {
    nombre: 'Pixunte',
    detalle: 'Tecnología',
    precio: 84,
    vol: 0.0011,
    horario: 'bolsa',
    grupo: 'acciones',
    desde: 2,
  },
  GAL: {
    nombre: 'Galeón',
    detalle: 'Supermercados',
    precio: 31,
    vol: 0.0007,
    horario: 'bolsa',
    grupo: 'acciones',
    desde: 2,
  },
  KIL: {
    nombre: 'Kilovento',
    detalle: 'Energía',
    precio: 12.5,
    vol: 0.0014,
    horario: 'bolsa',
    grupo: 'acciones',
    desde: 2,
  },
  IDX: {
    nombre: 'Índice general',
    detalle: 'Muchas empresas a la vez. Se mueve poco',
    precio: 9800,
    vol: 0.0005,
    horario: 'bolsa',
    grupo: 'indice',
    desde: 3,
  },
  ORO: {
    nombre: 'Oro',
    detalle: 'Refugio: suele subir cuando la bolsa cae',
    precio: 2100,
    vol: 0.0006,
    horario: 'largo',
    grupo: 'refugio',
    desde: 3,
  },
  PET: {
    nombre: 'Petróleo',
    detalle: 'Muy movido. Da saltos con las noticias',
    precio: 74,
    vol: 0.0017,
    horario: 'largo',
    grupo: 'petroleo',
    desde: 3,
  },
  FUT: {
    nombre: 'Futuros del índice',
    detalle: 'El índice multiplicado por tres, 24 h',
    precio: 9800,
    vol: 0.0015,
    horario: 'siempre',
    grupo: 'futuros',
    desde: 5,
  },
};
const IDS_MERCADO = Object.keys(MERCADOS);
const mercadosDeFase = (fase) => IDS_MERCADO.filter((id) => MERCADOS[id].desde <= fase);

const MEMORIA = 240; // minutos de historial que se guardan

/** Número al azar con campana de Gauss. @param {() => number} azar */
const campana = (azar) => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(6.283185 * azar());

// La sucursal de la fase 4 abre la sesión de noche en índice, oro y petróleo
function mercadoAbierto(id, minutoDelDia, sucursal = false) {
  const { horario } = MERCADOS[id];
  if (horario === 'siempre' || (sucursal && ['IDX', 'ORO', 'PET'].includes(id))) return true;
  return horario === 'bolsa'
    ? minutoDelDia >= 540 && minutoDelDia < 1050
    : minutoDelDia >= 510 && minutoDelDia < 1200;
}

const FuenteSimulada = {
  crea(azar, ids, previos = {}) {
    const mercados = {};
    for (const id of ids) {
      mercados[id] = previos[id] || {
        precio: MERCADOS[id].precio,
        cierre: MERCADOS[id].precio,
        historial: [],
        deriva: 0,
        ancla: MERCADOS[id].precio,
        quedan: 0,
      };
      if (previos[id]) continue;
      this.nuevaTendencia(mercados, id, azar, {});
      for (let i = 0; i < MEMORIA; i++) this.mueve(mercados, id, azar, {});
      mercados[id].cierre = mercados[id].precio;
    }
    return mercados;
  },

  // Cada pocas horas el precio cambia de ánimo: sube, baja o se queda de lado
  nuevaTendencia(mercados, id, azar, { crisis = 0 }) {
    const m = mercados[id];
    const { vol, grupo } = MERCADOS[id];
    let sentido = [-1, 0, 0, 1][Math.floor(azar() * 4)];
    if (grupo === 'refugio') {
      // El oro mira a la bolsa y suele hacer lo contrario
      const bolsa = IDS_MERCADO.filter((x) => MERCADOS[x].grupo === 'acciones').reduce(
        (s, x) => s + (mercados[x]?.deriva || 0),
        0,
      );
      if (bolsa && azar() < 0.6) sentido = -Math.sign(bolsa);
      if (crisis) sentido = 1;
    } else if (crisis && azar() < 0.7) sentido = -1;
    m.deriva = vol * 0.15 * sentido * (crisis ? 1.6 : 1);
    m.ancla = m.precio;
    m.quedan = 240 + Math.floor(azar() * 300);
  },

  mueve(mercados, id, azar, modo) {
    const m = mercados[id];
    const def = MERCADOS[id];
    if (--m.quedan < 0) this.nuevaTendencia(mercados, id, azar, modo);
    const ruido = def.vol * campana(azar);
    const paso = m.deriva ? m.deriva + ruido : 0.035 * (m.ancla / m.precio - 1) + 2 * ruido;
    m.precio *= 1 + paso + 0.0003 * Math.log(def.precio / m.precio); // freno para que no se vaya a infinito
    m.historial.push(m.precio);
    if (m.historial.length > MEMORIA) m.historial.shift();
  },

  avanza(mercados, minuto, azar, modo = {}) {
    const ahora = minuto % 1440;
    const antes = (minuto - 1) % 1440;
    for (const id in mercados) {
      if (!mercadoAbierto(id, ahora, modo.sucursal)) continue;
      const m = mercados[id];
      const abre = !mercadoAbierto(id, antes, modo.sucursal);
      if (abre || (ahora === 0 && MERCADOS[id].horario === 'siempre')) m.cierre = m.precio;
      if (abre) m.precio *= 1 + MERCADOS[id].vol * (id === 'PET' ? 14 : 9) * campana(azar); // salto de apertura
      this.mueve(mercados, id, azar, modo);
    }
  },
};
