// ESCENA COMÚN: todo lo que comparten las cinco fases para dibujar en 3D.
// Cada fase llama a Escena.crea(), coloca sus objetos con las piezas que recibe y llama a inicia().
const Escena = {
  crea(canvas) {
    const cv = canvas,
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
            Dibujos.pon(t.g, typeof L === 'function' ? L() : L);
            t.needsUpdate = true;
          },
        };
        sprites.push(o);
        return o;
      };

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
      'uniform sampler2D b;uniform sampler2D b2;uniform float k;void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.4+texture2D(b2,v).rgb*.45;c=mix(c,1.-exp(-c*1.25),.6);float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.12),0.);c*=mix(vec3(.93,.97,1.1),vec3(1.05,1.,.94),smoothstep(0.,.45,l));vec2 p=v-.5;c*=(1.-dot(p,p)*.75)*k;c=mix(12.92*c,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(vec3(.0031308),c));gl_FragColor=vec4(c,1.);}',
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

    // Cámara isométrica: se gira arrastrando y se acerca con enfoca()
    const V = new T.Vector3(),
      tocables = {},
      puntos = {},
      zonas = {};
    // altura: cuánto mira desde arriba. giro: ángulo inicial
    let op = { altura: 14, ancho: 6.9, y: 1.95, yMovil: 2.5, z: -0.2, cada() {} },
      foco = null,
      yaw = Math.PI / 4,
      yawT = yaw,
      ys = 0,
      zoom = 1,
      cx = 0,
      cy = 1.6,
      cz = -0.2,
      zz = 0,
      apagado = 0,
      dim = 1,
      viva = true,
      inicio = 0,
      arrastre = null,
      down = [0, 0],
      pide = 0;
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
    const enPantalla = ([x, y, z]) => {
      V.set(x, y, z).project(cam);
      return [((V.x + 1) / 2) * cv.clientWidth, ((1 - V.y) / 2) * cv.clientHeight];
    };
    cv.onpointerdown = (e) => {
      down = [e.clientX, e.clientY];
      arrastre = { x: e.clientX, y: yawT };
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (arrastre) yawT = Math.max(0.35, Math.min(1.22, arrastre.y - (e.clientX - arrastre.x) * 0.005));
    };
    cv.onpointercancel = () => (arrastre = null);
    // Un toque sin arrastrar busca el objeto más cercano de los que se pueden tocar
    cv.onpointerup = (e) => {
      arrastre = null;
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
      const b = cv.getBoundingClientRect(),
        x = e.clientX - b.left,
        y = e.clientY - b.top;
      let mejor = null,
        d = 1e9;
      for (const [n, [p, r]] of Object.entries(tocables)) {
        const q = enPantalla(p),
          k = Math.hypot(q[0] - x, q[1] - y);
        if (k < r && k < d) {
          d = k;
          mejor = n;
        }
      }
      // Un objeto grande puede tener varios puntos: 'mesa', 'mesa~1', 'mesa~2'…
      if (mejor) esc.alTocar?.(mejor.split('~')[0], x, y);
    };
    function frame(now) {
      if (!viva) return;
      pide = requestAnimationFrame(frame);
      if (now - inicio < 30 || !zz || document.hidden) return;
      const dt = Math.min(0.1, (now - inicio) / 1000);
      inicio = now;
      const t = now / 1000,
        k = calm ? 1 : 1 - Math.exp(-dt * 4);
      const f = foco || { x: 0, y: zz < 1.15 ? op.yMovil : op.y, z: op.z, zoom: 1 };
      yaw += (yawT - yaw) * k;
      zoom += (f.zoom - zoom) * k * 0.6;
      cx += (f.x - cx) * k * 0.6;
      cy += (f.y - cy) * k * 0.6;
      cz += (f.z - cz) * k * 0.6;
      const HW =
        (zz < 1.15 ? op.anchoMovil || op.ancho : Math.max(op.ancho, (op.alto || op.ancho) * zz)) * zoom;
      cam.left = -HW;
      cam.right = HW;
      cam.top = HW / zz;
      cam.bottom = -HW / zz;
      cam.position.set(cx + Math.sin(yaw) * 20, cy + op.altura, cz + Math.cos(yaw) * 20);
      cam.lookAt(cx, cy, cz);
      cam.updateProjectionMatrix();
      for (const s of sprites) s.m.rotation.y = yaw;
      if (Math.abs(yaw - ys) > 0.03) {
        ys = yaw;
        R.shadowMap.needsUpdate = true;
      }
      dim += ((apagado ? 0.32 : 1) - dim) * (calm ? 1 : 1 - Math.exp(-dt * 1.1));
      mF.uniforms.k.value = dim;
      op.cada(t, dt);
      paint();
      for (const n in zonas) puntos[n] = enPantalla(zonas[n]);
      esc.alPintar?.();
    }
    // Libera la memoria de la tarjeta gráfica al salir de la fase
    function libera() {
      if (!viva) return;
      viva = false;
      cancelAnimationFrame(pide);
      ro.disconnect();
      sc.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material || [])) {
          m.map?.dispose();
          m.emissiveMap?.dispose();
          m.dispose();
        }
      });
      for (const r of [r0, a1, a2, c1, c2]) r.dispose();
      for (const m of [mB, mG, mF]) m.dispose();
      R.dispose();
      R.forceContextLoss();
    }
    addEventListener('pagehide', (e) => {
      if (!e.persisted) libera();
    });
    // Luz principal cálida con sombras y luz ambiente; cada fase añade las suyas
    const luces = () => {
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
      return { hemi, key };
    };
    const luz = (c, i, d, x, y, z) => {
      const l = new T.PointLight(c, i, d, 2);
      l.position.set(x, y, z);
      sc.add(l);
      return l;
    };
    // Mancha suave de contacto: los muebles y las personas dejan de flotar
    let texMancha;
    const mancha = (w, d, x, y, z, p = sc, fuerza = 0.55) => {
      texMancha ??= tex(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
        r.addColorStop(0, 'rgba(0,0,0,1)');
        r.addColorStop(0.55, 'rgba(0,0,0,.55)');
        r.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      });
      const m = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map: texMancha,
          color: 0,
          transparent: true,
          opacity: fuerza,
          depthWrite: false,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y + 0.035, z);
      p.add(m);
      return m;
    };
    const sombras = () => {
      R.shadowMap.needsUpdate = true;
    };
    // Dibuja la curva de un precio dentro de una pantalla
    const curva = (g, h, c, w = 256, H = 160, top = 44) => {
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
    const esc = {
      T,
      sc,
      calm,
      mat,
      lit,
      add,
      box,
      rb,
      cyl,
      ball,
      grp,
      tex,
      pane,
      poster,
      sprite,
      luces,
      luz,
      sombras,
      mancha,
      curva,
      libera,
      puntos,
      inicia(o) {
        op = { ...op, ...o };
        if (o.giro) yaw = yawT = o.giro;
        Object.assign(tocables, o.tocables || {});
        Object.assign(zonas, o.zonas || {});
        sombras();
        pide = requestAnimationFrame(frame);
        return esc;
      },
      enfoca(f) {
        foco = f || null;
      },
      apaga(v) {
        apagado = v;
      },
    };
    return esc;
  },
};
