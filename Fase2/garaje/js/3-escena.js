// ESCENA: el garaje en 3D, las luces, la lluvia y el brillo.
// Escena 3D. Si falla WebGL, el juego sigue sin ella.
const Room = (() => {
  try {
    const cv = document.getElementById('cv'),
      T = THREE;
    T.ColorManagement.legacyMode = false;
    const R = new T.WebGLRenderer({ canvas: cv, antialias: false });
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.shadowMap.autoUpdate = false;
    const sc = new T.Scene();
    sc.background = new T.Color('#120c0d');
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100),
      calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const M = {},
      mat = (c, e, n = 1) =>
        (M[c + e + n] ??= new T.MeshLambertMaterial({ color: c, emissive: e || 0, emissiveIntensity: n }));
    const lit = (c, n) =>
      (M['b' + c + n] ??= new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(n) }));
    const G = new T.BoxGeometry(1, 1, 1),
      add = (g, m, x, y, z, p = sc) => {
        const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m);
        o.position.set(x, y, z);
        o.castShadow = o.receiveShadow = true;
        p.add(o);
        return o;
      };
    const box = (w, h, d, c, x, y, z, p = sc) => {
      const m = add(G, c, x, y + h / 2, z, p);
      m.scale.set(w, h, d);
      return m;
    };
    // Caja con cantos redondeados: tela, plástico y muebles dejan de parecer cubos
    const rb = (w, h, d, r, c, x, y, z, p = sc) => {
      const g = new T.BoxGeometry(w, h, d, 6, 6, 6),
        a = g.attributes.position,
        n = g.attributes.normal,
        v = new T.Vector3(),
        q = new T.Vector3(),
        L = [w / 2 - r, h / 2 - r, d / 2 - r];
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i);
        const s = [w, h, d],
          e = ['x', 'y', 'z'].map((k, j) => {
            const t = v[k] / (s[j] / 2);
            const A = Math.abs(t);
            return Math.sign(t) * (A > 0.99 ? s[j] / 2 : A > 0.6 ? L[j] + r * 0.55 : A > 0.3 ? L[j] : 0);
          });
        v.set(...e);
        q.set(
          Math.max(-L[0], Math.min(L[0], v.x)),
          Math.max(-L[1], Math.min(L[1], v.y)),
          Math.max(-L[2], Math.min(L[2], v.z)),
        );
        v.sub(q);
        if (v.lengthSq() < 1e-9) v.fromBufferAttribute(n, i);
        v.normalize();
        n.setXYZ(i, v.x, v.y, v.z);
        v.multiplyScalar(r).add(q);
        a.setXYZ(i, v.x, v.y, v.z);
      }
      return add(g, c, x, y + h / 2, z, p);
    };
    const cyl = (a, b, h, c, x, y, z, p = sc, n = 18) =>
        add(new T.CylinderGeometry(a, b, h, n), c, x, y + h / 2, z, p),
      ball = (r, c, x, y, z, p = sc) => add(new T.SphereGeometry(r, 18, 14), c, x, y, z, p);
    const grp = (x = 0, y = 0, z = 0, p = sc) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      p.add(g);
      return g;
    };
    const tex = (w, h, f, near) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      f(g, w, h);
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      if (near) {
        t.magFilter = T.NearestFilter;
        t.generateMipmaps = false;
        t.minFilter = T.LinearFilter;
      }
      t.g = g;
      return t;
    };
    const pane = (w, h, t, x, y, z, ry = 0, p = sc, n = 1) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map: t, color: new T.Color(n, n, n) }),
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      p.add(m);
      return m;
    };
    const poster = (w, h, t, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t }));
      m.position.set(x, y, z);
      m.receiveShadow = true;
      sc.add(m);
      return m;
    };
    // Personaje plano que siempre mira a la cámara y recibe las luces
    const sprites = [],
      sprite = (w, h, u, x, y, z) => {
        const t = tex(w, h, () => {}, 1),
          m = new T.Mesh(
            new T.PlaneGeometry(w * u, (h * u) / 0.84),
            new T.MeshLambertMaterial({
              map: t,
              alphaTest: 0.5,
              emissive: '#ffffff',
              emissiveMap: t,
              emissiveIntensity: 0.5,
              side: T.DoubleSide,
            }),
          );
        m.position.set(x, y + (h * u) / 0.84 / 2, z);
        m.castShadow = true;
        sc.add(m);
        let k;
        const o = {
          m,
          show(key, L) {
            if (k === key) return;
            k = key;
            t.g.clearRect(0, 0, w, h);
            Pix.put(t.g, L);
            t.needsUpdate = true;
          },
        };
        sprites.push(o);
        return o;
      };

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
    const gato = sprite(22, 13, 0.046, -2.9, 1.5, 2.05);
    // Mesas de caballete: tablón, patas en A y papeles
    const caballete = (x) => {
      const g = grp(x, 0, -3.2);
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
    const chart = tex(256, 160, () => {}),
      alt = tex(256, 160, () => {});
    const monitor = (p, x, t, c) => {
      const g = grp(x, 1.49, -0.2, p);
      cyl(0.2, 0.24, 0.04, '#241c1f', 0, 0, 0, g);
      cyl(0.035, 0.035, 0.4, '#241c1f', 0, 0, -0.05, g);
      rb(1.4, 0.92, 0.08, 0.03, '#241c1f', 0, 0.3, 0, g);
      pane(1.3, 0.82, t, 0, 0.76, 0.045, 0, g, 1.35);
      rb(1, 0.05, 0.34, 0.02, '#2b2428', 0, 0, 0.45, g);
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 9; i++)
          box(
            0.08,
            0.02,
            0.07,
            (i * r) % 5 === 3 ? c : '#d9cfc6',
            -0.38 + i * 0.095,
            0.045,
            0.36 + r * 0.09,
            g,
          ).castShadow = false;
      return g;
    };
    monitor(mesa1, 0, chart, '#e58a5b');
    const mon2 = monitor(mesa2, 0, alt, '#6fe0b0');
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
    const robot = (z, c, c2) => {
      const g = grp(0, 1.3, z, torre),
        m = new T.MeshBasicMaterial();
      rb(0.24, 0.22, 0.2, 0.06, c, 0, 0, 0, g);
      const h = grp(0, 0.25, 0, g);
      rb(0.36, 0.26, 0.28, 0.08, c2, 0, 0, 0, h);
      rb(0.26, 0.13, 0.02, 0.01, '#1d2a33', 0, 0.06, 0.14, h);
      for (const x of [-0.065, 0.065]) ball(0.028, m, x, 0.125, 0.155, h).castShadow = false;
      cyl(0.012, 0.012, 0.12, '#5d7f8e', 0, 0.26, 0, h);
      ball(0.042, m, 0, 0.4, 0, h).castShadow = false;
      g.rotation.y = 0.4;
      return { g, h, m };
    };
    const bots = [robot(0.28, '#8fb6c9', '#b3d3e0'), robot(-0.28, '#d99a5f', '#f0c08a')];
    bots[1].g.visible = false;
    // Pizarra de clientes, a la vista de todos
    const boardT = tex(420, 260, () => {}),
      board = grp(-3.55, 0, -4.04);
    rb(2.5, 1.62, 0.07, 0.02, '#c79a6c', 0, 1.75, 0, board);
    pane(2.36, 1.48, boardT, 0, 2.56, 0.045, 0, board, 0.95);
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
    const tvT = tex(170, 96, () => {}),
      tv = grp(-1.35, 0, -4);
    rb(1.8, 1.06, 0.09, 0.03, '#171317', 0, 3.45, 0, tv);
    pane(1.68, 0.94, tvT, 0, 3.98, 0.055, 0, tv, 1.5);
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
    // Personajes
    const hero = sprite(32, 46, 0.052, 2.6, 0, -1.75),
      pal = sprite(32, 46, 0.052, -1.3, 0, -1.75),
      vis = sprite(22, 41, 0.052, 0.95, 0, 1.7);
    pal.m.visible = vis.m.visible = false;
    // Cajas de mudanza para el final
    const cajas = grp();
    [
      [0.9, 1.5, 1.1, 0.85, 0.2],
      [2, 1.9, 0.9, 0.7, -0.15],
      [1, 1.55, 0.8, 0.6, 0.5, 0.85],
      [2.2, 0.9, 1, 0.75, 0.1],
    ].forEach(([x, z, w, h, q, y = 0]) => {
      const g = grp(x, y, z, cajas);
      g.rotation.y = q;
      rb(w, h, w * 0.85, 0.02, '#c9965f', 0, 0, 0, g);
      box(w * 0.16, 0.01, w * 0.86, '#e9cf9e', 0, h, 0, g);
    });
    cajas.visible = false;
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
    sc.add(lluvia);
    // Luces
    const hemi = new T.HemisphereLight('#8f9be0', '#4a3222', 0.7);
    sc.add(hemi);
    const key = new T.SpotLight('#ffc78a', 1.2, 30, 0.72, 0.8, 1);
    key.position.set(4.5, 10, 5);
    key.target.position.set(0, 0, -1);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0012;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 3;
    key.shadow.camera.near = 3;
    sc.add(key, key.target);
    const pl = (c, i, d, x, y, z) => {
      const l = new T.PointLight(c, i, d, 2);
      l.position.set(x, y, z);
      sc.add(l);
      return l;
    };
    pl('#ffb85e', 3.6, 7, 2.4, 3.1, -1.7);
    pl('#ffb85e', 3.2, 7, -1.4, 3.1, -1.7);
    pl('#b9cdf5', 2, 7, -3.9, 3.8, 2.2);
    const nL = pl('#ff6a98', 0, 6, -3.4, 3.7, -3.1),
      cL = pl('#ff7a35', 0, 5, 0.6, 0.7, 0.9);
    pl('#5f7fc4', 1.6, 4, 2.5, 0.3, -3.3);
    pl('#62e6cf', 0.9, 3, 4.5, 0.9, -1.2);
    // Brillo: se aísla lo más luminoso, se difumina y se suma a la imagen
    const q2 = new T.Scene(),
      qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      qm = new T.Mesh(new T.PlaneGeometry(2, 2));
    qm.frustumCulled = false;
    q2.add(qm);
    const sh = (u, f) =>
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: 'varying vec2 v;uniform sampler2D t;' + f,
        depthTest: false,
        depthWrite: false,
      });
    const mB = sh(
      { t: { value: null } },
      'void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.5,l),1.);}',
    );
    const mG = sh(
      { t: { value: null }, d: { value: new T.Vector2() } },
      'uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',
    );
    const mF = sh(
      { t: { value: null }, b: { value: null }, b2: { value: null }, k: { value: 1 } },
      'uniform sampler2D b;uniform sampler2D b2;uniform float k;void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.4+texture2D(b2,v).rgb*.45;c=mix(c,1.-exp(-c*1.25),.6);vec2 p=v-.5;c*=(1.-dot(p,p)*.75)*k;c=mix(12.92*c,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(vec3(.0031308),c));gl_FragColor=vec4(c,1.);}',
    );
    let type = T.HalfFloatType;
    {
      const t = new T.WebGLRenderTarget(4, 4, { type }),
        gl = R.getContext();
      R.setRenderTarget(t);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) type = T.UnsignedByteType;
      R.setRenderTarget(null);
      t.dispose();
    }
    const rt = (s) => new T.WebGLRenderTarget(4, 4, { type, samples: s }),
      r0 = rt(4),
      a1 = rt(0),
      a2 = rt(0),
      c1 = rt(0),
      c2 = rt(0);
    const pass = (m, src, dst, dx, dy) => {
      qm.material = m;
      m.uniforms.t.value = src.texture;
      if (m === mG) m.uniforms.d.value.set(dx, dy);
      R.setRenderTarget(dst);
      R.render(q2, qc);
    };
    function paint() {
      R.setRenderTarget(r0);
      R.render(sc, cam);
      pass(mB, r0, a1);
      pass(mG, a1, a2, 1 / a1.width, 0);
      pass(mG, a2, a1, 0, 1 / a1.height);
      pass(mG, a1, c1, 1.5 / c1.width, 0);
      pass(mG, c1, c2, 0, 1.5 / c1.height);
      pass(mG, c2, c1, 2.5 / c1.width, 0);
      pass(mG, c1, c2, 0, 2.5 / c1.height);
      mF.uniforms.b.value = a1.texture;
      mF.uniforms.b2.value = c2.texture;
      pass(mF, r0, null);
    }

    const V = new T.Vector3();
    let yaw = Math.PI / 4,
      yawT = yaw,
      ys = 0,
      zoom = 1,
      cx = 0,
      cy = 1.6,
      cz = -0.2,
      focus = 0,
      mood = '',
      moodT = 0,
      boost = 0,
      sil = 0,
      fin = 0,
      dim = 1,
      down = 0,
      zz = 0,
      socioK = '',
      socioOff = 0,
      visK = '',
      hora = 12,
      botOn = [0, 0];
    function size() {
      const w = cv.parentElement.clientWidth,
        h = cv.parentElement.clientHeight;
      if (!w || !h) return;
      const r = Math.min(devicePixelRatio || 1, 2);
      R.setPixelRatio(r);
      R.setSize(w, h, false);
      const W = (w * r) | 0,
        H = (h * r) | 0;
      r0.setSize(W, H);
      a1.setSize(W >> 2, H >> 2);
      a2.setSize(W >> 2, H >> 2);
      c1.setSize(W >> 3, H >> 3);
      c2.setSize(W >> 3, H >> 3);
      zz = w / h;
    }
    const ro = new ResizeObserver(size);
    ro.observe(cv.parentElement);
    size();
    let drag = null;
    cv.onpointerdown = (e) => {
      down = [e.clientX, e.clientY];
      drag = { x: e.clientX, y: yawT };
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (drag) yawT = Math.max(0.35, Math.min(1.22, drag.y - (e.clientX - drag.x) * 0.005));
    };
    cv.onpointercancel = () => (drag = null);
    cv.onpointerup = (e) => {
      drag = null;
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
      const b = cv.getBoundingClientRect();
      V.set(-2.9, 1.8, 2.05).project(cam);
      const x = ((V.x + 1) / 2) * b.width,
        y = ((1 - V.y) / 2) * b.height;
      if (Math.hypot(e.clientX - b.left - x, e.clientY - b.top - y) < 30) api.oncat?.(x, y);
    };
    const pos = (x, y, z) => {
      V.set(x, y, z).project(cam);
      return [((V.x + 1) / 2) * cv.clientWidth, ((1 - V.y) / 2) * cv.clientHeight];
    };
    let lastF = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (now - lastF < 30 || !zz) return;
      const dt = Math.min(0.1, (now - lastF) / 1000);
      lastF = now;
      const t = now / 1000,
        k = calm ? 1 : 1 - Math.exp(-dt * 4);
      yaw += (yawT - yaw) * k;
      zoom += ((focus ? 0.5 : 1) - zoom) * k * 0.6;
      const tx = focus ? 0.6 : 0,
        ty = focus ? 1.9 : zz < 1.15 ? 2.5 : 1.95,
        tz = focus ? -2.4 : -0.2;
      cx += (tx - cx) * k * 0.6;
      cy += (ty - cy) * k * 0.6;
      cz += (tz - cz) * k * 0.6;
      const HW = (zz < 1.15 ? 6.9 : Math.max(6.9, 6.9 * zz)) * zoom;
      cam.left = -HW;
      cam.right = HW;
      cam.top = HW / zz;
      cam.bottom = -HW / zz;
      cam.position.set(cx + Math.sin(yaw) * 20, cy + 14, cz + Math.cos(yaw) * 20);
      cam.lookAt(cx, cy, cz);
      cam.updateProjectionMatrix();
      for (const s of sprites) s.m.rotation.y = yaw;
      if (Math.abs(yaw - ys) > 0.03) {
        ys = yaw;
        R.shadowMap.needsUpdate = true;
      }
      dim += ((fin ? 0.32 : 1) - dim) * (calm ? 1 : 1 - Math.exp(-dt * 1.1));
      mF.uniforms.k.value = dim;
      if (moodT > 0) moodT -= dt;
      else mood = '';
      boost = Math.max(0, boost - dt);
      const f = calm ? 0 : Math.floor(t * (boost ? 14 : 5)) % 3;
      if (mood) hero.show(mood + sil, Pix.front(mood, sil));
      else hero.show('b' + f + sil, Pix.back(f, sil));
      hero.m.position.y = 1.424 + (mood === 'win' && !calm ? Math.abs(Math.sin(t * 9)) * 0.14 : 0);
      if (socioK) {
        const q = calm || socioOff ? 0 : Math.floor(t * 4.3) % 3;
        pal.show(socioK + q, Pix.back(q, 2, Pix.W[socioK]));
      }
      if (visK) {
        const p = calm ? 0 : Math.floor(t * 1.6) % 2;
        vis.show(visK + p, Pix.stand(Pix.W[visK], p));
      }
      const gf = calm ? 0 : Math.floor(t * 0.8) % 2;
      gato.show('g' + gf, Pix.cat(gf));
      if (!calm) {
        bots.forEach((b, i) => {
          b.h.rotation.y = botOn[i] ? Math.sin(t * 1.3 + i * 2) * 0.5 : 0;
          b.h.position.y = botOn[i] ? 0.25 : 0.19;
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
      }
      paint();
      api.at = pos(2.6, 3, -1.75);
      api.atSocio = pos(-1.3, 3, -1.75);
      api.atBots = pos(4.75, 2.15, -2.2);
      api.onframe?.();
    }
    let key0 = '',
      tk = null;
    const api = {
      at: [0, 0],
      atSocio: [0, 0],
      atBots: [0, 0],
      focus: (v) => (focus = v),
      mood: (m, s = 2.2) => {
        mood = m;
        moodT = s;
      },
      boost: () => (boost = 0.5),
      visita(k) {
        visK = k || '';
        vis.m.visible = !!k;
        R.shadowMap.needsUpdate = true;
      },
      end(v) {
        fin = v;
        cajas.visible = !!v;
        R.shadowMap.needsUpdate = true;
      },
      draw(E, sel) {
        const g = chart.g,
          a = E.m[sel],
          plot = (g, h, c, w = 256, H = 160, top = 44) => {
            const lo = Math.min(...h),
              hi = Math.max(...h);
            g.strokeStyle = c;
            g.lineWidth = 4;
            g.lineJoin = 'round';
            g.beginPath();
            h.forEach((p, i) =>
              g[i ? 'lineTo' : 'moveTo'](
                8 + (i / (h.length - 1)) * (w - 16),
                H - 12 - ((p - lo) / (hi - lo || 1)) * (H - top - 14),
              ),
            );
            g.stroke();
          };
        g.fillStyle = '#1c1311';
        g.fillRect(0, 0, 256, 160);
        g.strokeStyle = '#4a3626';
        g.lineWidth = 1;
        for (let y = 50; y < 160; y += 28) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(256, y);
          g.stroke();
        }
        g.fillStyle = '#ffe9c4';
        g.font = '700 25px Nunito,sans-serif';
        g.fillText(MERCADOS[sel].n, 10, 30);
        const c = a.px / a.ayer - 1;
        g.textAlign = 'right';
        g.fillStyle = c < 0 ? '#ff8d78' : '#6fe0b0';
        g.fillText(pct(c), 246, 30);
        g.textAlign = 'left';
        plot(g, a.h, '#ffcb66');
        chart.needsUpdate = true;
        {
          const g = alt.g;
          g.fillStyle = '#0f1a18';
          g.fillRect(0, 0, 256, 160);
          E.m.forEach((a, i) => {
            g.save();
            g.translate((i % 2) * 128, i >> 1 ? 80 : 0);
            plot(g, a.h, a.px < a.ayer ? '#ff8d78' : '#6fe0b0', 128, 80, 12);
            g.restore();
          });
          alt.needsUpdate = true;
        }
        {
          const g = boardT.g;
          g.fillStyle = '#f3ebdc';
          g.fillRect(0, 0, 420, 260);
          g.textAlign = 'left';
          g.fillStyle = '#2b1a15';
          g.font = '700 30px Nunito,sans-serif';
          g.fillText('Clientes', 20, 38);
          if (!E.cl.length) {
            g.font = '600 26px Nunito,sans-serif';
            g.fillStyle = '#7a6a5f';
            g.fillText('Aún no hay ninguno', 20, 96);
          }
          E.cl.forEach((c, i) => {
            const y = 58 + i * 49,
              v = hoy(E, c);
            g.fillStyle = '#2b1a15';
            g.font = '700 28px Nunito,sans-serif';
            g.fillText(ficha(c.k).n, 20, y + 29);
            g.fillStyle = '#d8ccb8';
            g.fillRect(140, y + 10, 150, 20);
            g.fillStyle = c.conf >= CONTENTO ? '#2f9f70' : c.conf < 30 ? '#c8474a' : '#d99a2f';
            g.fillRect(140, y + 10, (150 * c.conf) / 100, 20);
            g.fillStyle = v < 0 ? '#b8321f' : '#14805a';
            g.textAlign = 'right';
            g.fillText(pct(v), 405, y + 29);
            g.textAlign = 'left';
          });
          boardT.needsUpdate = true;
        }
        if (E.casa.tele) {
          const n = E.noticia,
            g = tvT.g,
            k = n ? n.txt : '';
          if (k !== tk) {
            tk = k;
            g.fillStyle = n ? (n.dir > 0 ? '#14583f' : '#7a2a2a') : '#243055';
            g.fillRect(0, 0, 170, 96);
            g.fillStyle = '#ffe9c4';
            g.font = '700 26px Nunito,sans-serif';
            g.textAlign = 'center';
            g.fillText(n ? MERCADOS[n.i].n : 'NOTICIAS', 85, 44);
            if (n) {
              g.font = '700 30px sans-serif';
              g.fillText(n.dir > 0 ? '▲' : '▼', 85, 74);
            }
            g.fillStyle = '#c8474a';
            g.fillRect(0, 82, 170, 14);
            tvT.needsUpdate = true;
          }
        }
        const H = Math.floor(minuto(E) / 60);
        if (H !== hora) {
          hora = H;
          const d = H >= 8 && H < 17;
          hemi.intensity = d ? 1.15 : 0.65;
          key.intensity = d ? 1.6 : 0.95;
          if (calm) pintaVentana(H, 0);
        }
        botOn = ['bot1', 'bot2'].map((b) => E.cl.some((c) => c.quien === b));
        bots.forEach((b, i) =>
          b.m.color.set(botOn[i] ? '#6fe0b0' : '#6b625c').multiplyScalar(botOn[i] ? 2.6 : 0.6),
        );
        socioOff = E.socio?.libre;
        const q = JSON.stringify([E.mej, E.casa, E.socio?.k, E.socio?.libre]);
        if (q !== key0) {
          key0 = q;
          const m = E.mej;
          sil = E.casa.silla;
          socioK = E.socio?.k || '';
          pal.m.visible = !!socioK && !socioOff;
          mon2.visible = tazon.visible = !!socioK;
          bots[1].g.visible = !!m.bot2;
          calor.visible = !!m.calor;
          cL.intensity = m.calor ? 2.6 : 0;
          sofa.visible = !!m.sofa;
          palet.visible = !m.sofa;
          router.visible = !!m.fibra;
          neon.visible = !!m.neon;
          carton.visible = !m.neon;
          nL.intensity = m.neon ? 3 : 0;
          tv.visible = !!E.casa.tele;
          cafe.visible = !!E.casa.cafe;
          R.shadowMap.needsUpdate = true;
        }
      },
    };
    pintaVentana(12, 0);
    requestAnimationFrame(frame);
    return api;
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.getElementById('no3d').hidden = false;
    return {
      at: [-999, 0],
      atSocio: [-999, 0],
      atBots: [-999, 0],
      focus() {},
      mood() {},
      boost() {},
      visita() {},
      end() {},
      draw() {},
    };
  }
})();
