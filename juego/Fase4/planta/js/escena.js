// ESCENA DE LA PLANTA CORPORATIVA: planta abierta, sala fría de servidores, despachos y gran sala de juntas.
const plantaCorporativa = (s) => {
  const {
    T,
    sc,
    calm,
    tex,
    box,
    rb,
    cyl,
    ball,
    grp,
    pane,
    lit,
    luz,
    pantallas,
    mesa,
    planta,
    armario,
    vidrio,
    robot,
    ciudad,
  } = s;

  // Suelo de moqueta con un pasillo claro
  const moqueta = tex(1024, 840, (g) => {
    g.fillStyle = '#4b4f63';
    g.fillRect(0, 0, 1024, 840);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.06)';
      g.fillRect((i * 373) % 1024, (i * 197) % 840, 5, 3);
    }
    g.strokeStyle = 'rgba(20,20,34,.35)';
    g.lineWidth = 2;
    for (let x = 0; x < 1024; x += 64) g.strokeRect(x, 0, 64, 840);
    for (let y = 0; y < 840; y += 64) g.strokeRect(0, y, 1024, 64);
    g.fillStyle = '#b9a893';
    g.fillRect(0, 470, 1024, 96);
    g.fillRect(360, 470, 90, 370);
  });
  box(15, 0.2, 12, new T.MeshPhongMaterial({ map: moqueta, specular: '#2e3242', shininess: 26 }), 0, -0.2, 0);
  box(15.4, 0.5, 12.4, '#231c22', 0, -0.7, 0);

  // Muros de cristal a los dos lados: el distrito financiero
  const vistas = ciudad(420, 120, 56);
  const lateral = ciudad(340, 120, 46);
  pane(15, 4.6, vistas, 0, 2.3, -6.05, 0, sc, 1.2);
  pane(12, 4.6, lateral, -7.55, 2.3, 0, Math.PI / 2, sc, 1.2);
  for (let i = 0; i <= 6; i++) box(0.12, 4.6, 0.18, '#39363f', -7.5 + i * 2.5, 0, -5.97);
  for (let i = 0; i <= 5; i++) box(0.18, 4.6, 0.12, '#39363f', -7.47, 0, -6 + i * 2.4);
  box(15.3, 0.16, 0.4, '#4c4a55', 0, 4.6, -6);
  box(0.4, 0.16, 12.2, '#4c4a55', -7.5, 4.6, 0);
  box(15, 0.25, 0.3, '#39363f', 0, 0, -5.9);
  box(0.3, 0.25, 12, '#39363f', -7.4, 0, 0);

  // Cotizaciones y mapa de la sucursal
  const ticker = grp(0.6, 0, -5.85);
  rb(9.4, 0.66, 0.12, 0.03, '#171317', 0, 3.85, 0, ticker);
  pane(9.2, 0.54, pantallas.ticker, 0, 4.18, 0.07, 0, ticker, 1.8);
  const mapa = tex(
    256,
    128,
    (g) => {
      g.fillStyle = '#101a2c';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#3f7f95';
      // Continentes a grandes píxeles
      const filas = [
        '..####.....##.#######...',
        '.######...###########...',
        '..####....##.########...',
        '...##.....####..####....',
        '...###....#####...##....',
        '...####....###.....###..',
        '....##.....##......###..',
        '....#...................',
      ];
      filas.forEach((f, y) =>
        [...f].forEach((c, x) => c === '#' && g.fillRect(8 + x * 10, 14 + y * 13, 9, 12)),
      );
      for (const [x, y] of [
        [98, 40],
        [198, 46],
        [56, 48],
      ]) {
        g.fillStyle = '#ffcb66';
        g.fillRect(x, y, 8, 8);
      }
    },
    true,
  );
  const sucursal = grp(-7.3, 0, 2.9);
  sucursal.rotation.y = Math.PI / 2;
  rb(3.2, 1.75, 0.1, 0.03, '#171317', 0, 2, 0, sucursal);
  pane(3.05, 1.6, mapa, 0, 2.87, 0.06, 0, sucursal, 1.5);

  // Sala de servidores refrigerada
  const fria = grp(-5.6, 0, -4.2);
  box(3.6, 0.04, 3.2, '#2a4a66', 0, 0, 0, fria).castShadow = false;
  vidrio(3.6, 2.8, 0.05, 0, 0, 1.6, fria);
  vidrio(0.05, 2.8, 3.2, 1.8, 0, 0, fria);
  for (const x of [-1.2, -0.1, 1]) armario(x, -0.95, 2.6, fria, '#7fd0ff');
  const refrigera = grp(0, 0, 0, fria);
  for (const x of [-1.1, 0.2]) {
    rb(1.1, 0.35, 0.5, 0.05, '#e8f1f7', x, 2.75, -0.4, refrigera);
    box(0.9, 0.04, 0.02, lit('#7fd0ff', 3), x, 2.85, -0.14, refrigera).castShadow = false;
  }
  const bots = [
    ['#8fb6c9', '#b3d3e0'],
    ['#d99a5f', '#f0c08a'],
    ['#9a7fc4', '#c7b2e6'],
  ].map(([a, b], i) => robot(-1 + i * 1, 0.02, 0.55, a, b, fria, 1.5));

  // Tu despacho y otro de visita, al fondo a la derecha
  const despacho = (x) => {
    const g = grp(x, 0, -4.3);
    box(3.5, 0.04, 3, '#7a4a3c', 0, 0, 0, g).castShadow = false;
    vidrio(0.05, 2.6, 3, -1.75, 0, 0, g);
    return g;
  };
  const tuyo = despacho(5.7);
  vidrio(1.5, 2.6, 0.05, 1, 0, 1.5, tuyo);
  mesa(5.6, -4.75, 0.78, { tablero: '#6b3f2a', pantallas: [pantallas.grafico, pantallas.rejilla] });
  rb(0.5, 2.1, 1.2, 0.03, '#6b3f2a', 1.45, 0, -0.75, tuyo);
  for (let i = 0; i < 9; i++)
    box(
      0.2,
      0.36,
      0.1,
      ['#c8474a', '#f0c46a', '#2c7f7e'][i % 3],
      1.3,
      0.3 + Math.floor(i / 3) * 0.6,
      -1.15 + (i % 3) * 0.2,
      tuyo,
    );

  // Puestos de la planta abierta
  const sitios = [
    [-1.7, -4.3],
    [1.7, -4.3],
    [-5.1, -0.9],
    [-1.7, -0.9],
    [1.7, -0.9],
    [5, -0.9],
    [-4.6, 3],
  ];
  const mesas = sitios.map(([x, z], i) =>
    mesa(x, z, 0.72, {
      tablero: '#a98f78',
      pantallas: [i % 2 ? pantallas.grafico : pantallas.rejilla],
      color: ['#6fe0b0', '#f0c46a', '#e58a5b'][i % 3],
    }),
  );

  // Gran sala de juntas
  const juntas = grp(2.9, 0, 3.8);
  box(6.6, 0.04, 3.4, '#5a3a4c', 0, 0, 0, juntas).castShadow = false;
  vidrio(6.6, 2.5, 0.05, 0, 0, -1.7, juntas);
  vidrio(0.05, 2.5, 3.4, -3.3, 0, 0, juntas);
  rb(4.6, 0.12, 1.3, 0.06, '#6b3f2a', 0, 0.9, 0, juntas);
  for (const x of [-1.5, 1.5]) rb(0.3, 0.9, 0.8, 0.04, '#39363f', x, 0, 0, juntas);
  for (let i = 0; i < 5; i++) {
    for (const z of [-1.05, 1.05]) {
      rb(0.48, 0.12, 0.48, 0.05, '#c9a13f', -1.9 + i * 0.95, 0.5, z, juntas);
      rb(0.48, 0.6, 0.1, 0.04, '#a8842f', -1.9 + i * 0.95, 0.6, z + (z < 0 ? -0.22 : 0.22), juntas);
      cyl(0.04, 0.15, 0.5, '#39363f', -1.9 + i * 0.95, 0, z, juntas);
    }
  }
  const lujo = grp(0, 0, 0, juntas);
  for (let i = 0; i < 3; i++) {
    box(1.1, 0.06, 0.1, lit('#ffdf9e', 4), -1.5 + i * 1.5, 2.75, 0, lujo).castShadow = false;
    cyl(0.015, 0.015, 1.3, '#1d1216', -1.5 + i * 1.5, 2.8, 0, lujo);
  }
  const pizarra = grp(-1.9, 0, 4.9);
  pizarra.rotation.y = 0.5;
  for (const x of [-1, 1]) box(0.07, 2.3, 0.07, '#39363f', x, 0, 0, pizarra);
  rb(2.3, 1.45, 0.07, 0.02, '#c79a6c', 0, 0.85, 0, pizarra);
  pane(2.16, 1.33, pantallas.pizarra, 0, 1.57, 0.045, 0, pizarra, 0.95);

  // Zona de descanso junto al mapa
  const descanso = grp(-6.4, 0, 4.9);
  rb(2, 0.45, 0.9, 0.14, '#b9545a', 0, 0.12, 0.2, descanso);
  rb(0.6, 0.9, 0.6, 0.05, '#8d5d3a', 1.6, 0, 0.1, descanso);
  rb(0.4, 0.5, 0.4, 0.06, '#c23b45', 1.6, 0.9, 0.1, descanso);
  for (const [x, z, k] of [
    [-3.5, -5.4, 1],
    [3.7, -5.4, 0.9],
    [-7, 0.8, 1.2],
    [-1.2, 5.4, 1],
    [7, 1.5, 1],
  ])
    planta(x, z, k);

  for (const [x, z] of [
    [-1, -2.5],
    [3, -2.5],
    [-3.6, 0.8],
    [1, 0.9],
    [5, 0.9],
  ]) {
    box(1.7, 0.06, 0.2, lit('#ffe6bd', 1.9), x, 4.3, z).castShadow = false;
    for (const k of [-0.7, 0.7]) cyl(0.01, 0.01, 0.9, '#1d1216', x + k, 4.35, z);
  }
  ball(0.12, lit('#ffdf9e', 5), 4.6, 1.75, -4.9).castShadow = false;
  luz('#ffd9a0', 2.6, 9, 0, 3.6, -2.5);
  luz('#ffd9a0', 2.6, 9, 4.6, 3.6, -1.6);
  luz('#ffc98a', 3, 8, 3, 2.6, 3.8);
  luz('#6fc4ff', 3.4, 6, -5.6, 2.2, -3.6);
  luz('#ff9a5e', 2, 6, -5.6, 2.4, 3.6);

  return {
    tamano: 0.039,
    heroe: [5.65, 0, -3.65],
    puestos: sitios.map(([x, z]) => [x + 0.05, 0, z + 1]),
    visita: [-1.2, 0, 2.4],
    suelo: [7, 5.6],
    paseos: [
      [-2.4, 2],
      [3.4, 1.4],
      [0.4, 1.4],
    ],
    pasillo: (z) => (z < -1 ? -2.5 : z < 2 ? 1.2 : 4.6),
    sitioBots: [-5.6, 1, -3.4],
    gato: [1.2, 1.03, 3.8],
    cajas: [
      [-3.6, 2, 1, 0.8, 0.2],
      [-2.6, 1.7, 0.9, 0.7, -0.15],
      [-3.5, 2.05, 0.7, 0.55, 0.5, 0.8],
    ],
    cerca: { x: 4, y: 2, z: -3.6, zoom: 0.5 },
    camara: { ancho: 9.2, y: 1.9, yMovil: 2.9, z: 0 },
    dia: 1.05,
    noche: 0.62,
    zonas: {
      tu: [5.65, 2.5, -3.65],
      ...Object.fromEntries(sitios.map(([x, z], i) => [`p${i}`, [x, 2.25, z + 1]])),
      bots: [-5.6, 3.1, -3.4],
      control: [2.9, 2.5, 3.4],
    },
    tocables: {
      tu: [[5.6, 1.2, -4], 36],
      ...Object.fromEntries(sitios.map(([x, z], i) => [`p${i}`, [[x, 1.1, z + 0.5], 28]])),
      bots: [[-5.6, 1.4, -4.2], 46],
      control: [[2.9, 0.9, 3.8], 56],
    },
    alCambiar(e) {
      mesas.forEach((m, i) => (m.visible = !!e.equipo[i]));
      ticker.visible = !!e.compras.ticker;
      refrigera.visible = !!e.compras.refrigera;
      sucursal.visible = !!e.compras.sucursal;
      lujo.visible = !!e.compras.juntas;
      descanso.visible = !!e.compras.descanso;
      const n = Motor.consulta.numBots(e);
      bots.forEach((b, i) => {
        b.g.visible = i < n;
        b.en = e.cuentas.some((c) => c.gestor === `bot${i + 1}`);
        b.m.color.set(b.en ? '#6fe0b0' : '#6b625c').multiplyScalar(b.en ? 2.6 : 0.6);
      });
    },
    alCambiarHora(h) {
      vistas.pinta(h);
      lateral.pinta(h);
    },
    cada(t) {
      if (calm) return;
      bots.forEach((b, i) => (b.h.rotation.y = b.en ? Math.sin(t * 1.3 + i * 2) * 0.5 : 0));
    },
  };
};
