// ESCENA DE LA TORRE: corte de seis niveles. Solo la planta elegida se anima y muestra todo su detalle;
// las demás son cajas sencillas, para que un móvil mueva el edificio sin esfuerzo.
const torre = (s) => {
  const {
    T,
    sc,
    calm,
    tex,
    box,
    rb,
    cyl,
    ball,
    add,
    grp,
    pane,
    lit,
    luz,
    pantallas,
    mesa,
    planta,
    armario,
    robot,
    sprite,
  } = s;
  const ALTO = 2.15;
  const ANCHO = 9;
  const FONDO = 4.2;
  const ORDEN = ['servidores', 'trading', 'investigacion', 'riesgo', 'comercial', 'atico'];
  const COLOR = {
    servidores: ['#26384f', '#1d2b3f'],
    trading: ['#7d4a43', '#8d6040'],
    investigacion: ['#3f3a66', '#57507f'],
    riesgo: ['#2f5a58', '#6b4a38'],
    comercial: ['#8a5a4a', '#a57551'],
    atico: ['#5a3a4c', '#7a4a3c'],
  };

  // Plaza y edificios vecinos
  box(17, 0.3, 13, '#2c2732', 0, -0.3, -1);
  box(17, 0.02, 2.4, '#211d27', 0, 0, 3.9).castShadow = false;
  for (let x = -7; x <= 7; x += 2) box(1, 0.01, 0.12, '#c9a13f', x, 0.03, 3.9).castShadow = false;
  const fachada = (semilla) =>
    tex(
      64,
      128,
      (g) => {
        g.fillStyle = '#1a1d33';
        g.fillRect(0, 0, 64, 128);
        for (let y = 4; y < 124; y += 8) {
          for (let x = 4; x < 60; x += 8) {
            const n = (x * 7 + y * 13 + semilla * 31) % 7;
            g.fillStyle = n < 2 ? '#ffce73' : n === 2 ? '#8fd0ff' : '#262b4a';
            g.fillRect(x, y, 4, 5);
          }
        }
      },
      true,
    );
  [
    [-7.2, -3.4, 2.6, 8, 2.6],
    [-7.4, 0.2, 2.2, 4.6, 2.2],
    [7.2, -4, 2.6, 10, 2.6],
    [7.3, -0.6, 2.2, 5.6, 2.2],
    [-3.6, -6, 3, 11.4, 2.4],
    [3.4, -6.2, 3.2, 8.6, 2.4],
  ].forEach(([x, z, w, h, d], i) => {
    const t = fachada(i);
    const m = new T.MeshBasicMaterial({ map: t, color: new T.Color(0.62, 0.62, 0.72) });
    box(w, h, d, m, x, 0, z).castShadow = false;
  });

  // Estructura: losas, muros del fondo y del lateral, tiras de luz
  const plantas = {};
  ORDEN.forEach((id, i) => {
    const y = i * ALTO;
    const atico = id === 'atico';
    const g = grp(0, y, 0);
    const [muro, suelo] = COLOR[id];
    box(ANCHO + 0.3, 0.16, FONDO + 0.3, '#4c4a55', 0, -0.16, 0, g);
    box(ANCHO, 0.02, FONDO, suelo, 0, 0, 0, g);
    box(ANCHO, ALTO - 0.16, 0.12, muro, 0, 0, -FONDO / 2, g);
    box(0.12, ALTO - 0.16, FONDO, muro, -ANCHO / 2, 0, 0, g);
    if (!atico) {
      box(0.16, ALTO - 0.16, 0.16, '#39363f', ANCHO / 2, 0, FONDO / 2, g);
      for (const x of [-2.6, 0.2, 3])
        box(
          1.5,
          0.05,
          0.14,
          lit(id === 'servidores' ? '#8fd6ff' : '#ffdf9e', 2.6),
          x,
          ALTO - 0.24,
          0.2,
          g,
        ).castShadow = false;
    }
    // `nivel`: piezas que aparecen al ampliar. `detalle`: solo se ven en la planta elegida
    plantas[id] = { g, y, nivel: [], detalle: grp(0, 0, 0, g), gente: [] };
  });
  // Ascensor de cristal que recorre la torre por la derecha
  const guia = box(
    0.9,
    ALTO * 6,
    0.9,
    new T.MeshLambertMaterial({ color: '#a9d8ea', transparent: true, opacity: 0.16, depthWrite: false }),
    ANCHO / 2 + 0.6,
    0,
    -0.9,
  );
  guia.castShadow = false;
  for (const x of [0.18, 1.02]) box(0.06, ALTO * 6, 0.06, '#39363f', ANCHO / 2 + x, 0, -0.48);
  // Tráfico: coches con faros que cruzan la calle sin parar
  const coches = [0, 1, 2, 3, 4].map((i) => {
    const g = grp(-8 + i * 3.7, 0, i % 2 ? 4.35 : 3.45);
    const color = ['#c8474a', '#5b8fd0', '#f0c46a', '#e8e3ea', '#3f8f5d'][i];
    rb(0.95, 0.28, 0.46, 0.08, color, 0, 0.06, 0, g);
    rb(0.5, 0.22, 0.42, 0.08, color, -0.05, 0.3, 0, g);
    box(0.4, 0.14, 0.43, '#9fc6dc', -0.05, 0.33, 0, g).castShadow = false;
    const lado = i % 2 ? -1 : 1;
    for (const z of [-0.14, 0.14]) {
      ball(0.045, lit('#fff1c4', 4), lado * 0.48, 0.2, z, g).castShadow = false;
      ball(0.04, lit('#ff4a3a', 3), -lado * 0.48, 0.2, z, g).castShadow = false;
    }
    return { g, lado, v: 1.2 + (i % 3) * 0.35 };
  });
  const cabina = grp(ANCHO / 2 + 0.6, 0, -0.9);
  rb(0.74, 1.4, 0.74, 0.05, '#c9a13f', 0, 0, 0, cabina);
  box(0.5, 0.9, 0.02, lit('#ffe6bd', 2.4), 0, 0.3, 0.38, cabina).castShadow = false;

  // 1. Servidores
  {
    const p = plantas.servidores;
    for (let i = 0; i < 6; i++)
      p.nivel.push(armario(-3.7 + i * 1.25, -1.35, 1.75, p.g, i % 2 ? '#7fd0ff' : '#62e6cf'));
    for (const z of [0.2, 0.5]) box(7.6, 0.05, 0.08, '#c9a13f', 0, 0.02, z, p.detalle).castShadow = false;
    rb(0.9, 0.7, 0.7, 0.05, '#e8f1f7', 3.6, 0, 1, p.detalle);
    box(0.6, 0.06, 0.02, lit('#7fd0ff', 3), 3.6, 0.45, 1.36, p.detalle).castShadow = false;
    p.gente = [
      [1.6, 0.5],
      [-1.4, 0.5],
    ];
  }
  // 2. Mesa de trading
  {
    const p = plantas.trading;
    for (let i = 0; i < 6; i++) {
      const m = mesa(0, 0, 0.5, {
        pantallas: [i % 2 ? pantallas.grafico : pantallas.rejilla],
        color: '#f0c46a',
      });
      p.g.add(m);
      m.position.set(-3.5 + i * 1.4, 0, -0.9);
      p.nivel.push(m);
    }
    rb(6.6, 0.42, 0.08, 0.02, '#171317', 0, 1.42, -1.98, p.g);
    pane(6.4, 0.34, pantallas.ticker, 0, 1.63, -1.92, 0, p.g, 1.6);
    p.gente = [
      [-3.5, -0.15],
      [-2.1, -0.15],
      [-0.7, -0.15],
      [0.7, -0.15],
    ];
  }
  // 3. Investigación e IA
  const nucleo = grp(1.6, 0, -0.2, plantas.investigacion.g);
  cyl(0.6, 0.75, 0.35, '#1d1a2c', 0, 0, 0, nucleo);
  const esfera = ball(0.42, lit('#b48cff', 2), 0, 1.02, 0, nucleo);
  esfera.castShadow = false;
  const anillos = [0.6, 0.72].map((r, i) => {
    const a = add(
      new T.TorusGeometry(r, 0.025, 8, 36),
      lit(i ? '#62e6cf' : '#ff8fb0', 2.6),
      0,
      1.02,
      0,
      nucleo,
    );
    a.castShadow = false;
    a.rotation.x = 1.2 - i * 0.6;
    return a;
  });
  const robots = [];
  {
    const p = plantas.investigacion;
    for (let i = 0; i < 6; i++) {
      const b = robot(
        -3.8 + i * 0.75 + (i > 2 ? 4.4 : 0),
        0.02,
        i > 2 ? 0.9 : -1.3,
        ['#8fb6c9', '#d99a5f', '#9a7fc4'][i % 3],
        ['#b3d3e0', '#f0c08a', '#c7b2e6'][i % 3],
        p.g,
        1.4,
      );
      b.m.color.set('#6fe0b0').multiplyScalar(2.4);
      robots.push(b);
      p.nivel.push(b.g);
    }
    rb(2, 1.1, 0.06, 0.02, '#f4ead9', -1.2, 0.6, -1.98, p.g);
    for (let i = 0; i < 4; i++)
      box(
        0.5 + ((i * 3) % 4) * 0.25,
        0.05,
        0.02,
        ['#5b8fd0', '#c8474a', '#2c9f8f'][i % 3],
        -1.4 + (i % 2) * 0.3,
        0.8 + i * 0.2,
        -1.94,
        p.detalle,
      ).castShadow = false;
    p.gente = [
      [-1.7, 0.4],
      [3.3, 0.6],
    ];
  }
  // 4. Riesgo y legal
  {
    const p = plantas.riesgo;
    for (let i = 0; i < 6; i++) {
      const g = grp(-3.8 + i * 1.15, 0, -1.75, p.g);
      rb(1.05, 1.65, 0.45, 0.02, '#6b3f2a', 0, 0, 0, g);
      for (let k = 0; k < 9; k++)
        box(
          0.22,
          0.36,
          0.06,
          ['#c8474a', '#f0c46a', '#2c7f7e', '#f4ead9'][(k + i) % 4],
          -0.3 + (k % 3) * 0.3,
          0.15 + Math.floor(k / 3) * 0.5,
          0.22,
          g,
        ).castShadow = false;
      p.nivel.push(g);
    }
    const caja = grp(3.5, 0, -1.2, p.g);
    rb(1.1, 1.2, 0.9, 0.06, '#5f6472', 0, 0, 0, caja);
    cyl(0.28, 0.28, 0.08, '#c9a13f', 0, 0.56, 0.48, caja).rotation.x = Math.PI / 2;
    rb(1.9, 0.08, 0.8, 0.03, '#6b3f2a', -0.6, 0.62, 0.1, p.g);
    for (const x of [-1.4, 0.2]) box(0.08, 0.62, 0.7, '#39363f', x, 0, 0.1, p.g);
    for (let i = 0; i < 3; i++)
      box(0.3, 0.1 + i * 0.05, 0.4, '#f4ead9', -1.1 + i * 0.5, 0.7, 0.05, p.detalle).castShadow = false;
    p.gente = [
      [-0.6, 0.85],
      [1.6, 0.5],
    ];
  }
  // 5. Clientes y comercial
  {
    const p = plantas.comercial;
    for (let i = 0; i < 6; i++) {
      const g = grp(-3.6 + i * 1.4, 0, -1, p.g);
      rb(1, 0.3, 0.55, 0.08, i % 2 ? '#4f8f8a' : '#b9545a', 0, 0.05, 0, g);
      rb(1, 0.6, 0.18, 0.07, i % 2 ? '#3f7a76' : '#a8474e', 0, 0.1, -0.26, g);
      p.nivel.push(g);
    }
    rb(1.9, 0.75, 0.6, 0.05, '#d9cfc6', 3, 0, 0.9, p.g);
    planta(-4, 1.2, 0.6, p.g);
    for (const x of [-2.2, 0.4]) {
      cyl(0.36, 0.36, 0.05, '#6b3f2a', x, 0.42, 0.1, p.detalle);
      cyl(0.04, 0.12, 0.42, '#39363f', x, 0, 0.1, p.detalle);
    }
    p.gente = [
      [-1.2, 0.6],
      [1.6, 0.6],
    ];
  }
  // Ático: tu despacho, terraza y rótulo de neón
  {
    const p = plantas.atico;
    const m = mesa(0, 0, 0.62, { tablero: '#6b3f2a', pantallas: [pantallas.grafico, pantallas.rejilla] });
    p.g.add(m);
    m.position.set(0.2, 0, -0.7);
    rb(1.5, 1.2, 0.08, 0.02, '#c79a6c', -2.9, 0.45, -1.98, p.g);
    pane(1.4, 1.08, pantallas.pizarra, -2.9, 1.05, -1.92, 0, p.g, 0.95);
    rb(1.8, 0.4, 0.7, 0.12, '#b9545a', -3, 0, 0.6, p.g);
    planta(2.6, -1.4, 0.7, p.g);
    planta(4, 1.5, 0.7, p.g);
    vidrioBajo(p.g);
  }
  function vidrioBajo(g) {
    const m = new T.MeshLambertMaterial({
      color: '#a9d8ea',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    box(ANCHO, 0.45, 0.04, m, 0, 0, FONDO / 2, g).castShadow = false;
    box(0.04, 0.45, FONDO, m, ANCHO / 2, 0, 0, g).castShadow = false;
  }
  const letrero = tex(440, 96, () => {});
  const escribe = () => {
    const g = letrero.g;
    g.fillStyle = '#1d1216';
    g.fillRect(0, 0, 440, 96);
    g.fillStyle = '#ff8fb0';
    g.font = '600 58px "Pixelify Sans",Nunito,sans-serif';
    g.textAlign = 'center';
    g.fillText('MESA DE BOTS', 220, 67);
    letrero.needsUpdate = true;
  };
  escribe();
  document.fonts?.load('600 58px "Pixelify Sans"').then(escribe, () => {});
  const alto = ALTO * 6;
  rb(4.4, 0.95, 0.12, 0.03, '#1d1216', 1.5, alto - 0.05, -2.1);
  pane(4.2, 0.85, letrero, 1.5, alto + 0.42, -2.02, 0, sc, 2);

  // Personas: cuatro figuras que se mudan a la planta elegida, y una quieta en cada una de las demás
  const U = 0.026;
  const LOOKS = {
    servidores: ['dani', 'leo'],
    trading: ['sara', 'nora', 'bruno', 'clara'],
    investigacion: ['leo', 'irene'],
    riesgo: ['omar', 'estudio'],
    comercial: ['rosa', 'lola'],
  };
  for (const id in LOOKS) {
    plantas[id].figuras = plantas[id].gente.map(([x, z], i) => {
      const f = sprite(32, 46, U, x, plantas[id].y, z);
      const look = LOOKS[id][i];
      f.show(look + 0, () => Dibujos.espaldas(0, 2, Dibujos.W[look]));
      return { f, look };
    });
  }

  luz('#ffd9a0', 2.2, 9, 1, 1.4, 4);
  luz('#ffd9a0', 2.4, 9, -1, 5.6, 4);
  luz('#ffd9a0', 2.4, 9, 1, 9.6, 4);
  const foco = luz('#ffe6bd', 5, 6, 0, 1.4, 2);
  luz('#ff6a98', 2.4, 6, 1.5, alto + 0.6, 0);

  // Alguien sube y baja en el ascensor, y en la planta elegida una persona se levanta a dar una vuelta
  const viajero = sprite(22, 41, U, ANCHO / 2 + 0.6, 0, -0.75);
  const paseante = sprite(22, 41, U, -3, 0, 1.3);
  paseante.m.visible = false;
  const VIAJEROS = ['dani', 'rosa', 'omar', 'irene', 'bruno'];
  let destino = 1;
  let esperaAscensor = 2;
  let quienViaja = 'dani';
  let paseo = 0;

  let elegida = 'trading';
  const centro = (id) => ({ x: 0, y: plantas[id].y + 0.9, z: 0, zoom: 0.5 });
  return {
    tamano: U,
    heroe: [0.25, 5 * ALTO, 0.1],
    puestos: [],
    visita: [2.6, 4 * ALTO, 0.4],
    sinPolvo: true,
    alturaAlarma: 7,
    gato: [-3, 5 * ALTO + 0.4, 0.75],
    cerca: { x: 0, y: 5 * ALTO + 0.8, z: 0, zoom: 0.5 },
    cajas: [],
    camara: { ancho: 10.4, anchoMovil: 12.4, alto: 9.4, altura: 6.2, giro: 0.5, y: 6.6, yMovil: 9.6, z: 0 },
    dia: 0.95,
    noche: 0.72,
    focos: Object.fromEntries(ORDEN.map((id) => [id, centro(id)])),
    zonas: {
      ...Object.fromEntries(
        ORDEN.map((id) => [id, [id === 'atico' ? -1.4 : -3, plantas[id].y + 1.3, FONDO / 2]]),
      ),
      tu: [0.25, 5 * ALTO + 1.5, 0.1],
    },
    tocables: Object.fromEntries(
      ORDEN.flatMap((id) =>
        [-3.2, -1.1, 1.1, 3.2].map((x, i) => [`${id}~${i}`, [[x, plantas[id].y + 0.8, 0.8], 40]]),
      ),
    ),
    alCambiar(e, sitio) {
      if (plantas[sitio] && sitio !== elegida) destino = -1; // el ascensor va a la planta que miras
      elegida = plantas[sitio] ? sitio : 'trading';
      for (const id of ORDEN) {
        const p = plantas[id];
        const n = e.departamentos[id]?.nivel ?? 5;
        p.nivel.forEach((o, i) => (o.visible = i <= n));
        p.detalle.visible = id === elegida;
      }
      foco.position.y = plantas[elegida].y + 1.3;
    },
    cada(t, dt) {
      if (calm) return;
      for (const c of coches) {
        c.g.position.x += c.lado * c.v * dt;
        if (c.g.position.x > 9) c.g.position.x = -9;
        if (c.g.position.x < -9) c.g.position.x = 9;
      }
      // El ascensor va de planta en planta; al llegar espera un poco y cambia de pasajero
      const meta = ORDEN.indexOf(destino === -1 ? elegida : ORDEN[destino]) * ALTO;
      const antes = cabina.position.y;
      cabina.position.y += Math.sign(meta - antes) * Math.min(Math.abs(meta - antes), dt * 1.4);
      if (Math.abs(meta - cabina.position.y) < 0.01 && (esperaAscensor -= dt) <= 0) {
        destino = Math.floor(Math.random() * 5);
        esperaAscensor = 2 + Math.random() * 3;
        quienViaja = VIAJEROS[Math.floor(Math.random() * VIAJEROS.length)];
      }
      viajero.m.position.y = cabina.position.y + (41 * U) / 0.84 / 2 + 0.05;
      viajero.show(`${quienViaja}0`, () => Dibujos.pie(Dibujos.W[quienViaja], 0));
      const p = plantas[elegida];
      // Paseo de ida y vuelta por la parte delantera de la planta
      paseo += dt;
      const ciclo = paseo % 16;
      paseante.m.visible = elegida !== 'atico' && ciclo < 9;
      if (paseante.m.visible) {
        const ida = ciclo < 4.5;
        const k = ida ? ciclo / 4.5 : (9 - ciclo) / 4.5;
        paseante.m.position.set(-3.6 + k * 6.4, p.y + (41 * U) / 0.84 / 2, 1.45);
        paseante.m.scale.x = ida ? 1 : -1;
        const f = Math.floor(t * 6) % 2;
        const look = (LOOKS[elegida] || ['sara'])[0];
        paseante.show(`${look}p${f}`, () => Dibujos.pie(Dibujos.W[look], f));
      }
      (p.figuras || []).forEach(({ f, look }, i) => {
        const k = Math.floor(t * 4.3 + i * 1.7) % 3;
        f.show(look + k, () => Dibujos.espaldas(k, 2, Dibujos.W[look]));
      });
      if (elegida !== 'investigacion') return;
      esfera.scale.setScalar(1 + Math.sin(t * 2) * 0.06);
      anillos.forEach((a, i) => (a.rotation.z = t * (i ? -0.8 : 1.1)));
      robots.forEach((b, i) => (b.h.rotation.y = Math.sin(t * 1.3 + i * 2) * 0.5));
    },
  };
};
