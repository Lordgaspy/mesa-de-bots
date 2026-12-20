// EJEMPLOS: una empresa creíble para cada fase. Los usan el panel de pruebas y las pruebas automáticas.
function creaEjemplo(fase, semilla = 2026) {
  let e = Motor.nueva(
    { socio: 'sara', dinero: 1180, nota: 7.5, casa: { silla: 1, tele: 1, cafe: 1 } },
    semilla,
  );
  const haz = (tipo, datos) => {
    e = Motor.aplica(e, { tipo, ...datos }).estado;
  };
  const firma = (id, confianza, gestor = 'tu') => {
    e.cuentas.push({ ...Motor.cuentaNueva(id, { confianza }), gestor, riesgo: ficha(id).max <= 2.5 ? 0 : 1 });
    e.vistos.push(id);
  };
  const compra = (...ids) => ids.forEach((id) => (e.compras[id] = true));
  const sube = () => haz('prueba', { que: 'subir' });

  // Garaje, segundo día: dos clientes y Sara con una cuenta
  e.visita = null;
  e.estilo = 'prudente';
  firma('carmen', 64, 'sara');
  firma('hugo', 52);
  Object.assign(e, { experiencia: 180, caja: 420 });
  if (fase >= 3) {
    firma('paco', 72, 'nora');
    firma('ines', 75, 'sara');
    e.equipo.push(Motor.personaNueva('nora'));
    Object.assign(e.mejoras, { curso: 2, rutina: 3, cortos: 1, pizarra: 1, tarifa: 1 });
    compra('calor', 'sofa', 'fibra', 'neon', 'bot2');
    e.caja = 1100;
    sube();
    haz('asignar', { cuenta: 'hugo', gestor: 'bot1' });
    e.equipo.push(Motor.personaNueva('omar'));
    compra('servidor');
    Object.assign(e, { caja: 3200, reputacion: 56, experiencia: 250 });
  }
  if (fase >= 4) {
    firma('lola', 74, 'clara');
    firma('vega', 78, 'clara');
    for (const id of ['irene', 'clara']) e.equipo.push(Motor.personaNueva(id));
    compra('sai', 'ticker', 'descanso', 'bot3');
    Object.assign(e.mejoras, { curso: 3, rutina: 5, tarifa: 2, algoritmo: 1 });
    e.caja = 11000;
    sube();
    firma('alba', 58, 'sara');
    Object.assign(e, { caja: 26000, reputacion: 70, experiencia: 900 });
  }
  if (fase >= 5) {
    firma('tramontana', 72);
    firma('norte', 70);
    haz('ascender', { id: 'sara', area: 'operaciones' });
    e.caja = 80000;
    sube();
    Object.assign(e, { reputacion: 68, investigacion: 60 });
  }
  // Cada fase empieza por la mañana, con su introducción ya vista
  e.minuto = Math.floor(e.minuto / 1440) * 1440 + Motor.APERTURA;
  e.momento = 'abierto';
  e.vistas = { 2: true, 3: true, 4: true, 5: true };
  e.cuentas.forEach((c) => (c.base = Motor.consulta.valor(e, c)));
  e.proximoEvento = e.minuto + 700;
  if (fase < 5) e.visita = { id: { 2: 'paco', 3: 'lola', 4: 'tramontana' }[fase], minuto: e.minuto + 45 };
  return e;
}
