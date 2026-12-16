// LA TORRE: textos de la fase y arranque. La pantalla está en Comun/js/empresa/juego.js
iniciaEmpresa({
  fase: 5,
  titulo: 'La torre',
  lema: 'Seis plantas, un solo presupuesto.',
  sede: 'Tecnología',
  sala: () => creaSala(torre),
  frases: [
    'Desde el ático se ve el barrio del garaje. Es minúsculo.',
    'Cada planta es un departamento. Toca una para verla de cerca y repartir dinero.',
    'Si una planta no da abasto, frena a todas las demás.',
    'Y cuando llegue una crisis, veremos de qué está hecha la torre.',
  ],
  final: {
    titulo: 'De cero a la torre',
    texto:
      'Empezaste con 1.000 € ficticios y un ordenador viejo. Ahora la ciudad entera te mira para saber qué pasará mañana.',
  },
});
