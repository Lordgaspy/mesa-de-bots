// LA OFICINA: textos de la fase y arranque. La pantalla está en Comun/js/empresa/juego.js
iniciaEmpresa({
  fase: 3,
  titulo: 'La oficina',
  lema: 'Más gente, más mercados y alguien que revisa tus cuentas.',
  sede: 'Oficina',
  sala: () => creaSala(oficina),
  frases: [
    'Una planta alta, parqué y la ciudad entera en la ventana.',
    'Aquí llegan el índice, el oro y el petróleo. Y clientes que no perdonan.',
    'Cada tres días vendrá una auditoría. En Control ves qué saldría mal.',
    'Contrata a quien te cubra: riesgos, noticias y números.',
  ],
  final: {
    titulo: 'Ya jugáis en otra liga',
    texto:
      'Dos auditorías limpias y un nombre que se respeta. Una planta entera del distrito financiero os espera.',
    boton: 'Subir a la planta corporativa',
  },
});
