// Portada: muestra la fase en la que estabas. Al cambiar de fase, el marco descarga la anterior
// entera, así que nunca hay dos escenas 3D en memoria.
const marco = document.getElementById('fase');
function cambiarFase(numero) {
  const ruta = RUTAS[numero] || RUTAS[1];
  if (!marco.src) return void (marco.src = ruta);
  marco.classList.add('sale');
  setTimeout(() => marco.contentWindow.location.replace(new URL(ruta, location.href)), 450);
}
marco.onload = () => marco.classList.remove('sale');
cambiarFase(Guardado.lee().fase);
// Si a los 10 segundos no hay juego dentro del marco, se ofrece el enlace directo
setTimeout(() => {
  let hay = false;
  try {
    hay = !!marco.contentDocument.getElementById('app');
  } catch {
    // Un marco de otro sitio no se puede mirar
  }
  marco.hidden = !hay;
  document.getElementById('aviso').hidden = hay;
}, 10000);
