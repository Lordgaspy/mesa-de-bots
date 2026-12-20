// TALLER DE BOTS: reglas que inventa el jugador y su prueba con precios simulados.
// Una regla es solo datos (se guarda en la partida); aquí se interpreta. No toca dinero de nadie.
const Taller = (() => {
  const VENTANAS = [30, 60, 120, 240];
  const CONDICIONES = {
    baja: 'ha bajado más de',
    sube: 'ha subido más de',
    encima: 'está por encima de su media en',
    debajo: 'está por debajo de su media en',
  };
  const limita = (x, a, b, d) => (Number.isFinite(Number(x)) ? Math.max(a, Math.min(b, Number(x))) : d);

  // Deja la regla siempre dentro de valores válidos, venga de donde venga
  function limpia(r) {
    if (!r || typeof r !== 'object') r = {};
    return {
      nombre:
        String(r.nombre || '')
          .replace(/[<>&"]/g, '')
          .trim()
          .slice(0, 18) || 'Mi bot',
      cuando: CONDICIONES[r.cuando] ? r.cuando : 'baja',
      cuanto: limita(r.cuanto, 0.1, 10, 1),
      ventana: VENTANAS.includes(Number(r.ventana)) ? Number(r.ventana) : 60,
      gana: limita(r.gana, 0.2, 20, 2),
      pierde: limita(r.pierde, 0.2, 20, 1.5),
      horas: limita(r.horas, 1, 12, 4),
    };
  }

  // 1 comprar, 0 salir, null no hacer nada. `dentro`: { entrada, minutos } si ya ha comprado
  function opina(r, historial, dentro) {
    const precio = historial[historial.length - 1];
    if (dentro) {
      const cambio = (precio / dentro.entrada - 1) * 100;
      return cambio >= r.gana || cambio <= -r.pierde || dentro.minutos >= r.horas * 60 ? 0 : null;
    }
    if (historial.length < r.ventana) return null;
    let cambio;
    if (r.cuando === 'baja' || r.cuando === 'sube')
      cambio = (precio / historial[historial.length - r.ventana] - 1) * 100;
    else {
      let suma = 0;
      for (let i = historial.length - r.ventana; i < historial.length; i++) suma += historial[i];
      cambio = (precio / (suma / r.ventana) - 1) * 100;
    }
    const signo = r.cuando === 'baja' || r.cuando === 'debajo' ? -1 : 1;
    return cambio * signo >= r.cuanto ? 1 : null;
  }

  function azarCon(semilla) {
    let s = semilla | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Treinta días de mercado, minuto a minuto. La misma semilla da siempre los mismos precios
  const DIAS = 30;
  function precios(mercado, semilla) {
    const azar = azarCon(semilla);
    const m = FuenteSimulada.crea(azar, [mercado]);
    const serie = [...m[mercado].historial];
    const arranque = serie.length;
    for (let i = 0; i < DIAS * 1440; i++) {
      if (!mercadoAbierto(mercado, i % 1440)) {
        FuenteSimulada.avanza(m, i, azar);
        continue;
      }
      FuenteSimulada.avanza(m, i, azar);
      serie.push(m[mercado].precio);
    }
    return { serie, arranque };
  }

  function recorre(r, serie, desde, hasta, coste) {
    let efectivo = 100;
    let unidades = 0;
    let entrada = 0;
    let minuto = 0;
    let techo = 100;
    let caida = 0;
    let operaciones = 0;
    let buenas = 0;
    const curva = [];
    const cada = Math.max(1, Math.floor((hasta - desde) / 60));
    for (let i = desde; i < hasta; i++) {
      const p = serie[i];
      // Igual que en el juego, el bot mira el mercado cada pocos minutos
      if ((i - desde) % 5 === 0) {
        const ventana = unidades ? [p] : serie.slice(Math.max(0, i - r.ventana + 1), i + 1);
        const que = opina(r, ventana, unidades ? { entrada, minutos: i - minuto } : null);
        if (que === 1 && !unidades) {
          unidades = (efectivo * (1 - coste)) / p;
          [entrada, minuto, efectivo] = [p, i, 0];
        } else if (que === 0 && unidades) {
          efectivo = unidades * p * (1 - coste);
          unidades = 0;
          operaciones++;
          if (p * (1 - coste) * (1 - coste) > entrada) buenas++;
        }
      }
      const valor = efectivo + unidades * p;
      techo = Math.max(techo, valor);
      caida = Math.max(caida, 1 - valor / techo);
      if ((i - desde) % cada === 0) curva.push([valor, (serie[i] / serie[desde]) * 100]);
    }
    const final = efectivo + unidades * serie[hasta - 1];
    return {
      gana: final / 100 - 1,
      mantener: serie[hasta - 1] / serie[desde] - 1,
      caida,
      operaciones: operaciones + (unidades ? 1 : 0),
      buenas,
      curva,
    };
  }

  // Prueba en dos tramos: 20 días para ajustar la regla y 10 que no se miran hasta el final.
  // Si solo funciona en los primeros, la regla se ha aprendido el examen de memoria
  function prueba(regla, mercado, semilla = 1, coste = 0.0023) {
    const r = limpia(regla);
    const { serie, arranque } = precios(mercado, semilla);
    const corte = arranque + Math.floor(((serie.length - arranque) * 2) / 3);
    return {
      conocido: recorre(r, serie, arranque, corte, coste),
      nuevo: recorre(r, serie, corte, serie.length, coste),
    };
  }

  return { VENTANAS, CONDICIONES, limpia, opina, prueba };
})();
