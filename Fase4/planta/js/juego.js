// LA PLANTA CORPORATIVA: textos de la fase y arranque. La pantalla está en Comun/js/empresa/juego.js
iniciaEmpresa({
  fase: 4,
  titulo: 'La planta',
  lema: 'Los fondos firman contratos. Y los contratos se cumplen.',
  sede: 'Planta',
  sala: () => creaSala(plantaCorporativa),
  frases: [
    'Una planta entera para vosotros. El ascensor ya lleva vuestro nombre.',
    'Los fondos traen mucho dinero, un objetivo y una penalización si fallas.',
    'No puedes estar en todo: asciende a los tuyos y deja que decidan.',
    'Cuando dos fondos ganen contigo, podrás comprar el edificio.',
  ],
  final: {
    titulo: 'El edificio es vuestro',
    texto:
      'Los fondos ganan, la caja aguanta y el notario ya ha firmado. Desde hoy, la torre lleva vuestro nombre.',
    boton: 'Entrar en la torre',
  },
});
