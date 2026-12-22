// EL GARAJE: textos de la fase y arranque. La pantalla está en Comun/js/empresa/juego.js
iniciaEmpresa({
  fase: 2,
  titulo: 'El garaje',
  lema: 'El dinero ya no es tuyo: es de tus clientes.',
  sede: 'Garaje',
  conLluvia: true,
  sala: () => creaSala(garaje),
  frases: [
    'El garaje huele a humedad y a aceite. Es perfecto.',
    'Aquí ya no juegas con tu dinero. La gente te dejará el suyo.',
    'Si tus clientes ganan, cobras. Si pierden, no. Y el alquiler se paga siempre.',
    'Reparte el trabajo entre tú, tu gente y los bots. Alguien está a punto de llamar.',
  ],
  final: {
    titulo: 'El garaje se queda pequeño',
    texto:
      'Tres clientes contentos y unos días de gastos ahorrados. Ya puedes alquilar una oficina de verdad.',
    boton: 'Mudarse a la oficina',
  },
});
