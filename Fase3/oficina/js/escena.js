// ESCENA DE LA OFICINA: parqué, ventanales con la ciudad de noche, sala de reuniones de cristal y servidores.
const oficina = (s) => {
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

  // Suelo de parqué
  const parque = tex(1024, 864, (g) => {
    const tonos = ['#9a6b48', '#8d6040', '#a57551', '#936645'];
    for (let y = 0; y < 18; y++) {
      for (let x = -1; x < 8; x++) {
        g.fillStyle = tonos[(x * 5 + y * 3 + 8) % 4];
        g.fillRect(x * 146 + (y % 3) * 48, y * 48, 144, 46);
        g.fillStyle = 'rgba(60,32,20,.18)';
        g.fillRect(x * 146 + (y % 3) * 48, y * 48 + 14 + ((x * 7) % 18), 144, 2);
      }
    }
  });
  // Barniz: el parqué refleja un poco las lámparas
  const suelo = new T.MeshPhongMaterial({ map: parque, specular: '#6b5140', shininess: 46 });
  box(12, 0.2, 10, suelo, 0, -0.2, 0);
  box(12.3, 0.4, 10.3, '#231c22', 0, -0.6, 0);

  // Fondo: antepecho, ventanales y pilares. Lateral: pared verde
  const PARED = '#2f5a58';
  box(12.1, 0.75, 0.18, PARED, 0, 0, -5);
  box(12.1, 0.7, 0.18, PARED, 0, 4.4, -5);
  const vistas = ciudad(300, 90, 40);
  pane(12, 3.65, vistas, 0, 2.57, -5.02, 0, sc, 1.15);
  for (let i = 0; i <= 6; i++) box(0.12, 3.7, 0.2, '#39363f', -6 + i * 2, 0.73, -4.96);
  box(12.1, 0.1, 0.34, '#d9cfc6', 0, 0.73, -4.85);
  box(0.18, 5.1, 10, PARED, -6, 0, 0);
  box(0.06, 0.2, 10, '#d9cfc6', -5.88, 0, 0);
  box(12.3, 0.12, 0.36, '#4c4a55', 0, 5.1, -5.02);
  box(0.36, 0.12, 10.1, '#4c4a55', -6.02, 5.1, 0);

  // Pantalla de cotizaciones corrida, sobre los ventanales
  const ticker = grp(0.4, 0, -4.86);
  rb(9.2, 0.66, 0.12, 0.03, '#171317', 0, 4.42, 0, ticker);
  pane(9, 0.54, pantallas.ticker, 0, 4.75, 0.07, 0, ticker, 1.8);

  // Tele de noticias y pizarra de clientes en la pared lateral
  const tele = grp(-5.86, 0, -3.7);
  tele.rotation.y = Math.PI / 2;
  rb(1.9, 1.1, 0.09, 0.03, '#171317', 0, 2.5, 0, tele);
  pane(1.78, 0.98, pantallas.noticia, 0, 3.05, 0.055, 0, tele, 1.5);
  const pizarra = grp(-5.86, 0, -1.1);
  pizarra.rotation.y = Math.PI / 2;
  rb(2.5, 1.62, 0.07, 0.02, '#c79a6c', 0, 2, 0, pizarra);
  pane(2.36, 1.48, pantallas.pizarra, 0, 2.81, 0.045, 0, pizarra, 0.95);

  // Sala de reuniones de cristal
  const reuniones = grp(-4.3, 0, 2.95);
  box(3.2, 0.03, 3.7, '#4a3a55', 0, 0, 0, reuniones).castShadow = false;
  vidrio(3.2, 2.5, 0.05, 0, 0, -1.85, reuniones);
  vidrio(0.05, 2.5, 2.4, 1.6, 0, -0.65, reuniones);
  box(0.08, 2.6, 0.08, '#39363f', 1.6, 0, -1.85, reuniones);
  box(0.08, 2.6, 0.08, '#39363f', 1.6, 0, 0.55, reuniones);
  rb(1.3, 0.1, 2.3, 0.05, '#c79a6c', -0.1, 0.95, -0.1, reuniones);
  cyl(0.3, 0.4, 0.95, '#39363f', -0.1, 0, -0.1, reuniones);
  for (const [x, z] of [
    [-1.1, -0.8],
    [-1.1, 0.5],
    [0.9, -0.8],
    [0.9, 0.5],
  ]) {
    rb(0.5, 0.12, 0.5, 0.05, '#e58a5b', x, 0.55, z, reuniones);
    rb(0.1, 0.65, 0.5, 0.04, '#c9713f', x + (x < 0 ? -0.24 : 0.24), 0.65, z, reuniones);
    cyl(0.04, 0.16, 0.55, '#39363f', x, 0, z, reuniones);
  }
  for (const [x, z, r] of [
    [-0.3, -0.7, 0.2],
    [0.1, 0.4, -0.3],
  ])
    box(0.36, 0.015, 0.48, '#f4ead9', x, 1.05, z, reuniones).rotation.y = r;

  // Mesas: primera fila junto a la ventana, segunda fila delante
  const A = 0.86;
  const sitios = [
    [-3.5, -3.3],
    [-0.75, -3.3],
    [-0.4, 0.15],
    [2.3, 0.15],
    [4.75, 0.15],
  ];
  mesa(2.25, -3.3, A, { pantallas: [pantallas.grafico, pantallas.rejilla], color: '#e58a5b' });
  const mesas = sitios.map(([x, z], i) =>
    mesa(x, z, A * 0.94, {
      pantallas: [i % 2 ? pantallas.grafico : pantallas.rejilla],
      color: ['#6fe0b0', '#f0c46a', '#e58a5b', '#62e6cf', '#ff8fb0'][i],
    }),
  );
  cyl(0.09, 0.08, 0.2, '#c8474a', 3.55, 1.29, -3.0);

  // Servidores, baterías y bots
  armario(5.3, -4.2, 3.1);
  const armario2 = armario(5.3, -3.15, 3.1, sc, '#ff8fb0');
  const sai = grp(5.35, 0, -2.2);
  rb(0.8, 0.95, 0.7, 0.05, '#39363f', 0, 0, 0, sai);
  for (let i = 0; i < 4; i++)
    box(0.12, 0.28, 0.02, lit('#6fe0b0', 2.4), -0.24 + i * 0.16, 0.45, 0.36, sai).castShadow = false;
  const bots = [
    ['#8fb6c9', '#b3d3e0'],
    ['#d99a5f', '#f0c08a'],
    ['#9a7fc4', '#c7b2e6'],
  ].map(([a, b], i) => robot(5.15, 3.1, -4.35 + i * 0.5, a, b));

  // Zona de descanso
  const alfombra = cyl(1.5, 1.5, 0.03, '#b9545a', 3.6, 0, 3.6, sc, 32);
  alfombra.castShadow = false;
  const descanso = grp(3.6, 0, 4.1);
  descanso.rotation.y = Math.PI;
  rb(2.3, 0.45, 0.95, 0.14, '#4f8f8a', 0, 0.12, 0, descanso);
  rb(2.3, 0.85, 0.32, 0.14, '#3f7a76', 0, 0.2, 0.4, descanso);
  for (const x of [-1.1, 1.1]) rb(0.32, 0.65, 0.95, 0.13, '#3f7a76', x, 0.12, 0, descanso);
  rb(0.55, 0.36, 0.2, 0.09, '#f0c46a', 0.6, 0.5, 0.15, descanso).rotation.z = 0.2;
  const barra = grp(5.5, 0, 2.4);
  rb(0.7, 1, 1.5, 0.04, '#8d5d3a', 0, 0, 0, barra);
  rb(0.46, 0.6, 0.45, 0.06, '#c23b45', 0, 1, -0.35, barra);
  for (const z of [0.15, 0.35, 0.55]) cyl(0.08, 0.07, 0.15, '#f4ead9', 0, 1, z, barra);
  planta(-5.4, -4.4, 1.1);
  planta(-2.3, 4.5, 0.9);
  planta(5.5, 4.5, 1);

  // Lámparas colgantes
  for (const [x, z] of [
    [-2.2, -1.7],
    [2.2, -1.7],
    [1, 1.7],
    [4.4, 1.7],
  ]) {
    cyl(0.012, 0.012, 1.4, '#1d1216', x, 4.2, z);
    cyl(0.1, 0.4, 0.26, '#c9a13f', x, 3.95, z);
    ball(0.12, lit('#ffdf9e', 5), x, 3.95, z).castShadow = false;
  }
  luz('#ffb85e', 3.6, 7, -2.2, 3.3, -1.7);
  luz('#ffb85e', 3.6, 7, 2.2, 3.3, -1.7);
  luz('#ffb85e', 3, 7, 2.8, 3.3, 2);
  luz('#b48cff', 1.6, 5, -4.2, 2.4, 2.9);
  luz('#62e6cf', 1.3, 4, 4.4, 1.6, -3.4);

  return {
    tamano: 0.045,
    heroe: [2.3, 0, -2.05],
    puestos: sitios.map(([x, z]) => [x + 0.05, 0, z + 1.15]),
    visita: [0.4, 0, 3.4],
    suelo: [5.6, 4.6],
    paseos: [
      [4.7, 2.6],
      [-2, 3.4],
      [1.6, 3.2],
    ],
    pasillo: (z) => (z < 0 ? -1.35 : 2.2),
    sitioBots: [5.1, 1.6, -3.9],
    gato: [-4.4, 1.05, 2.9],
    cajas: [
      [-0.2, 3.2, 1, 0.8, 0.2],
      [0.9, 3.7, 0.9, 0.7, -0.15],
      [-0.1, 3.25, 0.7, 0.55, 0.5, 0.8],
    ],
    cerca: { x: 1, y: 2, z: -2.6, zoom: 0.55 },
    camara: { ancho: 7.9, y: 2.1, yMovil: 2.7, z: -0.1 },
    dia: 1.05,
    noche: 0.6,
    zonas: {
      tu: [2.3, 2.75, -2.05],
      ...Object.fromEntries(sitios.map(([x, z], i) => [`p${i}`, [x, 2.65, z + 1.15]])),
      bots: [5.1, 4.1, -3.9],
      control: [-4.3, 2.6, 2.9],
    },
    tocables: {
      tu: [[2.25, 1.4, -2.6], 40],
      ...Object.fromEntries(sitios.map(([x, z], i) => [`p${i}`, [[x, 1.3, z + 0.6], 34]])),
      bots: [[5.3, 1.6, -3.6], 38],
      control: [[-4.3, 1, 2.9], 46],
    },
    alCambiar(e) {
      mesas.forEach((m, i) => (m.visible = !!e.equipo[i]));
      armario2.visible = !!e.compras.servidor;
      sai.visible = !!e.compras.sai;
      ticker.visible = !!e.compras.ticker;
      descanso.visible = alfombra.visible = barra.visible = !!e.compras.descanso;
      const n = Motor.consulta.numBots(e);
      bots.forEach((b, i) => {
        b.g.visible = i < n;
        b.en = e.cuentas.some((c) => c.gestor === `bot${i + 1}`);
        b.m.color.set(b.en ? '#6fe0b0' : '#6b625c').multiplyScalar(b.en ? 2.6 : 0.6);
      });
    },
    alCambiarHora: (h) => vistas.pinta(h),
    cada(t) {
      if (calm) return;
      bots.forEach((b, i) => (b.h.rotation.y = b.en ? Math.sin(t * 1.3 + i * 2) * 0.5 : 0));
    },
  };
};
