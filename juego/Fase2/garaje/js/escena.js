// ESCENA DEL GARAJE: solo el decorado. Personajes, pantallas y luces comunes están en Comun/js/empresa/sala.js
const garaje = (s) => {
  const { T, sc, calm, tex, box, rb, cyl, ball, add, grp, pane, lit, luz, pantallas, monitor, robot } = s;
  // Suelo de hormigón con juntas, manchas de aceite y la plaza de aparcamiento pintada
  const hormigon = tex(1024, 832, (g) => {
    g.fillStyle = '#7d7a80';
    g.fillRect(0, 0, 1024, 832);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)';
      g.fillRect((i * 373) % 1024, (i * 197) % 832, 3 + (i % 5), 2 + (i % 3));
    }
    g.strokeStyle = 'rgba(30,26,34,.5)';
    g.lineWidth = 3;
    for (const x of [256, 512, 768]) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 832);
      g.stroke();
    }
    for (const y of [277, 554]) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();
    }
    for (const [x, y, r] of [
      [330, 600, 70],
      [390, 640, 38],
      [640, 420, 46],
      [880, 690, 30],
    ]) {
      const q = g.createRadialGradient(x, y, 2, x, y, r);
      q.addColorStop(0, 'rgba(22,17,26,.65)');
      q.addColorStop(1, 'rgba(22,17,26,0)');
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.strokeStyle = '#e3b23f';
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(30, 372);
    g.lineTo(452, 372);
    g.lineTo(452, 832);
    g.stroke();
  });
  box(10.4, 0.2, 8.4, new T.MeshLambertMaterial({ map: hormigon }), 0, -0.2, 0);
  box(10.7, 0.35, 8.7, '#231c22', 0, -0.55, 0);
  const ladrillo = (a, b, m) =>
    tex(512, 256, (g) => {
      g.fillStyle = m;
      g.fillRect(0, 0, 512, 256);
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 17; x++) {
          g.fillStyle = (x * 5 + y * 3) % 4 ? a : b;
          g.fillRect(x * 32 + (y % 2) * 16 + 1.5, y * 16 + 1.5, 29, 13);
        }
    });
  box(
    10.6,
    4.9,
    0.18,
    new T.MeshLambertMaterial({ map: ladrillo('#7d4a43', '#6c3f3b', '#4a3033') }),
    -0.1,
    0,
    -4.18,
  );
  box(
    0.18,
    4.9,
    8.4,
    new T.MeshLambertMaterial({ map: ladrillo('#6b403d', '#5e3836', '#402a2e') }),
    -5.18,
    0,
    0,
  );
  box(10.8, 0.12, 0.34, '#4c4a55', 0, 4.9, -4.2);
  box(0.34, 0.12, 8.55, '#4c4a55', -5.2, 4.9, 0.05);
  // Persiana metálica del garaje, un poco levantada: por debajo entra la luz de la calle
  {
    const g = grp(2.5, 0, -4.03);
    box(4.5, 4.15, 0.06, '#2a2630', 0, 0, 0, g);
    for (let i = 0; i < 19; i++) {
      const y = 0.62 + i * 0.17;
      box(4.1, 0.155, 0.09, i % 2 ? '#4d7d86' : '#447079', 0, y, 0.05, g);
    }
    rb(4.5, 0.42, 0.4, 0.06, '#39363f', 0, 3.85, 0.12, g);
    for (const x of [-2.15, 2.15]) box(0.14, 3.9, 0.18, '#39363f', x, 0, 0.06, g);
    box(4.1, 0.09, 0.16, '#c9a13f', 0, 0.55, 0.08, g);
    box(4.05, 0.5, 0.02, lit('#5f7fc4', 0.8), 0, 0.02, 0.04, g).castShadow = false;
    cyl(0.03, 0.03, 0.5, '#c9c4cf', 0, 0.62, 0.18, g).rotation.z = Math.PI / 2;
  }
  // Ventana alta con la lluvia
  const winT = tex(120, 60, () => {}, 1);
  let lluviaH = 0;
  const pintaVentana = (h, t) => {
    const g = winT.g,
      d = h >= 8 && h < 17,
      e = h >= 17 && h < 20;
    g.fillStyle = d ? '#8ba3b5' : e ? '#a8707a' : '#1b2547';
    g.fillRect(0, 0, 120, 60);
    g.fillStyle = d ? '#6f8798' : e ? '#70495f' : '#101734';
    for (let i = 0; i < 9; i++) g.fillRect(i * 14 - 2, 60 - 12 - ((i * 23) % 26), 12, 60);
    g.fillStyle = '#ffce73';
    if (!d) for (let i = 0; i < 22; i++) g.fillRect((i * 37) % 118, 36 + ((i * 11) % 22), 2, 2);
    g.fillStyle = d ? '#dfeaf2' : '#9fb4e8';
    for (let i = 0; i < 34; i++) {
      const y = ((i * 17 + t * 60 + (i % 5) * 9) % 70) - 8;
      g.fillRect((i * 29 + Math.floor(t * 6)) % 120, y, 1, 5);
    }
    winT.needsUpdate = true;
  };
  pane(3.2, 1.25, winT, -5.04, 3.75, 1.7, Math.PI / 2, sc, 1.1);
  for (const y of [3.08, 4.34]) box(0.16, 0.1, 3.4, '#4c4a55', -5, y, 1.7);
  for (const z of [0.05, 1.15, 2.25, 3.35]) box(0.14, 1.3, 0.08, '#4c4a55', -5, 3.1, z);
  // Panel de herramientas
  {
    const g = grp(-5.02, 0, 2);
    box(0.06, 1.15, 2.7, '#b98a56', 0, 1.5, 0, g);
    for (const [z, y, w, h, c] of [
      [-1, 1.8, 0.12, 0.6, '#c8474a'],
      [-0.7, 1.75, 0.08, 0.7, '#d9d3dc'],
      [-0.4, 1.9, 0.3, 0.14, '#f0c46a'],
      [-0.4, 1.7, 0.06, 0.24, '#8d5d3a'],
      [0.1, 1.7, 0.1, 0.75, '#5d7f8e'],
      [0.5, 1.9, 0.36, 0.36, '#2c7f7e'],
      [1, 1.7, 0.09, 0.68, '#e58a5b'],
    ])
      box(0.08, h, w, c, 0.06, y, z, g);
  }
  // Estante con botes, cajas y neumáticos
  {
    const g = grp(-4.6, 0, -2.2);
    for (const z of [-1.25, 1.25]) for (const x of [-0.3, 0.3]) box(0.06, 2.9, 0.06, '#39363f', x, 0, z, g);
    for (const y of [0.35, 1.3, 2.25]) box(0.72, 0.06, 2.6, '#8a6a4a', 0, y, 0, g);
    rb(0.55, 0.5, 0.75, 0.03, '#c9965f', 0, 0.41, -0.8, g);
    rb(0.5, 0.4, 0.6, 0.03, '#b98450', 0, 0.41, 0.05, g);
    for (const [z, c] of [
      [0.65, '#c8474a'],
      [1, '#2c7f7e'],
    ])
      cyl(0.15, 0.15, 0.36, c, 0, 0.41, z, g);
    for (const [z, c] of [
      [-1, '#f0c46a'],
      [-0.65, '#e58a5b'],
      [-0.3, '#7fa6c9'],
    ])
      cyl(0.13, 0.13, 0.32, c, 0, 1.36, z, g);
    rb(0.5, 0.42, 0.85, 0.05, '#c8474a', 0, 1.36, 0.6, g);
    box(0.1, 0.08, 0.4, '#d9d3dc', 0, 1.8, 0.6, g);
    rb(0.55, 0.45, 1, 0.03, '#c9965f', 0, 2.31, -0.5, g);
    rb(0.45, 0.35, 0.6, 0.03, '#b98450', 0, 2.31, 0.65, g);
  }
  {
    const t = (x, y, z) => {
      const m = add(new T.TorusGeometry(0.36, 0.15, 10, 22), '#28242c', x, y, z);
      m.rotation.x = Math.PI / 2;
    };
    t(-4.5, 0.15, -0.35);
    t(-4.5, 0.43, -0.35);
    t(-4.46, 0.71, -0.33);
  }
  // Coche tapado con una lona
  {
    const g = grp(-3.1, 0, 2.35);
    g.rotation.y = 0.04;
    const L = '#8794a8',
      L2 = '#76839a';
    rb(1.95, 0.85, 3.1, 0.28, L, 0, 0.22, 0, g);
    rb(1.65, 0.62, 1.6, 0.3, L, 0, 0.92, -0.15, g);
    for (const z of [-1.35, -0.6, 0.2, 0.95])
      box(1.98, 0.02, 0.04, L2, 0, 1.0 - Math.abs(z) * 0.02, z, g).castShadow = false;
    for (const x of [-0.78, 0.78])
      for (const z of [-1, 1]) {
        const w = cyl(0.3, 0.3, 0.2, '#28242c', x, 0.2, z, g, 18);
        w.rotation.z = Math.PI / 2;
      }
    for (const x of [-0.55, 0.55]) ball(0.09, '#d9d3dc', x, 0.62, 1.53, g);
    box(1.1, 0.03, 0.03, '#c9a13f', 0, 0.36, 1.56, g);
  }
  // Mesas de caballete: tablón, patas en A y papeles
  const caballete = (x, z = -3.2) => {
    const g = grp(x, 0, z);
    rb(3.1, 0.1, 1.3, 0.03, '#b98450', 0, 1.39, 0, g);
    for (const k of [-1.15, 1.15]) {
      for (const s of [-1, 1]) {
        const p = box(0.08, 1.45, 0.08, '#8d5d3a', k, -0.02, s * 0.34, g);
        p.rotation.x = s * 0.2;
      }
      box(0.1, 0.08, 1, '#8d5d3a', k, 1.3, 0, g);
      box(0.07, 0.07, 0.75, '#8d5d3a', k, 0.55, 0, g);
    }
    return g;
  };
  const mesa1 = caballete(2.55),
    mesa2 = caballete(-1.35);
  const pantalla1 = monitor(mesa1, 0, pantallas.grafico, '#e58a5b');
  const pantalla2 = monitor(mesa2, 0, pantallas.rejilla, '#6fe0b0');
  // Mesa de la persona contratada: aparece con ella
  const mesa3 = caballete(3.1, 0.15);
  monitor(mesa3, 0, pantallas.rejilla, '#f0c46a');
  cyl(0.1, 0.09, 0.24, '#c8474a', 1.15, 1.49, 0.25, mesa1);
  for (let i = 0; i < 3; i++)
    box(
      0.36,
      0.012,
      0.48,
      ['#f4ead9', '#e8dcc6', '#fffaf0'][i],
      -1.05 + i * 0.02,
      1.49 + i * 0.013,
      0.2,
      mesa1,
    ).rotation.y = i * 0.18 - 0.2;
  const tazon = cyl(0.09, 0.08, 0.2, '#2c7f7e', -1.1, 1.49, 0.25, mesa2);
  // Torre con los bots encima
  const torre = grp(4.75, 0, -2.2);
  rb(0.62, 1.3, 1.1, 0.04, '#1d1719', 0, 0, 0, torre);
  for (let k = 0; k < 3; k++) {
    const r = add(
      new T.TorusGeometry(0.13, 0.022, 8, 22),
      lit('#62e6cf', 2.2),
      0,
      0.25 + k * 0.36,
      0.57,
      torre,
    );
    r.castShadow = false;
  }
  const bots = [
    robot(0, 1.3, 0.37, '#8fb6c9', '#b3d3e0', torre, 0.9),
    robot(0, 1.3, 0, '#d99a5f', '#f0c08a', torre, 0.9),
    robot(0, 1.3, -0.37, '#9a7fc4', '#c7b2e6', torre, 0.9),
  ];
  // Pizarra de clientes, a la vista de todos
  const board = grp(-3.55, 0, -4.04);
  rb(2.5, 1.62, 0.07, 0.02, '#c79a6c', 0, 1.75, 0, board);
  pane(2.36, 1.48, pantallas.pizarra, 0, 2.56, 0.045, 0, board, 0.95);
  // Rótulo: cartón al principio, neón cuando lo compras
  const carton = grp(-3.55, 0, -4.03),
    rotulo = (luz) =>
      tex(440, 96, (g) => {
        g.fillStyle = luz ? '#1d1216' : '#b98450';
        g.fillRect(0, 0, 440, 96);
        g.fillStyle = luz ? '#ff8fb0' : '#3a241a';
        g.font = '600 58px "Pixelify Sans",Nunito,sans-serif';
        g.textAlign = 'center';
        g.fillText('MESA DE BOTS', 220, 67);
      });
  const carT = rotulo(0),
    neoT = rotulo(1);
  pane(2.3, 0.5, carT, 0, 3.95, 0.03, 0, carton);
  const neon = grp(-3.55, 0, -4.03);
  rb(2.6, 0.62, 0.1, 0.03, '#1d1216', 0, 3.65, 0, neon);
  pane(2.45, 0.54, neoT, 0, 3.96, 0.06, 0, neon, 2.1);
  neon.visible = false;
  document.fonts
    ?.load('600 58px "Pixelify Sans"')
    .then(() => {
      for (const [t, l] of [
        [carT, 0],
        [neoT, 1],
      ]) {
        const g = t.g;
        g.fillStyle = l ? '#1d1216' : '#b98450';
        g.fillRect(0, 0, 440, 96);
        g.fillStyle = l ? '#ff8fb0' : '#3a241a';
        g.font = '600 58px "Pixelify Sans",Nunito,sans-serif';
        g.textAlign = 'center';
        g.fillText('MESA DE BOTS', 220, 67);
        t.needsUpdate = true;
      }
    })
    .catch(() => {});
  // Cables por el suelo
  for (const [p, c] of [
    [
      [
        [2.5, -2.7],
        [1.8, -1.2],
        [0.4, -1],
        [-1.2, -2.6],
      ],
      '#2a2630',
    ],
    [
      [
        [4.6, -1.6],
        [3.9, -0.6],
        [2.4, -1],
        [1.6, -2.6],
      ],
      '#c9a13f',
    ],
    [
      [
        [-1.4, -2.6],
        [-2.4, -1.2],
        [-3.6, -1.3],
        [-4.4, -1],
      ],
      '#2a2630',
    ],
  ]) {
    const k = new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0.03, z)));
    add(new T.TubeGeometry(k, 40, 0.025, 6), c, 0, 0, 0).castShadow = false;
  }
  // Compras: calefactor, sofá, router, tele y cafetera
  const calor = grp(0.55, 0, 0.1);
  rb(0.7, 0.7, 0.3, 0.06, '#d9d3dc', 0, 0.1, 0, calor);
  for (let i = 0; i < 4; i++)
    box(0.54, 0.05, 0.02, lit('#ff7a35', 3), 0, 0.24 + i * 0.13, 0.16, calor).castShadow = false;
  calor.visible = false;
  const sofa = grp(3.3, 0, 2.9);
  sofa.rotation.y = -Math.PI;
  rb(2.3, 0.45, 0.95, 0.14, '#b9545a', 0, 0.12, 0, sofa);
  rb(2.3, 0.85, 0.32, 0.14, '#a8474e', 0, 0.2, 0.4, sofa);
  for (const x of [-1.1, 1.1]) rb(0.32, 0.65, 0.95, 0.13, '#a8474e', x, 0.12, 0, sofa);
  rb(0.6, 0.36, 0.2, 0.09, '#f0c46a', -0.6, 0.5, 0.15, sofa).rotation.z = 0.2;
  sofa.visible = false;
  const palet = grp(3.3, 0, 2.9);
  for (const z of [-0.35, 0, 0.35]) box(1.8, 0.1, 0.22, '#b98450', 0, 0.14, z, palet);
  for (const x of [-0.75, 0, 0.75]) box(0.14, 0.14, 0.95, '#8d5d3a', x, 0, 0, palet);
  rb(0.75, 0.55, 0.6, 0.02, '#c9965f', -0.4, 0.24, 0, palet);
  rb(0.55, 0.4, 0.5, 0.02, '#b98450', 0.4, 0.24, 0.1, palet);
  const router = grp(-0.1, 0, -3.98);
  rb(0.55, 0.14, 0.28, 0.04, '#f4ead9', 0, 2.9, 0, router);
  for (const x of [-0.2, 0.2]) cyl(0.018, 0.018, 0.4, '#d9d3dc', x, 3, -0.05, router);
  for (let i = 0; i < 4; i++)
    ball(0.018, lit('#6fe0b0', 4), -0.15 + i * 0.1, 2.97, 0.15, router).castShadow = false;
  router.visible = false;
  const tv = grp(-1.35, 0, -4);
  rb(1.8, 1.06, 0.09, 0.03, '#171317', 0, 3.45, 0, tv);
  pane(1.68, 0.94, pantallas.noticia, 0, 3.98, 0.055, 0, tv, 1.5);
  tv.visible = false;
  const cafe = grp(1.05, 0, 3.3);
  rb(0.95, 0.85, 0.65, 0.04, '#8d5d3a', 0, 0, 0, cafe);
  rb(0.46, 0.62, 0.42, 0.06, '#c23b45', -0.12, 0.85, -0.02, cafe);
  rb(0.36, 0.12, 0.2, 0.03, '#1f1a20', -0.12, 1.28, 0.2, cafe);
  cyl(0.1, 0.09, 0.18, '#5a3322', -0.12, 0.88, 0.24, cafe);
  ball(0.025, lit('#ff8a5a', 4), 0.05, 1.4, 0.2, cafe);
  cyl(0.07, 0.06, 0.13, '#f4ead9', 0.3, 0.85, 0.1, cafe);
  cafe.visible = false;
  // Lámparas de techo colgadas de un cable
  const foco = (x, z) => {
    cyl(0.012, 0.012, 1.5, '#1d1216', x, 3.9, z);
    cyl(0.1, 0.42, 0.3, '#3f6f6a', x, 3.6, z);
    ball(0.13, lit('#ffdf9e', 5), x, 3.6, z).castShadow = false;
  };
  foco(2.4, -1.9);
  foco(-1.4, -1.9);
  // Tubo fluorescente sobre el coche
  box(0.09, 0.07, 2.2, lit('#cfe3ff', 2.4), -4.2, 4.55, 2.2).castShadow = false;
  // Lluvia fuera del garaje
  const NG = 150,
    gotas = new Float32Array(NG * 6);
  for (let i = 0; i < NG; i++) {
    const atras = i % 2,
      a = ((i * 7.31) % 1) * 15 - 7.5 + ((i * 3.7) % 1);
    const x = atras ? a : -6.2 - ((i * 1.7) % 4),
      z = atras ? -5.2 - ((i * 1.3) % 4) : a,
      y = ((i * 2.3) % 13) - 3;
    gotas.set([x, y, z, x - 0.03, y + 0.55, z - 0.03], i * 6);
  }
  const gG = new T.BufferGeometry();
  gG.setAttribute('position', new T.BufferAttribute(gotas, 3));
  const lluvia = new T.LineSegments(
    gG,
    new T.LineBasicMaterial({ color: '#8fa6dd', transparent: true, opacity: 0.4 }),
  );
  lluvia.frustumCulled = false;
  sc.add(lluvia); // Luces propias del garaje
  luz('#ffb85e', 3.6, 7, 2.4, 3.1, -1.7);
  luz('#ffb85e', 3.2, 7, -1.4, 3.1, -1.7);
  luz('#b9cdf5', 2, 7, -3.9, 3.8, 2.2);
  const luzNeon = luz('#ff6a98', 0, 6, -3.4, 3.7, -3.1);
  const luzCalor = luz('#ff7a35', 0, 5, 0.6, 0.7, 0.9);
  luz('#5f7fc4', 1.6, 4, 2.5, 0.3, -3.3);

  return {
    heroe: [2.6, 0, -1.75],
    puestos: [
      [-1.3, 0, -1.75],
      [3.15, 0, 1.6],
    ],
    visita: [0.95, 0, 1.7],
    paseos: [
      [0.6, 2.5],
      [1.2, 1.6],
    ],
    pasillo: (z) => (z < 0 ? -0.9 : 2.3),
    sitioBots: [4.75, 0, -2.2],
    gato: [-2.9, 1.5, 2.05],
    cajas: [
      [0.9, 1.5, 1.1, 0.85, 0.2],
      [2, 1.9, 0.9, 0.7, -0.15],
      [1, 1.55, 0.8, 0.6, 0.5, 0.85],
    ],
    cerca: { x: 0.6, y: 1.9, z: -2.4, zoom: 0.5 },
    camara: { ancho: 6.9, y: 1.95, yMovil: 2.5, z: -0.2 },
    zonas: { tu: [2.6, 3, -1.75], p0: [-1.3, 3, -1.75], p1: [3.15, 3, 1.6], bots: [4.75, 2.15, -2.2] },
    tocables: {
      tu: [[2.55, 1.6, -2.4], 46],
      p0: [[-1.35, 1.6, -2.4], 46],
      p1: [[3.1, 1.5, 0.9], 40],
      bots: [[4.75, 1, -2.2], 30],
    },
    alCambiar(e) {
      const c = e.compras;
      pantalla1.visible = true;
      pantalla2.visible = tazon.visible = !!e.equipo[0];
      mesa3.visible = !!e.equipo[1];
      calor.visible = !!c.calor;
      luzCalor.intensity = c.calor ? 2.6 : 0;
      sofa.visible = !!c.sofa;
      palet.visible = !c.sofa;
      router.visible = !!c.fibra;
      neon.visible = !!c.neon;
      carton.visible = !c.neon;
      luzNeon.intensity = c.neon ? 3 : 0;
      tv.visible = !!e.muebles.tele;
      cafe.visible = !!e.muebles.cafe;
      const n = Motor.consulta.numBots(e);
      bots.forEach((b, i) => {
        b.g.visible = i < n;
        b.en = e.cuentas.some((x) => x.gestor === `bot${i + 1}`);
        b.m.color.set(b.en ? '#6fe0b0' : '#6b625c').multiplyScalar(b.en ? 2.6 : 0.6);
      });
    },
    alCambiarHora: (h) => pintaVentana(h, 0),
    cada(t, dt, hora) {
      if (calm) return;
      bots.forEach((b, i) => {
        b.h.rotation.y = b.en ? Math.sin(t * 1.3 + i * 2) * 0.5 : 0;
        b.h.position.y = b.en ? 0.25 : 0.19;
      });
      const a = gG.attributes.position.array;
      for (let i = 0; i < NG; i++) {
        let y = a[i * 6 + 1] - dt * 13;
        if (y < -4) y += 13;
        a[i * 6 + 1] = y;
        a[i * 6 + 4] = y + 0.55;
      }
      gG.attributes.position.needsUpdate = true;
      if (t - lluviaH > 0.12) {
        lluviaH = t;
        pintaVentana(hora, t);
      }
    },
  };
};
