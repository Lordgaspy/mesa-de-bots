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

  function lee() {
    const p = leeClave(CLAVE);
    if (p?.version === 2) return { ...vacia(), ...p };
    const nueva = convierteAntigua();
    escribeClave(CLAVE, nueva);
    return nueva;
  }
  // Al cambiar de fase, la página que se cierra ya no puede escribir encima
  let cerrado = false;
  const guarda = (cambios) => !cerrado && escribeClave(CLAVE, { ...lee(), ...cambios });

  // Cambia de fase. La portada muestra cada fase en un marco; si no hay portada, se navega
  function irA(fase, cambios = {}) {
    guarda({ ...cambios, fase, alcanzada: Math.max(lee().alcanzada, fase) });
    cerrado = true;
    recarga(fase);
  }
  function recarga(fase) {
    try {
      if (parent !== window && parent.cambiarFase) return parent.cambiarFase(fase);
    } catch {
      // La página de fuera es de otro sitio: se navega aquí mismo
    }
    location.href = '../../' + RUTAS[fase];
  }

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
  return { lee, guarda, irA, recarga, respalda, recupera, hayRespaldo };
})();
