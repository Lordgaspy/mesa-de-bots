// Botones del menú para guardar la partida en un archivo y cargarla después.
// Se añaden al menú de cualquier fase cuando la página ha terminado de montarse.
addEventListener('load', () => {
  const menu = document.getElementById('menu');
  if (!menu || document.getElementById('copia')) return;
  const caja = document.createElement('div');
  caja.id = 'copia';
  caja.innerHTML =
    '<button id="cexp">Guardar en un archivo</button><button id="cimp">Cargar de un archivo</button>' +
    '<input id="cfile" type="file" accept=".json,application/json" hidden><p id="cmsg" role="status"></p>';
  menu.append(caja);
  const aviso = (t) => (document.getElementById('cmsg').textContent = t);

  document.getElementById('cexp').onclick = () => {
    const url = URL.createObjectURL(new Blob([Guardado.exporta()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `mesa-de-bots-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    aviso('Partida guardada en tus descargas.');
  };
  // Si la última carga fue un error, se puede volver a la partida que había antes
  if (Guardado.hayAnterior()) {
    const volver = document.createElement('button');
    volver.id = 'cant';
    volver.textContent = 'Volver a la partida de antes de cargar';
    volver.onclick = () => Guardado.vuelveAnterior();
    document.getElementById('cmsg').before(volver);
  }
  const archivo = document.getElementById('cfile');
  document.getElementById('cimp').onclick = () => archivo.click();
  archivo.onchange = async () => {
    const f = archivo.files[0];
    archivo.value = '';
    if (!f) return;
    if (f.size > 2_000_000) return aviso('El archivo es demasiado grande.');
    const motivo = Guardado.importa(await f.text());
    aviso(motivo || 'Partida cargada. Abriendo…');
  };
});
