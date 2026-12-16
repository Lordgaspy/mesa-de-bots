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
  const { T, sc, calm, tex, box, rb, cyl, ball, grp, pane, lit, curva } = esc;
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
  const gato = esc.sprite(22, 13, u * 0.88, ...d.gato);
  const cajas = grp();
  for (const [x, z, w, h, giro, y = 0] of d.cajas || []) {
    const g = grp(x, y, z, cajas);
    g.rotation.y = giro;
    rb(w, h, w * 0.85, 0.02, '#c9965f', 0, 0, 0, g);
    box(w * 0.16, 0.01, w * 0.86, '#e9cf9e', 0, h, 0, g);
  }
  cajas.visible = false;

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
    },
    visita(id) {
      quienVisita = id || '';
      visita.m.visible = !!id;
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
        base.hemi.intensity = dia ? d.dia || 1.1 : d.noche || 0.65;
        base.key.intensity = dia ? 1.6 : 0.95;
        d.alCambiarHora?.(h, dia);
      }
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
          x.id = q?.id || '';
          x.s.m.visible = !!q && !q.libre;
        });
        d.alCambiar?.(e, sitio);
        esc.sombras();
      }
    },
  };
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
      equipo.forEach((x, i) => {
        if (!x.id) return;
        const f = calm ? 0 : Math.floor(t * 4.3 + i * 1.7) % 3;
        x.s.show(x.id + f, () => Dibujos.espaldas(f, 2, Dibujos.W[x.id]));
      });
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
