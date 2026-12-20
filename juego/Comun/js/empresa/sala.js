// SALA: la base de las escenas de la empresa (fases 2 a 5).
// Pone lo que se repite (personajes, pantallas, visitas, luces según la hora) y cada fase coloca su decorado.
// Solo lee el estado para dibujarlo: no decide nada del juego.
function creaSala(decora) {
  const nada = () => {};
  const vacia = {
    puntos: {},
    animo: nada,
    visita: nada,
    mudanza: nada,
    acerca: nada,
    enfoca: nada,
    teclea: nada,
    pinta: nada,
  };
  try {
    return montaSala(decora);
  } catch (error) {
    console.warn('Sin 3D:', error.message);
    document.getElementById('no3d').hidden = false;
    return vacia;
  }
}

function montaSala(decora) {
  const esc = Escena.crea(document.getElementById('cv'));
  const { T, sc, calm, tex, box, rb, cyl, ball, grp, pane, curva } = esc;
  const C = Motor.consulta;
  const SUBE = '#6fe0b0';
  const BAJA = '#ff8d78';
  const porciento = (x) =>
    `${x < 0 ? '−' : '+'}${Math.abs(x * 100)
      .toFixed(1)
      .replace('.', ',')} %`;

  // ---------- Pantallas ----------
  const pantallas = {
    grafico: tex(256, 160, nadaDibuja),
    rejilla: tex(256, 160, nadaDibuja),
    pizarra: tex(420, 260, nadaDibuja),
    noticia: tex(170, 96, nadaDibuja),
    ticker: tex(1024, 64, nadaDibuja),
  };
  function nadaDibuja() {}
  function pintaGrafico(e, mercado) {
    const t = pantallas.grafico;
    const g = t.g;
    const m = e.mercados[mercado];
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
    g.textAlign = 'left';
    g.fillText(MERCADOS[mercado].nombre, 10, 30);
    const r = m.precio / m.cierre - 1;
    g.textAlign = 'right';
    g.fillStyle = r < 0 ? BAJA : SUBE;
    g.fillText(porciento(r), 246, 30);
    curva(g, m.historial, '#ffcb66');
    t.needsUpdate = true;
  }
  function pintaRejilla(e) {
    const t = pantallas.rejilla;
    const g = t.g;
    g.fillStyle = '#0f1a18';
    g.fillRect(0, 0, 256, 160);
    Object.values(e.mercados)
      .slice(0, 4)
      .forEach((m, i) => {
        g.save();
        g.translate((i % 2) * 128, i >> 1 ? 80 : 0);
        curva(g, m.historial, m.precio < m.cierre ? BAJA : SUBE, 128, 80, 12);
        g.restore();
      });
    t.needsUpdate = true;
  }
  function pintaPizarra(e) {
    const t = pantallas.pizarra;
    const g = t.g;
    const filas = e.cuentas.slice(0, 5);
    g.fillStyle = '#f3ebdc';
    g.fillRect(0, 0, 420, 260);
    g.textAlign = 'left';
    g.fillStyle = '#2b1a15';
    g.font = '700 28px Nunito,sans-serif';
    g.fillText(e.fase >= 4 ? 'Cuentas' : 'Clientes', 20, 36);
    if (!filas.length) {
      g.fillStyle = '#7a6a5f';
      g.fillText('Aún no hay ninguno', 20, 96);
    }
    filas.forEach((c, i) => {
      const y = 52 + i * 40;
      const r = C.hoy(e, c);
      const nombre = ficha(c.id).nombre.split(' ').pop();
      g.fillStyle = '#2b1a15';
      g.font = '700 24px Nunito,sans-serif';
      g.fillText(nombre, 20, y + 26);
      g.fillStyle = '#d8ccb8';
      g.fillRect(170, y + 8, 120, 18);
      g.fillStyle = c.confianza >= Motor.CONTENTO ? '#2f9f70' : c.confianza < 30 ? '#c8474a' : '#d99a2f';
      g.fillRect(170, y + 8, 1.2 * c.confianza, 18);
      g.fillStyle = r < 0 ? '#b8321f' : '#14805a';
      g.textAlign = 'right';
      g.fillText(porciento(r), 405, y + 26);
      g.textAlign = 'left';
    });
    t.needsUpdate = true;
  }
  let noticiaPintada = null;
  function pintaNoticia(e) {
    const n = e.noticia;
    const clave = `${n?.texto}${e.crisis ? 1 : 0}`;
    if (clave === noticiaPintada) return;
    noticiaPintada = clave;
    const t = pantallas.noticia;
    const g = t.g;
    g.fillStyle = n ? (n.sentido > 0 ? '#14583f' : '#7a2a2a') : e.crisis ? '#7a2a2a' : '#243055';
    g.fillRect(0, 0, 170, 96);
    g.fillStyle = '#ffe9c4';
    g.textAlign = 'center';
    g.font = '700 25px Nunito,sans-serif';
    g.fillText(n ? MERCADOS[n.mercado].nombre : e.crisis ? 'CRISIS' : 'NOTICIAS', 85, 42, 160);
    if (n) g.fillText(n.sentido > 0 ? '▲' : '▼', 85, 73);
    g.fillStyle = '#c8474a';
    g.fillRect(0, 82, 170, 14);
    t.needsUpdate = true;
  }
  function pintaTicker(e) {
    const t = pantallas.ticker;
    const g = t.g;
    g.fillStyle = '#120f16';
    g.fillRect(0, 0, 1024, 64);
    g.font = '700 34px Nunito,sans-serif';
    g.textAlign = 'left';
    const ids = Object.keys(e.mercados);
    const ancho = 1024 / ids.length;
    ids.forEach((id, i) => {
      const m = e.mercados[id];
      const r = m.precio / m.cierre - 1;
      g.fillStyle = '#ffe9c4';
      g.fillText(id, i * ancho + 8, 44);
      g.fillStyle = r < 0 ? BAJA : SUBE;
      g.fillText(`${r < 0 ? '▼' : '▲'}${Math.abs(r * 100).toFixed(1)}`, i * ancho + ancho * 0.5, 44);
    });
    t.needsUpdate = true;
  }

  // ---------- Piezas que usan varias fases ----------
  // Monitor con teclado. Devuelve el grupo para poder ocultarlo
  const monitor = (padre, x, textura, color) => {
    const g = grp(x, 1.49, -0.2, padre);
    cyl(0.2, 0.24, 0.04, '#241c1f', 0, 0, 0, g);
    cyl(0.035, 0.035, 0.4, '#241c1f', 0, 0, -0.05, g);
    rb(1.4, 0.92, 0.08, 0.03, '#241c1f', 0, 0.3, 0, g);
    pane(1.3, 0.82, textura, 0, 0.76, 0.045, 0, g, 1.35);
    rb(1, 0.05, 0.34, 0.02, '#2b2428', 0, 0, 0.45, g);
    for (let f = 0; f < 2; f++)
      box(0.84, 0.02, 0.07, f ? color : '#d9cfc6', 0, 0.045, 0.38 + f * 0.13, g).castShadow = false;
    return g;
  };
  // Mesa de oficina con una o dos pantallas; escala para las plantas grandes
  const mesa = (
    x,
    z,
    escala,
    { tablero = '#c79a6c', pata = '#39363f', pantallas: lista = [pantallas.grafico], color = '#e58a5b' } = {},
  ) => {
    const g = grp(x, 0, z);
    g.scale.setScalar(escala);
    esc.mancha(lista.length > 1 ? 4.6 : 3.7, 2.7, 0, 0, 0.1, g);
    rb(lista.length > 1 ? 3.3 : 2.5, 0.1, 1.3, 0.03, tablero, 0, 1.39, 0, g);
    const lado = lista.length > 1 ? 1.5 : 1.1;
    for (const k of [-lado, lado]) box(0.1, 1.39, 1.1, pata, k, 0, 0, g);
    rb(0.6, 0.95, 0.9, 0.03, '#4a4350', lado - 0.42, 0.1, 0, g);
    lista.forEach((t, i) => monitor(g, lista.length > 1 ? (i ? 0.75 : -0.75) : 0, t, color));
    return g;
  };
  const planta = (x, z, s = 1, padre = sc) => {
    const g = grp(x, 0, z, padre);
    g.scale.setScalar(s);
    cyl(0.28, 0.2, 0.45, '#b9545a', 0, 0, 0, g);
    for (let i = 0; i < 7; i++) {
      const h = ball(
        0.22,
        i % 2 ? '#3f8f5d' : '#2c6844',
        Math.cos(i * 2.4) * 0.22,
        0.65 + i * 0.12,
        Math.sin(i * 2.4) * 0.22,
        g,
      );
      h.scale.set(1, 1.5, 0.7);
      h.rotation.z = Math.cos(i * 2.4) * 0.7;
    }
    return g;
  };
  // Armario de servidores con luces que parpadean
  const luces = [];
  const armario = (x, z, alto = 3, padre = sc, color = '#62e6cf') => {
    const g = grp(x, 0, z, padre);
    rb(0.95, alto, 0.95, 0.04, '#1b1a22', 0, 0, 0, g);
    for (let i = 0; i < Math.floor(alto / 0.3) - 1; i++) {
      box(0.8, 0.2, 0.02, '#2c2a36', 0, 0.22 + i * 0.3, 0.48, g).castShadow = false;
      for (let k = 0; k < 3; k++) {
        const l = box(0.06, 0.06, 0.02, new T.MeshBasicMaterial(), -0.28 + k * 0.13, 0.29 + i * 0.3, 0.5, g);
        l.castShadow = false;
        luces.push({ l, c: new T.Color(k === 2 ? '#ffcb66' : color), f: (i * 7 + k * 3 + x * 5) % 6 });
      }
    }
    return g;
  };
  const cristal = new T.MeshLambertMaterial({
    color: '#a9d8ea',
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
  });
  const vidrio = (w, h, d, x, y, z, padre = sc) => {
    const m = box(w, h, d, cristal, x, y, z, padre);
    m.castShadow = m.receiveShadow = false;
    const grosor = 0.07;
    const largo = w > d;
    for (const yy of [y, y + h])
      box(largo ? w : grosor, grosor, largo ? grosor : d, '#39363f', x, yy, z, padre).castShadow = false;
    return m;
  };
  const robot = (x, y, z, c, c2, padre = sc, s = 1) => {
    const g = grp(x, y, z, padre);
    g.scale.setScalar(s);
    const m = new T.MeshBasicMaterial();
    rb(0.24, 0.22, 0.2, 0.06, c, 0, 0, 0, g);
    const h = grp(0, 0.25, 0, g);
    rb(0.36, 0.26, 0.28, 0.08, c2, 0, 0, 0, h);
    rb(0.26, 0.13, 0.02, 0.01, '#1d2a33', 0, 0.06, 0.14, h);
    for (const k of [-0.065, 0.065]) ball(0.028, m, k, 0.125, 0.155, h).castShadow = false;
    cyl(0.012, 0.012, 0.12, '#5d7f8e', 0, 0.26, 0, h);
    ball(0.042, m, 0, 0.4, 0, h).castShadow = false;
    g.rotation.y = 0.4;
    return { g, h, m, en: false };
  };
  // Silueta de ciudad: de día clara, de noche con ventanas encendidas
  const ciudad = (w, h, densidad = 26) => {
    const t = tex(w, h, nadaDibuja, true);
    t.pinta = (hora) => {
      const g = t.g;
      const dia = hora >= 8 && hora < 18;
      const tarde = hora >= 18 && hora < 20;
      const cielo = g.createLinearGradient(0, 0, 0, h);
      const [a, b] = dia ? ['#6f9fc9', '#cfe0ea'] : tarde ? ['#4a3a6b', '#e08a5f'] : ['#0b1030', '#2a2a5c'];
      cielo.addColorStop(0, a);
      cielo.addColorStop(1, b);
      g.fillStyle = cielo;
      g.fillRect(0, 0, w, h);
      for (let capa = 0; capa < 2; capa++) {
        for (let i = 0; i < densidad; i++) {
          const an = 8 + ((i * 13) % 12);
          const al = h * (0.25 + (((i * 37 + capa * 17) % 50) / 100) * (capa ? 0.9 : 1.3));
          const x = ((i * 61 + capa * 29) % (w + 20)) - 10;
          g.fillStyle = dia
            ? ['#8fa9bd', '#6d889e'][capa]
            : tarde
              ? ['#7a5070', '#4f3a5c'][capa]
              : ['#1a2148', '#111735'][capa];
          g.fillRect(x, h - al, an, al);
          if (dia) continue;
          for (let y = h - al + 3; y < h - 2; y += 4) {
            for (let k = 2; k < an - 2; k += 3) {
              if ((x * 7 + y * 13 + k * 5) % 5 < 2) continue;
              g.fillStyle = (k + y) % 3 ? '#ffce73' : '#8fd0ff';
              g.fillRect(x + k, y, 1, 2);
            }
          }
        }
      }
      t.needsUpdate = true;
    };
    t.pinta(21);
    return t;
  };

  // ---------- El decorado de la fase ----------
  const base = esc.luces();
  const d = decora({
    ...esc,
    pantallas,
    monitor,
    mesa,
    planta,
    armario,
    vidrio,
    cristal,
    robot,
    ciudad,
    base,
  });
  const u = d.tamano || 0.052;

  // ---------- Personajes ----------
  const alturaSentado = (46 * u) / 0.84 / 2;
  const heroe = d.heroe && esc.sprite(32, 46, u, ...d.heroe);
  const equipo = (d.puestos || []).map((p) => {
    const s = esc.sprite(32, 46, u, ...p);
    s.m.visible = false;
    return { s, id: '' };
  });
  const visita = esc.sprite(22, 41, u, ...d.visita);
  visita.m.visible = false;
  // Cada persona tiene su mancha en el suelo y una figura de pie para cuando se levanta
  const manchaDe = (p) => p && esc.mancha(u * 30, u * 24, p[0], p[1], p[2], sc, 0.6);
  manchaDe(d.heroe);
  const manchaVisita = manchaDe(d.visita);
  manchaVisita.visible = false;
  equipo.forEach((x, i) => {
    x.sitio = d.puestos[i];
    x.mancha = manchaDe(x.sitio);
    x.pie = esc.sprite(22, 41, u, ...x.sitio);
    x.pie.m.visible = x.mancha.visible = x.pie.m.castShadow = false;
    x.ruta = null;
  });

  // ---------- Gestos: iconos pixelados que suben sobre la cabeza ----------
  const ICONOS = {
    alerta: ['#ff8d78', '..##..', '..##..', '..##..', '..##..', '......', '..##..'],
    dinero: ['#ffcb66', '.####.', '##..##', '####..', '####..', '##..##', '.####.'],
    sube: ['#6fe0b0', '..##..', '.####.', '######', '..##..', '..##..', '..##..'],
    cansado: ['#9fb4ff', '######', '....##', '...##.', '..##..', '.##...', '######'],
    feliz: ['#ff8fb0', '.#..#.', '######', '######', '.####.', '..##..', '......'],
  };
  const texturas = {};
  for (const [nombre, [color, ...filas]] of Object.entries(ICONOS))
    texturas[nombre] = tex(
      8,
      8,
      (g) => {
        const pinta = (c, dx, dy) => {
          g.fillStyle = c;
          filas.forEach((f, y) =>
            [...f].forEach((k, x) => k === '#' && g.fillRect(x + 1 + dx, y + 1 + dy, 1, 1)),
          );
        };
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          pinta('#1d1216', a, b);
        pinta(color, 0, 0);
      },
      true,
    );
  const gestos = Array.from({ length: 10 }, () => {
    const m = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false }));
    m.scale.setScalar(u * 13);
    m.visible = false;
    sc.add(m);
    return { m, t: 0 };
  });
  function gesto(punto, nombre, retraso = 0) {
    const g = gestos.find((x) => x.t <= 0);
    if (!g || !punto || calm) return;
    g.t = 1.7 + retraso;
    g.y = punto[1] + u * 62;
    g.m.material.map = texturas[nombre];
    g.m.material.needsUpdate = true;
    g.m.position.set(punto[0], g.y, punto[2]);
  }

  // ---------- Paseos: de vez en cuando alguien se levanta ----------
  let proximoPaseo = 9;
  function levanta(x) {
    const [sx, sy, sz] = x.sitio;
    const destino = d.paseos[Math.floor(Math.random() * d.paseos.length)];
    const ida = [[sx, sz + 0.25], [sx, d.pasillo(sz)], [destino[0], d.pasillo(sz)], destino];
    x.ruta = { puntos: [...ida, 'espera', ...ida.slice(0, 3).reverse()], i: 0, espera: 3, y: sy };
    x.pie.m.position.x = sx;
    x.pie.m.position.z = sz;
  }
  function anda(x, t, dt) {
    const r = x.ruta;
    const meta = r.puntos[r.i];
    if (!meta) return void (x.ruta = null);
    const p = x.pie.m.position;
    let camina = true;
    if (meta === 'espera') {
      camina = false;
      if ((r.espera -= dt) <= 0) r.i++;
    } else {
      const dx = meta[0] - p.x;
      const dz = meta[1] - p.z;
      const falta = Math.hypot(dx, dz);
      const paso = dt * u * 42;
      if (falta <= paso) {
        [p.x, p.z] = meta;
        r.i++;
      } else {
        p.x += (dx / falta) * paso;
        p.z += (dz / falta) * paso;
      }
    }
    const f = camina ? Math.floor(t * 6) % 2 : 0;
    p.y = r.y + alturaPie + (f ? u * 1.2 : 0);
    x.mancha.position.x = p.x;
    x.mancha.position.z = p.z;
    x.pie.show(`${x.id}p${f}`, () => Dibujos.pie(Dibujos.W[x.id], f));
  }

  // Motas de polvo en la luz
  const motas = new T.BufferGeometry();
  const NM = 46;
  const sitioMota = new Float32Array(NM * 3);
  const [fx, fz] = d.suelo || [5, 4.4];
  for (let i = 0; i < NM; i++)
    sitioMota.set(
      [(Math.random() * 2 - 1) * fx, 0.6 + Math.random() * 3.4, (Math.random() * 2 - 1) * fz],
      i * 3,
    );
  motas.setAttribute('position', new T.BufferAttribute(sitioMota, 3));
  const polvo = new T.Points(
    motas,
    new T.PointsMaterial({
      color: '#ffdfa8',
      size: 1.4 * Math.min(devicePixelRatio || 1, 2),
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
  );
  polvo.visible = !d.sinPolvo;
  sc.add(polvo);

  // La luz cambia de color con la hora, y se vuelve roja en una crisis
  const LUZ = {
    dia: [new T.Color('#ffdcb0'), new T.Color('#b4c0ee'), 1.6],
    tarde: [new T.Color('#ff9a5e'), new T.Color('#a88ad0'), 1.35],
    noche: [new T.Color('#ffb878'), new T.Color('#6f7fd6'), 0.9],
  };
  let luzT = LUZ.noche;
  let ambienteT = 0.65;
  let crisis = false;
  const ROJO = new T.Color('#ff3b2e');
  const alarma = esc.luz('#ff2a1e', 0, 14, 0, d.alturaAlarma || 3.6, 0.6);
  const tono = new T.Color();
  const antes = {};
  let celebra = 0;

  const gato = esc.sprite(22, 13, u * 0.88, ...d.gato);
  const cajas = grp();
  for (const [x, z, w, h, giro, y = 0] of d.cajas || []) {
    const g = grp(x, y, z, cajas);
    g.rotation.y = giro;
    rb(w, h, w * 0.85, 0.02, '#c9965f', 0, 0, 0, g);
    box(w * 0.16, 0.01, w * 0.86, '#e9cf9e', 0, h, 0, g);
  }
  cajas.visible = false;

  const alturaPie = (41 * u) / 0.84 / 2;
  let animo = '';
  let animoT = 0;
  let tecleo = 0;
  let quienVisita = '';
  let silla = 0;
  let hora = -1;
  let firma = '';
  let firmaPantallas = '';
  let parpadeo = 0;

  const sala = {
    puntos: esc.puntos,
    animo(a, segundos = 2.2) {
      animo = a;
      animoT = segundos;
      if (a === 'win') celebra = Math.min(segundos, 4);
      if (a === 'win') gesto(d.heroe, 'sube');
    },
    visita(id) {
      quienVisita = id || '';
      visita.m.visible = manchaVisita.visible = !!id;
      esc.sombras();
    },
    mudanza(v) {
      esc.apaga(v);
      cajas.visible = !!v;
      esc.sombras();
    },
    acerca(v) {
      esc.enfoca(v ? d.cerca : null);
    },
    enfoca(id) {
      esc.enfoca(d.focos?.[id] || null);
    },
    teclea() {
      tecleo = 0.5;
    },
    pinta(e, mercado, sitio) {
      const p = e.minuto + mercado;
      if (p !== firmaPantallas) {
        firmaPantallas = p;
        pintaGrafico(e, mercado);
        pintaRejilla(e);
        pintaPizarra(e);
        pintaTicker(e);
        pintaNoticia(e);
      }
      const h = Math.floor(C.minuto(e) / 60);
      if (h !== hora) {
        hora = h;
        const dia = h >= 8 && h < 18;
        luzT = dia ? LUZ.dia : h >= 18 && h < 20 ? LUZ.tarde : LUZ.noche;
        ambienteT = dia ? d.dia || 1.1 : d.noche || 0.65;
        d.alCambiarHora?.(h, dia);
      }
      cuentaGestos(e);
      const f = JSON.stringify([
        e.compras,
        e.mejoras,
        e.equipo.map((x) => [x.id, x.libre, x.area]),
        e.muebles,
        sitio,
        Object.values(e.departamentos || {}).map((x) => x.nivel),
        e.cuentas.map((c) => c.gestor),
        e.apagon > e.minuto,
      ]);
      if (f !== firma) {
        firma = f;
        silla = e.fase > 2 ? 2 : Number(e.muebles.silla || 0);
        equipo.forEach((x, i) => {
          const q = e.equipo[i];
          x.id = q && !q.libre ? q.id : '';
          if (!x.id) x.ruta = null;
          x.s.m.visible = x.mancha.visible = !!x.id;
        });
        d.alCambiar?.(e, sitio);
        esc.sombras();
      }
    },
  };
  // Compara con lo último que vio y saca un gesto por cada cosa que ha pasado
  function cuentaGestos(e) {
    const sitioDe = (g) => {
      if (g === 'tu') return d.heroe;
      const i = e.equipo.findIndex((p) => p.id === g);
      return i >= 0 ? d.puestos?.[i] : g?.startsWith('bot') ? d.sitioBots : null;
    };
    crisis = !!e.crisis;
    const ahora = {};
    for (const c of e.cuentas) {
      ahora[c.id] = c.operaciones;
      if (antes.dia === e.dia && c.operaciones > (antes[c.id] ?? 0)) gesto(sitioDe(c.gestor), 'dinero');
    }
    if (e.noticia && antes.noticia !== e.noticia.texto)
      [d.heroe, ...(d.puestos || []).slice(0, e.equipo.length)].forEach(
        (p, i) => i < 4 && gesto(p, e.noticia.sentido > 0 ? 'sube' : 'alerta', i * 0.12),
      );
    for (const p of e.equipo) {
      ahora[`a${p.id}`] = p.animo < 25;
      if (p.animo < 25 && antes[`a${p.id}`] === false) gesto(sitioDe(p.id), 'cansado');
    }
    for (const k in antes) delete antes[k];
    Object.assign(antes, ahora, { dia: e.dia, noticia: e.noticia?.texto });
  }
  esc.alPintar = () => sala.alPintar?.();
  esc.alTocar = (que, x, y) => sala.alTocar?.(que, x, y);

  esc.inicia({
    ...d.camara,
    zonas: d.zonas,
    tocables: { ...d.tocables, gato: [[d.gato[0], d.gato[1] + 0.3, d.gato[2]], 26] },
    cada(t, dt) {
      if (animoT > 0) animoT -= dt;
      else animo = '';
      tecleo = Math.max(0, tecleo - dt);
      if (heroe) {
        const f = calm ? 0 : Math.floor(t * (tecleo ? 14 : 5)) % 3;
        if (animo) heroe.show(animo + silla, () => Dibujos.frente(animo, silla));
        else heroe.show(`b${f}${silla}`, () => Dibujos.espaldas(f, silla));
        heroe.m.position.y =
          d.heroe[1] + alturaSentado + (animo === 'win' && !calm ? Math.abs(Math.sin(t * 9)) * 0.14 : 0);
      }
      if (celebra > 0) celebra -= dt;
      equipo.forEach((x, i) => {
        if (!x.id) {
          x.pie.m.visible = false;
          return;
        }
        const salta = celebra > 0 && !calm;
        x.pie.m.visible = salta || !!x.ruta;
        x.s.m.visible = !x.pie.m.visible;
        if (x.ruta && !salta) return anda(x, t, dt);
        if (salta) {
          if (!x.ruta) x.pie.m.position.set(x.sitio[0], 0, x.sitio[2]);
          x.pie.m.position.y = x.sitio[1] + alturaPie + Math.abs(Math.sin(t * 8 + i)) * u * 8;
          const p = Math.floor(t * 6 + i) % 2;
          return x.pie.show(`${x.id}p${p}`, () => Dibujos.pie(Dibujos.W[x.id], p));
        }
        x.mancha.position.x = x.sitio[0];
        x.mancha.position.z = x.sitio[2];
        const f = calm ? 0 : Math.floor(t * 4.3 + i * 1.7) % 3;
        x.s.show(x.id + f, () => Dibujos.espaldas(f, 2, Dibujos.W[x.id]));
      });
      if (d.paseos && !calm && t > proximoPaseo) {
        const libres = equipo.filter((x) => x.id && !x.ruta);
        if (proximoPaseo > 9 && libres.length && !equipo.some((x) => x.ruta))
          levanta(libres[Math.floor(Math.random() * libres.length)]);
        proximoPaseo = t + 10 + Math.random() * 14;
      }
      for (const g of gestos) {
        if (g.t <= 0) continue;
        g.t -= dt;
        const k = Math.min(1, g.t / 1.7);
        g.m.visible = g.t > 0 && g.t < 1.7;
        g.m.position.y = g.y + (1 - k) * u * 16;
        g.m.material.opacity = Math.min(1, k * 3);
      }
      // Luz ambiente: se acerca poco a poco a la de la hora
      const v = calm ? 1 : Math.min(1, dt * 1.6);
      const pulso = crisis ? (calm ? 0.6 : 0.6 + Math.sin(t * 3) * 0.3) : 0;
      alarma.intensity += (pulso * 9 - alarma.intensity) * v;
      tono.copy(luzT[0]).lerp(ROJO, pulso);
      base.key.color.lerp(tono, v);
      tono.copy(luzT[1]).lerp(ROJO, pulso * 0.55);
      base.hemi.color.lerp(tono, v);
      base.key.intensity += (luzT[2] - base.key.intensity) * v;
      base.hemi.intensity += (ambienteT * (crisis ? 0.75 : 1) - base.hemi.intensity) * v;
      if (!calm && polvo.visible) {
        const a = motas.attributes.position;
        for (let i = 0; i < NM; i++) {
          a.array[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.08;
          a.array[i * 3 + 1] += dt * (0.04 + (i % 5) * 0.012);
          if (a.array[i * 3 + 1] > 4.2) a.array[i * 3 + 1] = 0.4;
        }
        a.needsUpdate = true;
      }
      if (quienVisita) {
        const f = calm ? 0 : Math.floor(t * 1.6) % 2;
        visita.show(quienVisita + f, () => Dibujos.pie(Dibujos.W[quienVisita], f));
      }
      const f = calm ? 0 : Math.floor(t * 0.8) % 2;
      gato.show(`g${f}`, () => Dibujos.gato(f));
      if (t - parpadeo > 0.35 || parpadeo > t) {
        parpadeo = t;
        const k = calm ? 0 : Math.floor(t * 3);
        for (const x of luces) x.l.material.color.copy(x.c).multiplyScalar((x.f + k) % 6 ? 2.4 : 0.25);
      }
      d.cada?.(t, dt, hora);
    },
  });
  return sala;
}
