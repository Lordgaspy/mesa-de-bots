// Portada: muestra la fase en la que estabas. Al cambiar de fase, el marco descarga la anterior
// entera, así que nunca hay dos escenas 3D en memoria.
const marco = document.getElementById('fase');
function cambiarFase(numero) {
  const ruta = (RUTAS[numero] || RUTAS[1]) + Guardado.PRUEBAS;
  if (!marco.src) return void (marco.src = ruta);
  marco.classList.add('sale');
  setTimeout(() => marco.contentWindow.location.replace(new URL(ruta, location.href)), 450);
}
marco.onload = () => marco.classList.remove('sale');
// La fase de dentro avisa cuando está lista y cuando quiere saltar a otra. Solo se hace caso a
// mensajes del propio marco con la forma esperada.
let hay = false;
const avisoError = document.getElementById('aviso');
function muestraJuego(si) {
  marco.hidden = !si;
  avisoError.hidden = si;
}
addEventListener('message', (e) => {
  const d = e.data;
  if (e.source !== marco.contentWindow || !d || d.juego !== 'mesa-de-bots') return;
  // Si llega tarde, con una conexión lenta, el aviso de error se quita y el juego aparece
  if (d.lista) {
    hay = true;
    muestraJuego(true);
  }
  if (Number.isInteger(d.fase) && RUTAS[d.fase]) cambiarFase(d.fase);
});
cambiarFase(Guardado.lee().fase);
// Si a los 10 segundos no ha avisado ninguna fase, se ofrece el enlace directo
setTimeout(() => muestraJuego(hay), 10000);
