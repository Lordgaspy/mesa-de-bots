// ESCENA: la habitación en 3D, las luces y el brillo.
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

    // Suelo y paredes
    const wood = tex(512, 512, (g) => {
      const q = [143, 92, 60];
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 5; j++) {
          const k = (((i * 7 + j * 13) % 9) - 4) * 5;
          g.fillStyle = `rgb(${q[0] + k},${q[1] + k * 0.8},${q[2] + k * 0.6})`;
          const x = j * 140 - ((i * 53) % 140);
          g.fillRect(x, i * 32, 140, 32);
          g.fillStyle = 'rgba(50,25,12,.55)';
          g.fillRect(x, i * 32, 1.5, 32);
          for (let n = 0; n < 5; n++) {
            g.fillStyle = 'rgba(70,36,18,.16)';
            g.fillRect(x + 10 + ((n * 23) % 100), i * 32 + 5 + n * 5, 38, 1.5);
          }
        }
      for (let i = 0; i < 16; i++) {
        g.fillStyle = 'rgba(50,25,12,.6)';
        g.fillRect(0, i * 32, 512, 1.5);
      }
    });
    box(10.4, 0.2, 8.4, new T.MeshLambertMaterial({ map: wood }), 0, -0.2, 0);
    box(10.7, 0.35, 8.7, '#2c1f22', 0, -0.55, 0);
    const paper = (a, b) =>
      tex(512, 256, (g) => {
        g.fillStyle = a;
        g.fillRect(0, 0, 512, 256);
        g.fillStyle = b;
        for (let i = 0; i < 26; i++)
          for (let j = 0; j < 13; j++) {
            g.fillRect(i * 20 + (j % 2) * 10, j * 20 + 6, 2, 5);
            g.fillRect(i * 20 + (j % 2) * 10 - 1.5, j * 20 + 7.5, 5, 2);
          }
      });
    box(10.6, 4.9, 0.18, new T.MeshLambertMaterial({ map: paper('#41476b', '#4d5480') }), -0.1, 0, -4.18);
    box(0.18, 4.9, 8.4, new T.MeshLambertMaterial({ map: paper('#383d5e', '#444a70') }), -5.18, 0, 0);
    box(10.8, 0.1, 0.3, '#c79a6c', 0, 4.9, -4.2);
    box(0.3, 0.1, 8.55, '#c79a6c', -5.2, 4.9, 0.05);
    // Zócalo de madera con molduras
    box(10.3, 1.05, 0.07, '#6a4630', 0, 0, -4.06);
    box(0.07, 1.05, 8.2, '#5c3c29', -5.06, 0, 0);
    box(10.3, 0.08, 0.13, '#a87549', 0, 1.05, -4.04);
    box(0.13, 0.08, 8.2, '#a87549', -5.04, 1.05, 0);
    for (let i = 0; i < 14; i++) box(0.03, 0.95, 0.02, '#4b301f', -4.8 + i * 0.74, 0.05, -4.02);
    for (let i = 0; i < 11; i++) box(0.02, 0.95, 0.03, '#432a1b', -5.02, 0.05, -3.6 + i * 0.74);
    // Guirnalda de bombillas: las que más brillan de noche
    for (let i = 0; i < 19; i++) {
      const x = -4.7 + i * 0.52,
        y = 4.5 - Math.abs(Math.sin(i * 0.63)) * 0.3;
      ball(0.055, lit(['#ffb84d', '#ff8f5a', '#ffd98a'][i % 3], 2.6), x, y, -3.98).castShadow = false;
      if (i < 18) {
        const y2 = 4.5 - Math.abs(Math.sin((i + 1) * 0.63)) * 0.3,
          c = box(0.54, 0.015, 0.015, '#1d1216', x + 0.26, (y + y2) / 2 + 0.05, -4.02);
        c.rotation.z = Math.atan2(y2 - y, 0.52);
      }
    }
    // Ventana con ciudad; el cielo cambia con la hora
    const winT = tex(144, 108, () => {}, 1),
      sky = (h) => {
        const g = winT.g,
          d = h >= 8 && h < 18,
          e = (h >= 18 && h < 21) || (h >= 6 && h < 8),
          S = d
            ? ['#6aa5cc', '#8fc0d8', '#c4dfe0']
            : e
              ? ['#7a4a7c', '#d9776a', '#ffc07a']
              : ['#0e1533', '#182250', '#2c3a74'];
        S.forEach((c, i) => {
          g.fillStyle = c;
          g.fillRect(0, i * 30, 144, 60);
        });
        if (!d && !e) {
          g.fillStyle = '#fff3cf';
          g.beginPath();
          g.arc(108, 20, 9, 0, 7);
          g.fill();
          g.fillStyle = S[0];
          g.beginPath();
          g.arc(104, 17, 8, 0, 7);
          g.fill();
          g.fillStyle = '#cfd8ff';
          for (let i = 0; i < 30; i++) g.fillRect((i * 47) % 142, (i * 19) % 55, 1, 1);
        }
        for (let L = 0; L < 2; L++)
          for (let i = 0; i < 14; i++) {
            const H = (L ? 18 : 34) + ((i * (L ? 37 : 29)) % (L ? 30 : 34)),
              X = i * 11 - (L ? 4 : 0);
            g.fillStyle = d
              ? ['#86a8bd', '#5d8199'][L]
              : e
                ? ['#94536a', '#5f3550'][L]
                : ['#1b2552', '#0b1029'][L];
            g.fillRect(X, 108 - H, 10, H);
            g.fillStyle = d ? '#a9c5d2' : '#ffce73';
            for (let y = 0; y < H - 5; y += 4)
              for (let x = 0; x < 4; x++)
                if ((i * 7 + y * 3 + x * 5 + L) % (d ? 7 : 5) === 0)
                  g.fillRect(X + 1 + x * 2, 108 - H + 3 + y, 1, 2);
          }
        winT.needsUpdate = true;
      };
    pane(2.7, 2.05, winT, -5.04, 3.1, -1.7, Math.PI / 2, sc, 1.15);
    const fr = '#e9d3b0';
    for (const y of [2.02, 4.1]) box(0.16, 0.1, 3, fr, -5, y, -1.7);
    for (const z of [-3.1, -1.7, -0.3]) box(0.12, 2.1, 0.09, fr, -5, 2.05, z);
    box(0.1, 0.06, 2.8, fr, -5, 3.12, -1.7);
    rb(0.5, 0.1, 3.2, 0.04, fr, -4.86, 1.95, -1.7);
    cyl(0.03, 0.03, 4, '#3a2a22', -4.8, 2.3, -1.7).rotation.x = Math.PI / 2;
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++)
        cyl(
          0.09,
          0.11,
          2.35,
          k % 2 ? '#a8383a' : '#c8474a',
          -4.8 + (k % 2) * 0.05,
          1.9,
          -1.7 + s * (1.45 + k * 0.11),
          sc,
          10,
        );
    cyl(0.11, 0.08, 0.16, '#d9743f', -4.8, 2.05, -2.2);
    for (let i = 0; i < 5; i++) {
      const l = ball(
        0.09,
        '#5da35c',
        -4.8 + Math.cos(i * 1.3) * 0.1,
        2.32 + (i % 2) * 0.08,
        -2.2 + Math.sin(i * 1.3) * 0.1,
      );
      l.scale.y = 1.8;
    }
    // Cama: la sencilla y la grande comparten piezas
    const bed = (w, x, big) => {
      const g = grp(x, 0, 0);
      rb(w + 0.2, 0.4, 4, 0.06, big ? '#4b2f24' : '#6d452d', 0, 0.1, -1.9, g);
      if (big) {
        rb(w + 0.35, 2.1, 0.3, 0.14, '#b9545a', 0, 0, -3.88, g);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 2; j++)
            ball(0.045, '#f3d08a', -w / 2 + 0.4 + (i * (w - 0.8)) / 3, 1.35 + j * 0.4, -3.71, g);
      } else rb(w + 0.3, 1.5, 0.2, 0.08, '#7f5336', 0, 0, -3.9, g);
      for (const k of [-1, 1]) box(0.14, 0.15, 0.14, '#4b301f', k * (w / 2 - 0.1), 0, -0.05, g);
      rb(w, 0.4 + (big ? 0.12 : 0), 3.75, 0.14, '#efe6da', 0, 0.42, -1.95, g);
      const h = big ? 0.1 : 0;
      rb(w + 0.19, 0.3, 2.5, 0.14, big ? '#6f5a9c' : '#2c7f7e', 0, 0.62 + h, -1.25, g);
      rb(w + 0.21, 0.32, 0.5, 0.14, '#f3d08a', 0, 0.63 + h, -2.5, g);
      for (let i = 0; i < 3; i++)
        box(w + 0.21, 0.012, 0.06, big ? '#a892d6' : '#57b0a6', 0, 0.925 + h, -0.5 - i * 0.5, g).castShadow =
          false;
      if (big) {
        for (const k of [-0.68, 0.68])
          rb(1.2, 0.36, 0.7, 0.16, '#fff8ee', k, 0.92, -3.35, g).rotation.x = 0.2;
        rb(0.7, 0.34, 0.5, 0.15, '#e58a5b', -0.4, 0.98, -2.95, g);
        rb(0.6, 0.32, 0.5, 0.15, '#57b0a6', 0.4, 0.98, -2.95, g);
      } else {
        rb(1.25, 0.34, 0.7, 0.16, '#fff8ee', -0.2, 0.82, -3.4, g).rotation.x = 0.18;
        rb(0.7, 0.32, 0.55, 0.15, '#e58a5b', 0.6, 0.86, -3.1, g).rotation.y = 0.5;
      }
      return g;
    };
    const bed1 = bed(2.15, -3.75, 0),
      bed2 = bed(2.75, -3.52, 1);
    bed2.visible = false;
    const gato = sprite(22, 13, 0.046, -3.45, 0.9, -0.55);
    // Mesilla, lámpara y reloj: se apartan si la cama es grande
    const ns = grp();
    rb(0.95, 0.95, 0.8, 0.05, '#7f5336', -1.95, 0, -3.55, ns);
    box(0.75, 0.02, 0.02, '#4b301f', -1.95, 0.5, -3.14, ns);
    ball(0.04, '#f3d08a', -1.95, 0.7, -3.12, ns);
    ball(0.04, '#f3d08a', -1.95, 0.28, -3.12, ns);
    cyl(0.16, 0.2, 0.08, '#3a2a26', -2.1, 0.95, -3.65, ns);
    cyl(0.035, 0.035, 0.4, '#c79a6c', -2.1, 1, -3.65, ns);
    cyl(0.2, 0.36, 0.46, lit('#ffc978', 1.7), -2.1, 1.35, -3.65, ns).castShadow = false;
    rb(0.42, 0.2, 0.18, 0.04, '#1d1719', -1.68, 0.95, -3.35, ns);
    const clkT = tex(64, 28, () => {}, 1);
    pane(0.36, 0.15, clkT, -1.68, 1.05, -3.255, 0, ns, 1.8);
    // Estanterías: la de siempre y la grande, con luz propia
    const C = ['#c8474a', '#f0c46a', '#2c7f7e', '#e58a5b', '#7fa6c9', '#efe0c6', '#6f5a9c'];
    const shelf = (w, h, z, per, big) => {
      const g = grp(-4.65, 0, z),
        L = [],
        d = w / 2;
      for (const k of big ? [-d, 0, d] : [-d, d])
        rb(0.75, h, 0.1, 0.03, big ? '#3f2a24' : '#6d452d', 0, 0, k, g);
      for (let i = 0; i < 4; i++) {
        box(0.72, 0.08, w, big ? '#5a3a2c' : '#7f5336', 0, i * 1.08 + 0.02, 0, g);
        if (big && i < 3)
          box(0.02, 0.03, w - 0.2, lit('#ffb45e', 2), 0.3, i * 1.08 + 1.03, 0, g).castShadow = false;
      }
      box(0.04, h - 0.1, w, '#4f3122', -0.35, 0, 0, g);
      if (big) rb(0.85, 0.12, w + 0.15, 0.04, '#3f2a24', 0, h, 0, g);
      for (let s = 2; s >= 0; s--)
        for (let i = 0; i < per; i++) {
          const q = 0.5 + ((i * 7) % 5) * 0.07,
            m = rb(
              0.42,
              q,
              0.13,
              0.02,
              C[(i * 5 + s * 2) % 7],
              0.05,
              s * 1.08 + 0.1,
              -d + 0.17 + i * ((w - 0.3) / per),
              g,
            );
          if (i % 5 === 4 && !big) m.rotation.x = 0.14;
          m.visible = false;
          L.push(m);
        }
      const y = h - 0.04 + (big ? 0.12 : 0);
      cyl(0.2, 0.15, 0.3, '#d9743f', 0.02, y, 0.65, g);
      for (let i = 0; i < 7; i++) {
        const l = ball(
          0.12,
          i % 2 ? '#4f9454' : '#6fb865',
          0.02 + Math.cos(i) * 0.17,
          y + 0.44 + (i % 3) * 0.12,
          0.65 + Math.sin(i) * 0.17,
          g,
        );
        l.scale.set(0.7, 1.7, 0.7);
        l.rotation.z = Math.cos(i) * 0.5;
      }
      rb(0.3, 0.36, 0.4, 0.05, '#f3d08a', 0, y, -0.6, g);
      cyl(0.13, 0.08, 0.2, lit('#ffd060', 0.8), 0, y + 0.5, -0.6, g);
      cyl(0.03, 0.03, 0.14, '#c79a6c', 0, y + 0.36, -0.6, g);
      g.visible = !big;
      return { g, L };
    };
    const sh1 = shelf(2.3, 3.4, 2.1, 12, 0),
      sh2 = shelf(2.85, 3.6, 1.84, 15, 1);
    // Carteles y balda
    const cartel = poster(
      1,
      1.35,
      tex(80, 108, (g) => {
        g.fillStyle = '#f4e3c8';
        g.fillRect(0, 0, 80, 108);
        g.fillStyle = '#e58a5b';
        g.beginPath();
        g.arc(40, 42, 25, 0, 7);
        g.fill();
        g.fillStyle = '#c8474a';
        for (let i = 0; i < 5; i++) g.fillRect(12, 46 + i * 6, 56, 3);
        g.fillStyle = '#2c4f6b';
        g.beginPath();
        g.moveTo(6, 78);
        g.lineTo(28, 50);
        g.lineTo(44, 68);
        g.lineTo(56, 56);
        g.lineTo(76, 78);
        g.fill();
        g.fillStyle = '#2b1a15';
        g.fillRect(8, 88, 64, 5);
        g.fillRect(8, 97, 40, 4);
      }),
      -2.85,
      3.25,
      -4.07,
    );
    const tvT = tex(170, 96, () => {}),
      tv = grp(-3.05, 0, -4);
    rb(1.8, 1.06, 0.09, 0.03, '#171317', 0, 2.95, 0, tv);
    pane(1.68, 0.94, tvT, 0, 3.48, 0.055, 0, tv, 1.5);
    tv.visible = false;
    poster(
      0.75,
      0.95,
      tex(60, 76, (g) => {
        g.fillStyle = '#1f2b3f';
        g.fillRect(0, 0, 60, 76);
        g.strokeStyle = '#ffcb66';
        g.lineWidth = 3;
        g.beginPath();
        [
          [6, 56],
          [18, 42],
          [28, 48],
          [40, 26],
          [54, 14],
        ].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
        g.stroke();
        g.fillStyle = '#f4e3c8';
        g.fillRect(6, 64, 48, 4);
      }),
      -1.65,
      3.4,
      -4.07,
    );
    box(1.35, 0.07, 0.36, '#8d5d3a', -0.35, 2.75, -3.9);
    rb(0.16, 0.4, 0.26, 0.02, '#c8474a', -0.82, 2.82, -3.9);
    rb(0.14, 0.46, 0.26, 0.02, '#2c7f7e', -0.65, 2.82, -3.9);
    rb(0.14, 0.36, 0.26, 0.02, '#f0c46a', -0.49, 2.82, -3.9);
    cyl(0.09, 0.07, 0.14, '#efe0c6', -0.1, 2.82, -3.88);
    for (let i = 0; i < 6; i++) {
      const l = ball(0.07, '#5da35c', -0.1 + Math.cos(i) * 0.12, 2.92 - i * 0.07, -3.78 + Math.sin(i) * 0.04);
      l.scale.y = 1.4;
    }
    // Guitarra
    {
      const g = grp(-4.55, 0, 3.75);
      g.rotation.set(-0.12, 0.9, 0);
      const a = cyl(0.42, 0.42, 0.16, '#c9743a', 0, 0.42, 0, g, 24);
      a.rotation.x = Math.PI / 2;
      const b = cyl(0.32, 0.32, 0.16, '#c9743a', 0, 0.98, 0, g, 24);
      b.rotation.x = Math.PI / 2;
      const c = cyl(0.13, 0.13, 0.18, '#2b1a15', 0, 0.75, 0, g);
      c.rotation.x = Math.PI / 2;
      box(0.1, 1.25, 0.07, '#4b301f', 0, 1.25, 0.04, g);
      rb(0.18, 0.3, 0.07, 0.02, '#2b1a15', 0, 2.45, 0.04, g);
    }
    // Alfombra redondeada y cosas por el suelo
    const rug = tex(256, 184, (g) => {
      g.fillStyle = '#8e2f38';
      g.fillRect(0, 0, 256, 184);
      g.strokeStyle = '#f0c46a';
      g.lineWidth = 5;
      g.strokeRect(12, 12, 232, 160);
      g.lineWidth = 2;
      g.strokeRect(22, 22, 212, 140);
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 4; j++) {
          g.save();
          g.translate(50 + i * 26, 44 + j * 32);
          g.rotate(Math.PI / 4);
          g.fillStyle = (i + j) % 2 ? '#e58a5b' : '#2c7f7e';
          g.fillRect(-6, -6, 12, 12);
          g.fillStyle = '#f4e3c8';
          g.fillRect(-2, -2, 4, 4);
          g.restore();
        }
    });
    box(5, 0.04, 3.6, new T.MeshLambertMaterial({ map: rug }), 1.2, 0, 0.95).castShadow = false;
    for (let i = 0; i < 24; i++)
      for (const x of [-1.36, 3.76])
        box(0.12, 0.02, 0.04, '#f3d9a6', x, 0.01, -0.75 + i * 0.148).castShadow = false;
    {
      const g = grp(3.9, 0, 2.9);
      g.rotation.y = 0.35;
      rb(1.15, 0.08, 1.15, 0.02, '#d8b489', 0, 0, 0, g);
      cyl(0.48, 0.48, 0.05, '#e6a14a', 0, 0.08, 0, g, 24);
      cyl(0.42, 0.42, 0.02, '#f7cf6d', 0, 0.125, 0, g, 24);
      for (const [x, z] of [
        [-0.2, -0.12],
        [0.18, 0.05],
        [-0.05, 0.22],
        [0.1, -0.25],
      ])
        cyl(0.07, 0.07, 0.02, '#c8474a', x, 0.14, z, g, 10);
      rb(1.15, 1.1, 0.06, 0.02, '#e5c499', 0, 0.02, -0.62, g).rotation.x = -0.35;
    }
    rb(0.8, 0.9, 0.5, 0.16, '#2c7f7e', -2.2, 0, 3.1);
    rb(0.55, 0.42, 0.16, 0.07, '#236463', -2.2, 0.1, 3.4);
    box(0.5, 0.03, 0.02, '#f0c46a', -2.2, 0.62, 3.36);
    {
      const b = ball(0.32, '#f4ead9', -0.75, 0.32, 3.05);
      for (let i = 0; i < 7; i++) {
        const a = ball(0.085, '#2b2426', 0, 0, 0, b);
        a.position.setFromSphericalCoords(0.265, i ? 1.15 : 0, i * 1.05);
        a.castShadow = false;
      }
    }
    for (const [x, z, r] of [
      [-1.75, -0.2, 0.3],
      [-1.4, 0, 0.15],
    ])
      rb(0.24, 0.14, 0.5, 0.07, '#e58a5b', x, 0, z, sc).rotation.y = r;
    // Mesa
    rb(4.5, 0.13, 1.5, 0.05, '#a8714a', 2.2, 1.36, -3.25);
    for (const x of [0.12, 4.28])
      for (const z of [-3.85, -2.65]) cyl(0.06, 0.045, 1.36, '#6d452d', x, 0, z, sc, 10);
    rb(0.95, 0.72, 1.2, 0.04, '#835639', 0.78, 0.62, -3.25);
    ball(0.04, '#f3d08a', 0.78, 1.1, -2.63);
    ball(0.04, '#f3d08a', 0.78, 0.8, -2.63);
    box(0.85, 0.015, 0.02, '#4b301f', 0.78, 0.96, -2.645);
    box(4.2, 0.03, 0.03, lit('#ff9d4d', 1.6), 2.2, 1.31, -3.97).castShadow = false;
    rb(1.15, 0.06, 0.36, 0.025, '#2b2428', 2.25, 1.49, -2.82);
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 10; i++)
        box(
          0.085,
          0.02,
          0.075,
          (i * r) % 7 === 3 ? '#e58a5b' : '#d9cfc6',
          1.77 + i * 0.105,
          1.545,
          -2.92 + r * 0.095,
        ).castShadow = false;
    box(0.5, 0.01, 0.42, '#39456f', 3.15, 1.49, -2.82);
    rb(0.15, 0.07, 0.24, 0.03, '#e9dfd0', 3.15, 1.495, -2.82);
    cyl(0.1, 0.09, 0.24, '#c8474a', 0.42, 1.49, -2.8);
    cyl(0.08, 0.08, 0.01, '#3a2015', 0.42, 1.73, -2.8);
    for (let i = 0; i < 3; i++)
      box(
        0.36,
        0.012,
        0.48,
        ['#f4ead9', '#e8dcc6', '#fffaf0'][i],
        1.22 + i * 0.02,
        1.49 + i * 0.013,
        -2.78,
      ).rotation.y = i * 0.18 - 0.2;
    cyl(0.06, 0.06, 0.2, '#2c7f7e', 3.62, 1.49, -3.45);
    const phone = rb(0.2, 0.04, 0.36, 0.015, '#1d1719', 3.62, 1.49, -2.75),
      phG = pane(
        0.16,
        0.3,
        tex(
          8,
          16,
          (g) => {
            g.fillStyle = '#7fe8c4';
            g.fillRect(0, 0, 8, 16);
            g.fillStyle = '#12372c';
            g.fillRect(1, 3, 6, 2);
            g.fillRect(1, 7, 4, 2);
          },
          1,
        ),
        3.62,
        1.535,
        -2.75,
        0,
        sc,
        2,
      );
    phG.rotation.x = -Math.PI / 2;
    phG.visible = false;
    const chart = tex(256, 160, () => {}),
      alt = tex(256, 160, () => {}),
      mons = [];
    {
      const g = grp(2.25, 1.49, -3.5);
      rb(0.75, 0.1, 0.5, 0.04, '#a99a86', 0, 0, 0, g);
      rb(1.62, 1.2, 0.4, 0.1, '#cbbca3', 0, 0.1, 0, g);
      rb(1.2, 0.9, 0.5, 0.16, '#b5a68f', 0, 0.2, -0.25, g);
      box(1.38, 0.92, 0.02, '#1a1216', 0, 0.28, 0.2, g);
      pane(1.28, 0.82, chart, 0, 0.74, 0.215, 0, g, 1.35);
      ball(0.025, lit('#6fe0b0', 3), 0.65, 0.2, 0.2, g);
    }
    for (const [x, r] of [
      [3.78, -0.42],
      [0.78, 0.42],
    ]) {
      const g = grp(x, 1.49, -3.42);
      g.rotation.y = r;
      cyl(0.2, 0.24, 0.04, '#241c1f', 0, 0, 0, g);
      cyl(0.035, 0.035, 0.4, '#241c1f', 0, 0, -0.05, g);
      rb(1.35, 0.85, 0.07, 0.03, '#241c1f', 0, 0.3, 0, g);
      pane(1.27, 0.77, alt, 0, 0.725, 0.04, 0, g, 1.35);
      g.visible = false;
      mons.push(g);
    }
    const pcs = [0, 1, 2, 3].map((i) => {
      const g = grp(4.75, 0, -3.25);
      g.visible = false;
      if (!i) {
        rb(0.55, 1.2, 1, 0.05, '#cbbca3', 0, 0, 0, g);
        box(0.4, 0.05, 0.02, '#6b5d52', 0, 0.95, 0.5, g);
        box(0.4, 0.12, 0.02, '#a99a86', 0, 0.78, 0.5, g);
        ball(0.03, lit('#6fe0b0', 2.5), 0.15, 0.55, 0.5, g);
        return g;
      }
      const h = 1.2 + i * 0.15;
      rb(0.55 + i * 0.04, h, 1.05, 0.04, '#1d1719', 0, 0, 0, g);
      const c = ['', '#ff9d4d', '#ff6a4a', '#62e6cf'][i];
      for (let k = 0; k <= i; k++) {
        const r = add(new T.TorusGeometry(0.13, 0.022, 8, 22), lit(c, 2.4), 0, 0.22 + k * 0.33, 0.54, g);
        r.castShadow = false;
      }
      if (i > 1) {
        box(0.02, h - 0.3, 0.75, lit(c, 0.5), 0.3 + i * 0.02, 0.15, 0, g).castShadow = false;
      }
      if (i > 2)
        for (let k = 0; k < 4; k++)
          box(0.025, 0.05, 0.6, lit('#ffd98a', 1.8), 0.37, 0.3 + k * 0.28, 0, g).castShadow = false;
      return g;
    });
    // Flexo
    cyl(0.17, 0.19, 0.05, '#c8474a', 4.2, 1.49, -2.75);
    {
      const a = cyl(0.025, 0.025, 0.6, '#c8474a', 4.12, 1.52, -2.78);
      a.rotation.z = 0.28;
      const b = cyl(0.025, 0.025, 0.5, '#c8474a', 3.85, 2, -2.8);
      b.rotation.z = 1.15;
      const c = cyl(0.07, 0.19, 0.24, '#d8555a', 3.58, 2, -2.8);
      c.rotation.z = -0.35;
      ball(0.085, lit('#ffe2a8', 4), 3.56, 2, -2.8).castShadow = false;
    }
    // Pizarra, corcho y cartel del nivel
    const boardT = tex(400, 240, () => {}),
      board = grp(2.5, 0, -4.04);
    rb(2.5, 1.5, 0.07, 0.02, '#c79a6c', 0, 2.85, 0, board);
    pane(2.36, 1.36, boardT, 0, 3.6, 0.045, 0, board, 0.95);
    board.visible = false;
    const sign = grp(2.5, 0, -4.04);
    rb(2.9, 0.62, 0.08, 0.03, '#1d1216', 0, 3.3, 0, sign);
    const signT = tex(440, 80, () => {});
    pane(2.75, 0.5, signT, 0, 3.61, 0.05, 0, sign, 1.9);
    const paintSign = () => {
      const g = signT.g;
      g.fillStyle = '#1d1216';
      g.fillRect(0, 0, 440, 80);
      g.fillStyle = '#ffd08a';
      g.font = '600 50px "Pixelify Sans",Nunito,sans-serif';
      g.textAlign = 'center';
      g.fillText('TU HABITACIÓN', 220, 57);
      signT.needsUpdate = true;
    };
    paintSign();
    document.fonts
      ?.load('600 50px "Pixelify Sans"')
      .then(paintSign)
      .catch(() => {});
    // Robot de mesa
    const robo = grp(1.35, 1.49, -3.2),
      lampM = new T.MeshBasicMaterial();
    rb(0.26, 0.24, 0.22, 0.06, '#8fb6c9', 0, 0, 0, robo);
    const rh = grp(0, 0.27, 0, robo);
    rb(0.38, 0.28, 0.3, 0.08, '#b3d3e0', 0, 0, 0, rh);
    rb(0.28, 0.14, 0.02, 0.01, '#1d2a33', 0, 0.07, 0.15, rh);
    for (const x of [-0.07, 0.07]) ball(0.03, lampM, x, 0.14, 0.165, rh).castShadow = false;
    cyl(0.012, 0.012, 0.13, '#5d7f8e', 0, 0.28, 0, rh);
    ball(0.045, lampM, 0, 0.43, 0, rh).castShadow = false;
    robo.rotation.y = 0.4;
    robo.visible = false;
    // Personajes
    const hero = sprite(32, 46, 0.052, 2.28, 0, -1.85),
      pal = sprite(22, 41, 0.052, -0.95, 0, 0.25);
    pal.m.visible = false;
    // Motas de polvo
    {
      const n = 110,
        p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        p[i * 3] = ((i * 7.3) % 44) - 22;
        p[i * 3 + 1] = ((i * 3.7) % 30) - 15;
        p[i * 3 + 2] = ((i * 5.9) % 44) - 22;
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      const m = new T.Points(
        g,
        new T.PointsMaterial({
          color: '#ffb56e',
          size: 2.5,
          sizeAttenuation: false,
          transparent: true,
          opacity: 0.5,
        }),
      );
      m.position.set(-14, -11, -14);
      sc.add(m);
    }
    const cafM = grp(-3.3, 0, 3.5);
    rb(0.95, 0.85, 0.65, 0.04, '#7f5336', 0, 0, 0, cafM);
    ball(0.035, '#f3d08a', 0.25, 0.5, 0.34, cafM);
    rb(0.46, 0.62, 0.42, 0.06, '#c23b45', -0.12, 0.85, -0.02, cafM);
    rb(0.36, 0.12, 0.2, 0.03, '#1f1a20', -0.12, 1.28, 0.2, cafM);
    cyl(0.1, 0.09, 0.18, '#5a3322', -0.12, 0.88, 0.24, cafM);
    ball(0.025, lit('#ff8a5a', 4), 0.05, 1.4, 0.2, cafM);
    cyl(0.07, 0.06, 0.13, '#f4ead9', 0.3, 0.85, 0.1, cafM);
    cafM.visible = false;
    // Cajas de mudanza para el final
    const cajas = grp();
    [
      [-0.2, 1.6, 1.1, 0.85, 0.2],
      [1, 1.9, 0.9, 0.7, -0.15],
      [-0.1, 1.65, 0.8, 0.6, 0.5, 0.85],
      [2.1, 1.2, 1, 0.75, 0.1],
      [0.9, 0.5, 0.8, 0.6, -0.3],
    ].forEach(([x, z, w, h, q, y = 0]) => {
      const g = grp(x, y + 0.04, z, cajas);
      g.rotation.y = q;
      rb(w, h, w * 0.85, 0.02, '#c9965f', 0, 0, 0, g);
      box(w * 0.16, 0.01, w * 0.86, '#e9cf9e', 0, h, 0, g);
      box(w * 0.16, h * 0.4, 0.01, '#e9cf9e', 0, h * 0.6, w * 0.43, g);
      box(w * 0.3, h * 0.16, 0.01, '#7a5230', w * 0.22, h * 0.18, w * 0.43, g);
    });
    cajas.visible = false;
    // Luces
    const hemi = new T.HemisphereLight('#8f9be0', '#5a3222', 0.7);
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
    const nl = pl('#ff9a42', 3.1, 9, -1.9, 1.9, -3);
    const ml = pl('#ffc070', 2.4, 6, 2.25, 2.3, -2.5);
    pl('#ffb35e', 2, 5, 3.5, 1.95, -2.5);
    const wl = pl('#7f9be0', 3, 8, -4.2, 3.1, -1.7),
      pcL = pl('#ff8a4a', 0, 3.5, 4.4, 0.8, -2.2),
      shL = pl('#ffb45e', 0, 5, -3.6, 2, 1.8);
    pl('#ff9d5a', 1.6, 7, 1, 4, -3.2);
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
      blocked = 0,
      zz = 0,
      ring = 0;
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
      V.set(-3.45, 1.2, -0.55).project(cam);
      const x = ((V.x + 1) / 2) * b.width,
        y = ((1 - V.y) / 2) * b.height;
      if (Math.hypot(e.clientX - b.left - x, e.clientY - b.top - y) < 30) api.oncat?.(x, y);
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
      zoom += ((focus ? 0.42 : 1) - zoom) * k * 0.6;
      const tx = focus ? 2.1 : 0,
        ty = focus ? 1.9 : zz < 1.15 ? 2.5 : 1.95,
        tz = focus ? -2.8 : -0.2;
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
      if (mood) {
        hero.show(mood + sil, Pix.front(mood, sil));
        hero.m.position.y = 1.424 + (mood === 'win' && !calm ? Math.abs(Math.sin(t * 9)) * 0.14 : 0);
      } else {
        hero.show('b' + f + sil, Pix.back(f, sil));
        hero.m.position.y = 1.424;
      }
      gato.show('g' + (calm ? 0 : Math.floor(t * 0.8) % 2), Pix.cat(calm ? 0 : Math.floor(t * 0.8) % 2));
      if (palK) {
        const p = calm ? 0 : Math.floor(t * 1.6) % 2;
        pal.show(palK + p, Pix.stand(Pix.W[palK], p));
      }
      if (!calm) {
        rh.rotation.y = blocked ? 0 : Math.sin(t * 1.3) * 0.5;
        rh.position.y = blocked ? 0.2 : 0.27;
      }
      phG.visible = ring > 0 && (calm || Math.floor(t * 4) % 2 === 0);
      ring = Math.max(0, ring - dt);
      paint();
      V.set(2.28, 3, -1.85).project(cam);
      api.at = [((V.x + 1) / 2) * cv.clientWidth, ((1 - V.y) / 2) * cv.clientHeight];
      api.onframe?.();
    }
    let key0 = '',
      hr = -1,
      palK = '',
      ck = '',
      tk = null;
    const api = {
      at: [0, 0],
      focus: (v) => (focus = v),
      mood: (m, s = 2.2) => {
        mood = m;
        moodT = s;
      },
      boost: () => (boost = 0.5),
      ring: () => (ring = 6),
      end(v) {
        fin = v;
        cajas.visible = !!v;
        R.shadowMap.needsUpdate = true;
      },
      draw(S, sel) {
        const g = chart.g,
          a = S.a[sel],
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
        g.fillText(A[sel].n, 10, 30);
        const c = a.px / a.day - 1;
        g.textAlign = 'right';
        g.fillStyle = c < 0 ? '#ff8d78' : '#6fe0b0';
        g.fillText(pc(c), 246, 30);
        g.textAlign = 'left';
        plot(g, a.h, '#ffcb66');
        chart.needsUpdate = true;
        if (S.up.mon) {
          const g = alt.g;
          g.fillStyle = '#0f1a18';
          g.fillRect(0, 0, 256, 160);
          S.a.forEach((a, i) => {
            g.save();
            g.translate((i % 2) * 128, i >> 1 ? 80 : 0);
            plot(g, a.h, a.px < a.day ? '#ff8d78' : '#6fe0b0', 128, 80, 12);
            g.restore();
          });
          alt.needsUpdate = true;
        }
        if (S.up.piz) {
          const g = boardT.g;
          g.fillStyle = '#f3ebdc';
          g.fillRect(0, 0, 400, 240);
          g.font = '700 38px Nunito,sans-serif';
          S.a.forEach((a, i) => {
            g.fillStyle = '#2b1a15';
            g.fillText(A[i].n, 24, 54 + i * 54);
            g.fillStyle = ['#b8321f', '#6b5a50', '#14805a'][a.say + 1];
            g.fillText(['▼ baja', '= lateral', '▲ sube'][a.say + 1], 216, 54 + i * 54);
          });
          boardT.needsUpdate = true;
        }
        if (S.casa.tele) {
          const n = S.news,
            g = tvT.g,
            k = n ? n.txt : '';
          if (k !== tk) {
            tk = k;
            g.fillStyle = n ? (n.dir > 0 ? '#14583f' : '#7a2a2a') : '#243055';
            g.fillRect(0, 0, 170, 96);
            g.fillStyle = '#ffffff22';
            for (let i = 0; i < 6; i++) g.fillRect(i * 32 - 10, 0, 14, 96);
            g.fillStyle = '#ffe9c4';
            g.font = '700 26px Nunito,sans-serif';
            g.textAlign = 'center';
            g.fillText(n ? A[n.i].n : 'NOTICIAS', 85, 44);
            if (n) {
              g.font = '700 30px sans-serif';
              g.fillText(n.dir > 0 ? '▲' : '▼', 85, 74);
            }
            g.fillStyle = '#c8474a';
            g.fillRect(0, 82, 170, 14);
            g.textAlign = 'left';
            tvT.needsUpdate = true;
          }
        }
        const m = S.t % 1440,
          H = Math.floor(m / 60),
          hm = String(H).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        if (hm !== ck) {
          ck = hm;
          const g = clkT.g;
          g.fillStyle = '#1a0c0c';
          g.fillRect(0, 0, 64, 28);
          g.fillStyle = '#ff6a4a';
          g.font = '700 22px monospace';
          g.textAlign = 'center';
          g.fillText(hm, 32, 21);
          clkT.needsUpdate = true;
        }
        if (H !== hr) {
          hr = H;
          sky(H);
          const d = H >= 8 && H < 18;
          hemi.intensity = d ? 1.25 : 0.62;
          key.intensity = d ? 1.9 : 1.05;
          wl.color.set(d ? '#bcd9ff' : H < 21 && H > 17 ? '#ff9d75' : '#6f86d6');
          wl.intensity = d ? 2.2 : 3;
        }
        blocked = S.bot.blk || !S.bot.on;
        lampM.color
          .set(S.bot.blk ? '#ff5a44' : S.bot.on ? '#6fe0b0' : '#6b625c')
          .multiplyScalar(blocked && !S.bot.blk ? 0.6 : 2.6);
        const q = JSON.stringify(S.up) + S.bot.own + S.pal + JSON.stringify(S.casa);
        if (q !== key0) {
          key0 = q;
          mons.forEach((m, i) => (m.visible = S.up.mon > i));
          board.visible = !!S.up.piz;
          sign.visible = !S.up.piz;
          pcs.forEach((p, i) => (p.visible = i === S.up.pc));
          pcL.intensity = S.up.pc ? 1 + S.up.pc * 0.8 : 0;
          pcL.color.set(['#000000', '#ff9d4d', '#ff6a4a', '#62e6cf'][S.up.pc]);
          robo.visible = !!S.bot.own;
          const c = S.casa;
          sil = c.silla;
          cafM.visible = !!c.cafe;
          bed1.visible = !c.cama;
          bed2.visible = !!c.cama;
          ns.position.x = c.cama ? 0.42 : 0;
          nl.position.x = -1.9 + (c.cama ? 0.42 : 0);
          sh1.g.visible = !c.lib;
          sh2.g.visible = !!c.lib;
          shL.intensity = c.lib ? 1.6 : 0;
          for (const h of [sh1, sh2]) h.L.forEach((b, i) => (b.visible = i < 5 + S.up.pod * 2));
          tv.visible = !!c.tele;
          cartel.visible = !c.tele;
          palK = ['', 'leo', 'sara'][S.pal] || '';
          pal.m.visible = !!palK;
          ml.intensity = 2.4 + S.up.mon * 0.4;
          R.shadowMap.needsUpdate = true;
        }
      },
    };
    requestAnimationFrame(frame);
    return api;
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.getElementById('no3d').hidden = false;
    return { at: [-999, 0], focus() {}, mood() {}, boost() {}, ring() {}, draw() {} };
  }
})();
