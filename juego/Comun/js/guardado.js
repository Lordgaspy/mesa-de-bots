// PARTIDA GUARDADA: un único objeto JSON para las cinco fases.
// Forma: { version, fase, alcanzada, habitacion, empresa }. Está descrita en docs/ESTADO.md.
const RUTAS = {
  1: 'Fase1/habitacion/index.html',
  2: 'Fase2/garaje/index.html',
  3: 'Fase3/oficina/index.html',
  4: 'Fase4/planta/index.html',
  5: 'Fase5/torre/index.html',
};

const Guardado = (() => {
  const CLAVE = 'mesa-de-bots';
  const CLAVE_RESPALDO = 'mesa-de-bots-respaldo';
  const CLAVE_DANADA = 'mesa-de-bots-danada';
  const vacia = () => ({
    version: 2,
    fase: 1,
    alcanzada: 1,
    habitacion: null,
    empresa: null,
    inicioFase: null,
  });

  // El navegador puede negar el almacenamiento: el juego sigue, pero sin guardar
  const leeClave = (clave) => {
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch {
      return null;
    }
  };
  const escribeClave = (clave, valor) => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
      return true;
    } catch {
      return false;
    }
  };

  // Antes cada fase guardaba en su propia clave
  function convierteAntigua() {
    const habitacion = leeClave('mesa-habitacion-v1');
    const garaje = leeClave('mesa-garaje-v1');
    const partida = vacia();
    if (habitacion?.v === 1) partida.habitacion = habitacion;
    if (garaje?.v === 1 && garaje.intro) {
      partida.garajeAntiguo = garaje; // lo convierte el motor de la empresa al abrir el garaje
      partida.fase = partida.alcanzada = 2;
    }
    return partida;
  }

  // Una partida tocada a mano no puede mandar al juego a otra página ni a una fase que no existe
  const fase = (x, d) => (Number.isInteger(x) && x >= 1 && x <= 5 ? x : d);
  function lee() {
    const p = leeClave(CLAVE);
    if (p?.version === 2 && typeof p === 'object' && !Array.isArray(p)) {
      const q = { ...vacia(), ...p };
      q.fase = fase(q.fase, 1);
      q.alcanzada = Math.max(q.fase, fase(q.alcanzada, 1));
      for (const k of ['habitacion', 'inicioFase'])
        if (q[k] !== null && (typeof q[k] !== 'object' || Array.isArray(q[k]))) q[k] = null;
      return q;
    }
    const nueva = convierteAntigua();
    escribeClave(CLAVE, nueva);
    return nueva;
  }
  // Al cambiar de fase, la página que se cierra ya no puede escribir encima
  let cerrado = false;
  const guarda = (cambios) => !cerrado && escribeClave(CLAVE, { ...lee(), ...cambios });

  // Borra la habitación y la empresa. Con `queda`, la página sigue abierta con esa habitación nueva
  const CERO = {
    habitacion: null,
    empresa: null,
    inicioFase: null,
    garajeAntiguo: null,
    fase: 1,
    alcanzada: 1,
  };
  function deCero(queda) {
    guarda(CERO);
    if (queda) return;
    cerrado = true;
    recarga(1);
  }

  // El panel de pruebas solo sale si la dirección lleva ?pruebas, y se conserva al cambiar de fase
  const PRUEBAS =
    typeof location !== 'undefined' && /[?&]pruebas\b/.test(location.search || '') ? '?pruebas' : '';

  // Cambia de fase. La portada muestra cada fase en un marco; si no hay portada, se navega
  function irA(fase, cambios = {}) {
    guarda({ ...cambios, fase, alcanzada: Math.max(lee().alcanzada, fase) });
    cerrado = true;
    recarga(fase);
  }
  // Dentro de la portada se le avisa con un mensaje: funciona también abriendo el juego como archivo
  // (file://), donde el navegador no deja tocar la página de fuera. Sin portada, se navega aquí mismo.
  const enPortada = () =>
    typeof parent !== 'undefined' &&
    parent !== window &&
    /\/Fase\d\/[a-z]+\/(index\.html)?$/.test(location.pathname || '');
  const avisa = (datos) => parent.postMessage({ juego: 'mesa-de-bots', ...datos }, '*');
  function recarga(fase) {
    if (enPortada()) return avisa({ fase });
    location.href = '../../' + RUTAS[fase] + PRUEBAS;
  }
  if (enPortada()) addEventListener('load', () => avisa({ lista: true }));

  // Copia de seguridad de la partida real mientras se usan las herramientas de prueba
  const hayRespaldo = () => !!leeClave(CLAVE_RESPALDO);
  function respalda() {
    if (!hayRespaldo()) escribeClave(CLAVE_RESPALDO, lee());
  }
  function recupera() {
    const p = leeClave(CLAVE_RESPALDO);
    if (!p) return null;
    escribeClave(CLAVE, p);
    cerrado = true;
    try {
      localStorage.removeItem(CLAVE_RESPALDO);
    } catch {
      // Sin almacenamiento no hay nada que borrar
    }
    return p;
  }
  // ¿Tiene `dato` la misma forma que `modelo`? Mismos tipos en cada clave, números finitos y nada peligroso.
  // Sirve para la habitación, que no tiene un motor con su propia revisión
  const PROHIBIDAS = ['__proto__', 'constructor', 'prototype'];
  function limpio(x, profundidad = 0) {
    if (profundidad > 10) return false;
    if (typeof x === 'number') return Number.isFinite(x);
    if (x === null || ['string', 'boolean'].includes(typeof x)) return true;
    if (typeof x !== 'object') return false;
    return Object.keys(x).every((k) => !PROHIBIDAS.includes(k) && limpio(x[k], profundidad + 1));
  }
  function encaja(modelo, dato, profundidad = 0) {
    if (profundidad > 10) return false;
    // Un campo vacío en el modelo puede llenarse con cualquier cosa, siempre que sean datos limpios
    if (modelo === null) return limpio(dato, profundidad);
    if (typeof modelo === 'number') return typeof dato === 'number' && Number.isFinite(dato);
    if (typeof modelo !== 'object') return typeof dato === typeof modelo;
    if (!limpio(dato, profundidad)) return false;
    if (dato === null || typeof dato !== 'object' || Array.isArray(dato) !== Array.isArray(modelo))
      return false;
    if (Array.isArray(modelo))
      return (
        dato.length < 5000 && (!modelo.length || dato.every((x) => encaja(modelo[0], x, profundidad + 1)))
      );
    return Object.keys(modelo).every((k) => !(k in dato) || encaja(modelo[k], dato[k], profundidad + 1));
  }
  const aparta = (datos) => escribeClave(CLAVE_DANADA, datos);

  // Copia en un archivo: para no perder la partida si se borran los datos del navegador
  const CLAVE_ANTES = 'mesa-de-bots-antes-de-cargar';
  const MAXIMO = 2_000_000; // caracteres: una partida real ocupa mucho menos
  let alExportar = null; // la fase abierta guarda lo último antes de copiar
  const prepara = (f) => (alExportar = f);
  function exporta() {
    alExportar?.();
    return JSON.stringify({ juego: 'mesa-de-bots', exportada: new Date().toISOString(), partida: lee() });
  }
  // Devuelve '' si todo va bien o el motivo del rechazo. La fase que se abre revisa luego su parte a fondo
  function importa(texto) {
    if (typeof texto !== 'string' || texto.length > MAXIMO) return 'El archivo es demasiado grande.';
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      return 'Ese archivo no es una partida de Mesa de bots.';
    }
    const p = datos?.juego === 'mesa-de-bots' ? datos.partida : null;
    if (!p || typeof p !== 'object' || Array.isArray(p) || p.version !== 2 || !limpio(p))
      return 'Ese archivo no es una partida de Mesa de bots.';
    // Dentro de una fase de empresa se revisa entera antes de tocar nada; en la habitación, al abrirla
    if (typeof Motor !== 'undefined' && p.empresa && typeof p.empresa === 'object') {
      const motivo = Motor.valida(p.empresa);
      if (motivo) return motivo;
    }
    // La partida de ahora no se pierde: queda aparte por si te equivocas de archivo
    escribeClave(CLAVE_ANTES, lee());
    if (!escribeClave(CLAVE, p)) return 'Este navegador no deja guardar la partida.';
    const q = lee(); // corrige fase y tipos básicos
    escribeClave(CLAVE, q);
    cerrado = true; // la página que se cierra no puede escribir encima
    recarga(q.fase);
    return '';
  }

  // Deshace la última carga. Se intercambian, así que también se puede volver a la otra
  const hayAnterior = () => leeClave(CLAVE_ANTES)?.version === 2;
  function vuelveAnterior() {
    if (!hayAnterior()) return;
    alExportar?.();
    const anterior = leeClave(CLAVE_ANTES);
    escribeClave(CLAVE_ANTES, lee());
    escribeClave(CLAVE, anterior);
    cerrado = true;
    recarga(lee().fase);
  }

  return {
    lee,
    guarda,
    irA,
    recarga,
    encaja,
    aparta,
    respalda,
    recupera,
    hayRespaldo,
    prepara,
    exporta,
    importa,
    hayAnterior,
    vuelveAnterior,
    deCero,
    PRUEBAS,
  };
})();
