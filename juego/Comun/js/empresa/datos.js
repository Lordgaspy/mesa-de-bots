// DATOS: clientes, personas, mejoras, noticias y dilemas. Aquí no hay lógica, solo contenido.
// En una base de datos, cada lista sería una tabla.

// max: pérdida diaria que tolera (%). min: ganancia diaria que espera (%).
// negocio: tiene empleados. fija: euros al día por cuidar su dinero. exito: parte de lo que ganes por encima de su mejor marca.
const CLIENTES = {
  carmen: {
    nombre: 'Carmen',
    detalle: 'Profesora jubilada',
    desde: 2,
    capital: 3000,
    max: 2,
    min: 0.3,
    fija: 24,
    exito: 0.12,
    frase: 'Son mis ahorros de toda la vida. Prefiero ganar poco a llevarme un susto.',
  },
  hugo: {
    nombre: 'Hugo',
    detalle: 'Streamer de 24 años',
    desde: 2,
    capital: 2500,
    max: 8,
    min: 1.2,
    fija: 3,
    exito: 0.35,
    frase: 'Yo quiero que esto suba ya. Si me aburro, me lo llevo.',
  },
  paco: {
    nombre: 'Paco',
    detalle: 'Tiene una panadería',
    negocio: true,
    desde: 2,
    capital: 5000,
    max: 4,
    min: 0.5,
    fija: 18,
    exito: 0.2,
    regla: 'calma',
    frase: 'Pocas operaciones y bien pensadas. No me marees.',
  },
  ines: {
    nombre: 'Inés',
    detalle: 'Dueña de una clínica dental',
    negocio: true,
    desde: 2,
    capital: 9000,
    max: 2.5,
    min: 0.5,
    fija: 30,
    exito: 0.15,
    regla: 'sincripto',
    frase: 'De criptomonedas, nada. Y quiero ver resultados.',
  },
  tomas: {
    nombre: 'Tomás',
    detalle: 'Taxista',
    desde: 2,
    capital: 3500,
    max: 5,
    min: 0.7,
    fija: 12,
    exito: 0.25,
    frase: 'Me ha hablado de ti un pasajero. Probemos.',
  },
  marta: {
    nombre: 'Marta',
    detalle: 'Arquitecta',
    desde: 2,
    capital: 7000,
    max: 3,
    min: 0.6,
    fija: 24,
    exito: 0.18,
    regla: 'calma',
    frase: 'Me gusta la gente ordenada. Enséñame cómo trabajas.',
  },
  lola: {
    nombre: 'Lola',
    detalle: 'Dueña de tres bares',
    negocio: true,
    desde: 3,
    capital: 30000,
    max: 4,
    min: 0.6,
    fija: 110,
    exito: 0.16,
    frase: 'Yo entiendo de números. No me vendas humo.',
  },
  rafa: {
    nombre: 'Rafa',
    detalle: 'Exfutbolista',
    desde: 3,
    capital: 45000,
    max: 7,
    min: 1,
    fija: 48,
    exito: 0.28,
    frase: 'En el campo arriesgaba. Aquí también.',
  },
  vega: {
    nombre: 'Fundación Vega',
    detalle: 'Becas para estudiantes',
    desde: 3,
    capital: 60000,
    max: 2,
    min: 0.25,
    fija: 260,
    exito: 0.08,
    regla: 'sinpetroleo',
    frase: 'De este dinero dependen 200 becas. Nada de petróleo, y nada de sustos.',
  },
  estudio: {
    nombre: 'Marín y Asociados',
    detalle: 'Despacho de abogados',
    negocio: true,
    desde: 3,
    capital: 50000,
    max: 3,
    min: 0.5,
    fija: 180,
    exito: 0.14,
    regla: 'sincortos',
    frase: 'No queremos ganar con la caída de nadie.',
  },
};

// Los fondos firman un contrato: ganar un objetivo (%) en unos días, o pagar una penalización
const FONDOS = {
  alba: {
    nombre: 'Universidad Alba',
    detalle: 'Fondo universitario',
    desde: 4,
    capital: 350000,
    max: 2.5,
    min: 0.3,
    fija: 1010,
    exito: 0.06,
    objetivo: 1,
    plazo: 3,
    penaliza: 1800,
    frase: 'Somos pacientes, pero leemos todos los informes.',
  },
  tramontana: {
    nombre: 'Seguros Tramontana',
    detalle: 'Aseguradora',
    desde: 4,
    capital: 500000,
    max: 2,
    min: 0.25,
    fija: 1440,
    exito: 0.05,
    regla: 'sincripto',
    objetivo: 0.8,
    plazo: 3,
    penaliza: 2600,
    frase: 'Vivimos de calcular riesgos. El tuyo también.',
  },
  norte: {
    nombre: 'Pensiones del Norte',
    detalle: 'Fondo de pensiones',
    desde: 4,
    capital: 800000,
    max: 1.5,
    min: 0.2,
    fija: 2400,
    exito: 0.04,
    regla: 'sinpetroleo',
    objetivo: 0.6,
    plazo: 4,
    penaliza: 4500,
    frase: 'Detrás de este dinero hay 12.000 jubilados.',
  },
  aldaba: {
    nombre: 'Banco Aldaba',
    detalle: 'Banco privado',
    desde: 4,
    capital: 600000,
    max: 3.5,
    min: 0.5,
    fija: 1080,
    exito: 0.09,
    objetivo: 1.6,
    plazo: 3,
    penaliza: 4000,
    frase: 'Queremos rentabilidad. Las excusas, por escrito.',
  },
  isla: {
    nombre: 'Fondo Isla Clara',
    detalle: 'Fondo soberano',
    desde: 5,
    capital: 3000000,
    max: 2,
    min: 0.25,
    fija: 12480,
    exito: 0.04,
    objetivo: 0.8,
    plazo: 4,
    penaliza: 24000,
    frase: 'Representamos a un país entero. Pequeño, pero entero.',
  },
  mirador: {
    nombre: 'Caja Mirador',
    detalle: 'Caja de ahorros',
    desde: 5,
    capital: 2200000,
    max: 2.5,
    min: 0.3,
    fija: 8640,
    exito: 0.05,
    objetivo: 1,
    plazo: 3,
    penaliza: 18000,
    frase: 'Nuestros clientes son de pueblo. Trátalos bien.',
  },
  boreal: {
    nombre: 'Capital Boreal',
    detalle: 'Fondo de inversión',
    desde: 5,
    capital: 4000000,
    max: 4,
    min: 0.5,
    fija: 9600,
    exito: 0.08,
    objetivo: 1.8,
    plazo: 3,
    penaliza: 36000,
    frase: 'Si no nos haces ganar tú, lo hará otro.',
  },
  cooperativa: {
    nombre: 'Cooperativa La Vid',
    detalle: 'Agricultores',
    desde: 5,
    capital: 1800000,
    max: 2,
    min: 0.25,
    fija: 8160,
    exito: 0.05,
    regla: 'sincortos',
    objetivo: 0.7,
    plazo: 4,
    penaliza: 12000,
    frase: 'Sabemos esperar a la cosecha.',
  },
  oceano: {
    nombre: 'Reaseguros Océano',
    detalle: 'Reaseguradora',
    desde: 5,
    capital: 5000000,
    max: 1.5,
    min: 0.2,
    fija: 19200,
    exito: 0.03,
    regla: 'sincripto',
    objetivo: 0.6,
    plazo: 4,
    penaliza: 45000,
    frase: 'Nosotros aseguramos a las aseguradoras.',
  },
};
const ficha = (id) => CLIENTES[id] || FONDOS[id];

const REGLAS = {
  calma: 'No quiere más de 6 operaciones al día',
  sincripto: 'No quiere criptomonedas',
  sinpetroleo: 'No quiere petróleo',
  sincortos: 'No quiere ganar con las caídas',
};
const MAX_OPERACIONES = 6;

const PERSONAS = {
  leo: {
    nombre: 'Leo',
    detalle: 'Programador. Los bots pagan la mitad de comisiones.',
    rol: 'gestor',
    acierto: 0.68,
    sueldo: 18,
    desde: 2,
  },
  sara: {
    nombre: 'Sara',
    mujer: true,
    detalle: 'Analista. Reacciona a las noticias antes que nadie.',
    rol: 'gestor',
    acierto: 0.78,
    sueldo: 18,
    desde: 2,
  },
  nora: {
    nombre: 'Nora',
    mujer: true,
    detalle: 'Recién titulada. Empieza floja y mejora cada día.',
    rol: 'gestor',
    acierto: 0.6,
    sueldo: 14,
    desde: 2,
  },
  omar: {
    nombre: 'Omar',
    detalle: 'Gestor de riesgos. Corta las pérdidas antes de llegar al límite.',
    rol: 'riesgos',
    sueldo: 42,
    desde: 3,
  },
  irene: {
    nombre: 'Irene',
    mujer: true,
    detalle: 'Analista de noticias. Distingue los rumores falsos.',
    rol: 'noticias',
    sueldo: 38,
    desde: 3,
  },
  dani: {
    nombre: 'Dani',
    detalle: 'Operador quant. Consigue mejores precios al operar.',
    rol: 'quant',
    sueldo: 46,
    desde: 3,
  },
  clara: {
    nombre: 'Clara',
    mujer: true,
    detalle: 'Gestora con quince años de experiencia.',
    rol: 'gestor',
    acierto: 0.78,
    sueldo: 60,
    desde: 3,
  },
  bruno: {
    nombre: 'Bruno',
    detalle: 'Gestor de fondos. Serio y constante.',
    rol: 'gestor',
    acierto: 0.8,
    sueldo: 190,
    desde: 4,
  },
  rosa: {
    nombre: 'Rosa',
    mujer: true,
    detalle: 'Treinta años en un banco. Conoce a todo el mundo.',
    rol: 'gestor',
    acierto: 0.82,
    sueldo: 240,
    desde: 4,
  },
};
const ROLES = { gestor: 'Lleva cuentas', riesgos: 'Riesgos', noticias: 'Noticias', quant: 'Quant' };

// Jefaturas de la fase 4: quien la ocupa decide solo y te deja los dilemas importantes
const AREAS = {
  operaciones: {
    nombre: 'Jefe de operaciones',
    nombreMujer: 'Jefa de operaciones',
    detalle: 'Lleva hasta 5 cuentas sin cansarse y resuelve los problemas menores.',
  },
  clientes: {
    nombre: 'Jefe de clientes',
    nombreMujer: 'Jefa de clientes',
    detalle: 'Atiende las llamadas y cuida la confianza cada día.',
  },
  riesgos: {
    nombre: 'Jefe de riesgos',
    nombreMujer: 'Jefa de riesgos',
    detalle: 'Corta pérdidas y perdona un fallo en cada auditoría.',
  },
};

// El cargo tal y como se escribe para esa persona
const cargo = (id, area) => (PERSONAS[id].mujer ? AREAS[area].nombreMujer : AREAS[area].nombre);

// Mejoras que se pagan con experiencia. c: coste, g: cuánto se encarece, m: máximo
const MEJORAS_XP = {
  curso: {
    nombre: 'Formar al equipo',
    detalle: 'Todos aciertan un poco más',
    c: 120,
    g: 1.9,
    m: 4,
    desde: 2,
  },
  rutina: {
    nombre: 'Organizar el trabajo',
    detalle: '+0,8 de experiencia por segundo',
    c: 60,
    g: 1.6,
    m: 8,
    desde: 2,
  },
  cortos: {
    nombre: 'Posiciones cortas',
    detalle: 'Ganar cuando algo baja. Si sube, pierdes',
    c: 140,
    g: 1,
    m: 1,
    desde: 2,
  },
  pizarra: {
    nombre: 'Análisis avanzado',
    detalle: 'El pronóstico acierta el 85 %, no el 70 %',
    c: 200,
    g: 1,
    m: 1,
    desde: 2,
  },
  tarifa: {
    nombre: 'Negociar con el bróker',
    detalle: 'Reduce las comisiones a la mitad',
    c: 260,
    g: 3,
    m: 2,
    desde: 2,
  },
  algoritmo: {
    nombre: 'Afinar los algoritmos',
    detalle: 'Los bots descartan más señales falsas',
    c: 350,
    g: 2,
    m: 3,
    desde: 3,
  },
};

// Compras con la caja
const COMPRAS = {
  calor: { nombre: 'Calefactor', detalle: 'El equipo se cansa menos', c: 45, desde: 2, hasta: 2 },
  sofa: { nombre: 'Sofá', detalle: 'El equipo descansa mejor al cerrar', c: 60, desde: 2, hasta: 2 },
  fibra: { nombre: 'Fibra', detalle: 'Mejores precios al operar', c: 70, desde: 2, hasta: 3 },
  neon: {
    nombre: 'Rótulo de neón',
    detalle: 'Los clientes nuevos llegan con +10 de confianza',
    c: 80,
    desde: 2,
    hasta: 2,
  },
  bot2: { nombre: 'Segundo bot', detalle: 'Puede llevar a otro cliente', c: 90, desde: 2, hasta: 3 },
  bot3: { nombre: 'Tercer bot', detalle: 'Y a otro más', c: 160, desde: 2, hasta: 4 },
  servidor: {
    nombre: 'Servidor propio',
    detalle: 'Menos retraso: mejores precios en todas las cuentas',
    c: 650,
    desde: 3,
    hasta: 4,
  },
  sai: { nombre: 'SAI', detalle: 'Baterías: los apagones dejan de afectarte', c: 420, desde: 3, hasta: 4 },
  ticker: {
    nombre: 'Pantalla de cotizaciones',
    detalle: 'El equipo reacciona antes a las noticias',
    c: 500,
    desde: 3,
    hasta: 4,
  },
  descanso: {
    nombre: 'Zona de descanso',
    detalle: 'El equipo se cansa menos y descansa mejor',
    c: 550,
    desde: 3,
    hasta: 4,
  },
  refrigera: {
    nombre: 'Sala refrigerada',
    detalle: 'Reduce a la mitad el coste de operar con bots',
    c: 3500,
    desde: 4,
    hasta: 4,
  },
  sucursal: {
    nombre: 'Sucursal en Asia',
    detalle: 'Índice, oro y petróleo también de noche, sin cansar a nadie',
    c: 6000,
    desde: 4,
    hasta: 4,
  },
  juntas: {
    nombre: 'Sala de juntas',
    detalle: 'Los fondos nuevos llegan con +10 de confianza',
    c: 4000,
    desde: 4,
    hasta: 4,
  },
};

// Torre de la fase 5
const DEPARTAMENTOS = {
  servidores: {
    nombre: 'Servidores',
    planta: 1,
    detalle: 'Mejores precios y menos caídas',
    carga: 'bots y cuentas',
  },
  trading: {
    nombre: 'Mesa de trading',
    planta: 2,
    detalle: 'Cuánto acierta la torre al invertir',
    carga: 'cuentas',
  },
  investigacion: {
    nombre: 'Investigación e IA',
    planta: 3,
    detalle: 'Genera investigación para desbloquear tecnología',
    carga: '',
  },
  riesgo: {
    nombre: 'Riesgo y legal',
    planta: 4,
    detalle: 'Corta pérdidas y prepara las auditorías',
    carga: 'dinero gestionado',
  },
  comercial: {
    nombre: 'Clientes y comercial',
    planta: 5,
    detalle: 'Trae fondos y cuida la confianza',
    carga: 'cuentas',
  },
};
const PRESUPUESTOS = ['Mínimo', 'Normal', 'Alto', 'Máximo'];
const TECNOLOGIAS = {
  lectura: { nombre: 'Lectura automática de noticias', detalle: 'Detecta los rumores falsos', c: 120 },
  ejecucion: { nombre: 'Ejecución inteligente', detalle: 'Operar cuesta la mitad', c: 200 },
  predictor: { nombre: 'Modelo de tendencias', detalle: 'La torre acierta un 5 % más', c: 320 },
  cobertura: { nombre: 'Cobertura automática', detalle: 'Las crisis golpean la mitad', c: 450 },
  asistente: {
    nombre: 'Asistente para clientes',
    detalle: 'La confianza baja la mitad en los días malos',
    c: 600,
  },
};

// [mercado, sentido, titular]
const NOTICIAS = [
  ['BTC', 1, 'Un fondo enorme compra bitcoin'],
  ['BTC', -1, 'Deja de funcionar una gran plataforma de criptomonedas'],
  ['BTC', 1, 'Varias tiendas empiezan a aceptar bitcoin'],
  ['BTC', -1, 'Un país estudia limitar los pagos con criptomonedas'],
  ['PIX', 1, 'Tres hospitales contratan el programa de Pixunte'],
  ['PIX', -1, 'Un fallo deja sin servicio a los clientes de Pixunte'],
  ['PIX', 1, 'Pixunte agota las plazas de su nuevo servicio'],
  ['PIX', -1, 'Dimite la directora técnica de Pixunte'],
  ['GAL', 1, 'Galeón abrirá 40 tiendas este año'],
  ['GAL', -1, 'Huelga de transportistas: faltan productos en Galeón'],
  ['GAL', 1, 'Más familias cambian a la marca blanca de Galeón'],
  ['GAL', -1, 'Galeón retira un lote de yogures por un error de etiquetado'],
  ['KIL', 1, 'Sube el precio de la luz'],
  ['KIL', -1, 'Un juzgado paraliza el mayor parque de Kilovento'],
  ['KIL', 1, 'Kilovento venderá energía a una red de trenes'],
  ['KIL', -1, 'Semana sin viento ni sol en casi todo el país'],
  ['IDX', 1, 'El paro baja más de lo previsto'],
  ['IDX', -1, 'Los bancos centrales suben los tipos de interés'],
  ['IDX', 1, 'Los beneficios de las empresas sorprenden para bien'],
  ['IDX', -1, 'Las fábricas reciben menos pedidos'],
  ['ORO', 1, 'Los inversores buscan refugio'],
  ['ORO', -1, 'Vuelve la calma: los inversores dejan el oro'],
  ['ORO', 1, 'Varios bancos centrales compran oro'],
  ['ORO', -1, 'Una mina gigante aumenta su producción'],
  ['PET', 1, 'Una avería cierra un oleoducto'],
  ['PET', -1, 'Los países productores acuerdan sacar más petróleo'],
  ['PET', 1, 'Una tormenta paraliza varias plataformas'],
  ['PET', -1, 'Las reservas de petróleo están más llenas de lo esperado'],
];

// Dilemas. Los efectos son datos: los interpreta aplicaEfecto() en el motor.
//   caja: se multiplica por la escala de la fase. dias: días de gastos. apagon: minutos sin operar.
//   con: a qué clientes puede referirse {peor}: 'fondo' o 'negocio'
//   leve: lo puede resolver un jefe de operaciones (con la opción `auto`)
//   forzoso: se paga aunque no haya caja (multas y subidas de precio); lo demás hay que poder pagarlo
//   azar: { p, si, no, txtSi, txtNo } tira una moneda trucada
const ESCALA = { 2: 1, 3: 7, 4: 45, 5: 420 };
const EVENTOS = {
  apagon: {
    fases: [2, 3, 4],
    leve: true,
    auto: 0,
    evita: 'sai',
    titulo: 'Se va la luz',
    texto: 'Todo se apaga de golpe. Las posiciones siguen abiertas y nadie puede tocarlas.',
    opciones: [
      { t: 'Alquilar un generador', d: 'Cuesta {caja} y seguís trabajando', ef: { caja: -30 } },
      { t: 'Esperar a que vuelva', d: 'Dos horas sin poder operar', ef: { apagon: 120 } },
    ],
  },
  panico: {
    fases: [2, 3],
    titulo: '{peor} entra en pánico',
    texto: 'Ha leído en internet que viene una crisis y quiere sacarlo todo ahora mismo.',
    opciones: [
      {
        t: 'Vender sus posiciones',
        d: 'Se tranquiliza (+6), pero sale del mercado',
        ef: { confianzaPeor: 6, vendePeor: 1 },
      },
      {
        t: 'Convencerle de aguantar',
        d: 'Puede salir bien (+10) o muy mal (−14)',
        azar: {
          p: 0.55,
          si: { confianzaPeor: 10 },
          no: { confianzaPeor: -14 },
          txtSi: 'Respira hondo y te da las gracias.',
          txtNo: 'Cuelga sin despedirse.',
        },
      },
    ],
  },
  rival: {
    fases: [2, 3],
    pide: 'socio',
    titulo: 'Quieren llevarse a {socio}',
    texto: 'Otra empresa le ofrece más dinero y una mesa que no cojea.',
    opciones: [
      {
        t: 'Subirle el sueldo',
        d: 'Cobrará {sueldo} más cada día. +15 de ánimo',
        ef: { sueldoSocio: 8, animoSocio: 15 },
      },
      {
        t: 'Recordarle de dónde venís',
        d: 'Si está contento se queda; si no, se va',
        azar: {
          p: 'animoSocio',
          si: { animoSocio: 10 },
          no: { socioFuera: 1 },
          txtSi: '«Yo no me voy de aquí», te dice.',
          txtNo: 'Recoge sus cosas. Lo siente de verdad.',
        },
      },
    ],
  },
  vecino: {
    fases: [2],
    leve: true,
    auto: 0,
    titulo: 'El vecino se queja',
    texto: 'Dice que los ventiladores no le dejan dormir y que va a llamar al ayuntamiento.',
    opciones: [
      { t: 'Comprar aislante', d: 'Cuesta {caja}', ef: { caja: -20 } },
      {
        t: 'Ignorarlo',
        d: 'La mitad de las veces acaba en multa',
        azar: {
          p: 0.5,
          si: {},
          no: { caja: -60 },
          txtSi: 'No vuelve a decir nada.',
          txtNo: 'Llega una multa.',
        },
      },
    ],
  },
  coche: {
    fases: [2],
    unico: true,
    titulo: 'Aparece el dueño del coche',
    texto: 'Es un señor mayor. Dice que era de su padre y que no tiene dónde dejarlo.',
    opciones: [
      { t: 'Que se quede aquí', d: 'El equipo le coge cariño: +12 de ánimo', ef: { animo: 12 } },
      {
        t: 'Cobrarle por guardarlo',
        d: 'Ganas {caja}, pero al equipo le parece feo (−8)',
        ef: { caja: 45, animo: -8 },
      },
    ],
  },
  fusion: {
    fases: [3, 4],
    titulo: 'Una fusión que nadie sabe',
    texto:
      'Un cliente te cuenta en una cena que su empresa va a comprar a otra. Se anuncia el lunes. Operar con eso es ilegal.',
    opciones: [
      {
        t: 'Usar la información',
        d: 'Ganas {caja} seguro. Queda una mancha para la próxima auditoría',
        ef: { caja: 70, expediente: 1 },
      },
      {
        t: 'No usarla',
        d: 'El cliente se ofende: −6 de confianza en todas las cuentas. +6 de reputación',
        ef: { confianza: -6, reputacion: 6 },
      },
    ],
  },
  informe: {
    fases: [3, 4],
    titulo: 'El informe ha salido feo',
    texto:
      'Toca enviar resultados y no son buenos. Alguien propone cambiar las fechas para que parezcan mejores.',
    opciones: [
      {
        t: 'Enviarlo tal cual',
        d: '−7 de confianza, +5 de reputación',
        ef: { confianza: -7, reputacion: 5 },
      },
      {
        t: 'Maquillarlo',
        d: '+5 de confianza. Es ilegal y mancha la próxima auditoría',
        ef: { confianza: 5, expediente: 1 },
      },
    ],
  },
  noches: {
    fases: [3, 4],
    leve: true,
    auto: 0,
    titulo: 'Semana de noches largas',
    texto: 'Hay el doble de trabajo y las mismas manos.',
    opciones: [
      { t: 'Pagar horas extra', d: 'Cuesta {caja}', ef: { caja: -22 } },
      { t: 'Pedir el esfuerzo gratis', d: '−20 de ánimo en todo el equipo', ef: { animo: -20 } },
    ],
  },
  broker: {
    fases: [3],
    titulo: 'Un sobre encima de la mesa',
    texto:
      'Un bróker te ofrece dinero por enviarle a él todas las operaciones, aunque sus precios sean peores.',
    opciones: [
      {
        t: 'Aceptarlo',
        d: 'Ganas {caja}. Es ilegal y mancha la próxima auditoría',
        ef: { caja: 60, expediente: 1 },
      },
      {
        t: 'Rechazarlo',
        d: 'Te sube las tarifas: {caja}. +6 de reputación',
        forzoso: true,
        ef: { caja: -18, reputacion: 6 },
      },
    ],
  },
  prensa: {
    fases: [3, 4, 5],
    titulo: 'Llama una periodista',
    texto: 'Prepara un reportaje sobre empresas que crecen demasiado rápido.',
    opciones: [
      {
        t: 'Dar la cara',
        d: 'Puede darte +10 de reputación o quitarte 6',
        azar: {
          p: 0.6,
          si: { reputacion: 10 },
          no: { reputacion: -6 },
          txtSi: 'Sale un retrato honesto. Te llama gente nueva.',
          txtNo: 'El titular es peor que el reportaje.',
        },
      },
      { t: 'No hacer declaraciones', d: 'Se publica igual: −3 de reputación', ef: { reputacion: -3 } },
    ],
  },
  grito: {
    fases: [3],
    titulo: 'Un cliente le grita al equipo',
    texto: '{peor} ha perdido los papeles con quien lleva su cuenta. No es la primera vez.',
    opciones: [
      {
        t: 'Ponerle límites',
        d: '−10 de confianza con ese cliente, +14 de ánimo',
        ef: { confianzaPeor: -10, animo: 14 },
      },
      {
        t: 'Pedir paciencia al equipo',
        d: 'El cliente sigue contento. −14 de ánimo',
        ef: { confianzaPeor: 3, animo: -14 },
      },
    ],
  },
  rescate: {
    fases: [4],
    con: 'fondo',
    titulo: '{peor} quiere irse antes de tiempo',
    texto: 'Han cambiado de director y quieren salir. El contrato te permite cobrarles una penalización.',
    opciones: [
      {
        t: 'Cobrarles lo firmado',
        d: 'Ganas {caja} y se marchan. −8 de reputación',
        ef: { caja: 45, reputacion: -8, seVaPeor: 1 },
      },
      {
        t: 'Negociar una salida amable',
        d: 'Cuesta {caja}. +9 de reputación y se quedan',
        ef: { caja: -30, reputacion: 9, confianza: 3 },
      },
    ],
  },
  automatiza: {
    fases: [4],
    titulo: 'Un consultor propone despidos',
    texto: 'Dice que la mitad del trabajo lo puede hacer un programa.',
    opciones: [
      {
        t: 'Hacerle caso',
        d: 'Ahorras {caja}. −28 de ánimo en todo el equipo',
        ef: { caja: 60, animo: -28 },
      },
      {
        t: 'Quedarte con tu gente',
        d: 'Pierdes el contrato del consultor: {caja}. +14 de ánimo',
        forzoso: true,
        ef: { caja: -25, animo: 14 },
      },
    ],
  },
  fichaje: {
    fases: [4, 5],
    titulo: 'Un inspector busca trabajo',
    texto: 'El hombre que te audita pregunta, como quien no quiere la cosa, si contratáis.',
    opciones: [
      {
        t: 'Prometerle un puesto',
        d: 'La próxima auditoría llega dos días más tarde. Mancha tu expediente',
        ef: { auditoriaEn: 2, expediente: 1 },
      },
      {
        t: 'Cambiar de tema',
        d: 'La auditoría se adelanta un día. +6 de reputación',
        ef: { auditoriaEn: -1, reputacion: 6 },
      },
    ],
  },
  ataque: {
    fases: [4, 5],
    titulo: 'Los ordenadores piden un rescate',
    texto: 'Alguien abrió un correo que no debía y todo está cifrado.',
    opciones: [
      { t: 'Pagar', d: 'Cuesta {caja} y quizá vuelvan. −4 de reputación', ef: { caja: -80, reputacion: -4 } },
      { t: 'Restaurar las copias', d: 'Cuatro horas sin operar', ef: { apagon: 240 } },
    ],
  },
  obras: {
    fases: [3, 4],
    leve: true,
    auto: 0,
    titulo: 'Obras en el piso de arriba',
    texto: 'Empiezan a las ocho en punto. El taladro tiene su propio horario de trabajo.',
    opciones: [
      { t: 'Alquilar una sala tranquila', d: 'Cuesta {caja}', ef: { caja: -18 } },
      { t: 'Aguantar', d: '−10 de ánimo en todo el equipo', ef: { animo: -10 } },
    ],
  },
  sueldos: {
    fases: [3, 4],
    titulo: 'Un correo para todos, sin querer',
    texto: 'Alguien ha mandado la hoja de los sueldos a toda la empresa. Nadie dice nada. Eso es lo malo.',
    opciones: [
      { t: 'Compensar a quien cobra menos', d: 'Cuesta {caja}. +10 de ánimo', ef: { caja: -26, animo: 10 } },
      { t: 'Pedir disculpas y seguir', d: '−12 de ánimo en todo el equipo', ef: { animo: -12 } },
    ],
  },
  podcast: {
    fases: [3, 4],
    titulo: 'Te invitan a un pódcast',
    texto: 'Una hora de charla en directo. La última invitada dimitió al día siguiente.',
    opciones: [
      {
        t: 'Ir tú',
        d: 'Puede darte +8 de reputación o quitarte 5',
        azar: {
          p: 0.6,
          si: { reputacion: 8 },
          no: { reputacion: -5 },
          txtSi: 'Cuentas lo del garaje y la gente se ríe contigo.',
          txtNo: 'Te preguntan por las comisiones y tardas demasiado en contestar.',
        },
      },
      { t: 'Que vaya alguien del equipo', d: 'Le hace ilusión: +8 de ánimo', ef: { animo: 8 } },
    ],
  },
  visitaColegio: {
    fases: [5],
    titulo: 'Un colegio quiere ver la torre',
    texto: 'Es el del barrio del garaje. Treinta niños, dos profesores y una lista de preguntas.',
    opciones: [
      {
        t: 'Abrirles la puerta',
        d: 'Cuesta {caja} parar una mañana. +7 de reputación',
        ef: { caja: -12, reputacion: 7 },
      },
      { t: 'Decir que ahora no', d: '−3 de reputación', ef: { reputacion: -3 } },
    ],
  },
  calorServidores: {
    fases: [5],
    titulo: 'Cuarenta grados en la planta 1',
    texto: 'El aire acondicionado de los servidores se ha rendido antes que nadie.',
    opciones: [
      { t: 'Traer refrigeración de urgencia', d: 'Cuesta {caja}', ef: { caja: -45 } },
      { t: 'Apagar hasta que enfríe', d: 'Tres horas sin operar', ef: { apagon: 180 } },
    ],
  },
  investigadora: {
    fases: [5],
    titulo: 'Tu mejor investigadora tiene otra oferta',
    texto: 'Es de una universidad. Cobraría la mitad y dormiría el doble.',
    opciones: [
      {
        t: 'Pagarle un laboratorio propio',
        d: 'Cuesta {caja}. +60 de investigación',
        ef: { caja: -70, investigacion: 60 },
      },
      {
        t: 'Desearle suerte',
        d: '−30 de investigación, +5 de reputación',
        ef: { investigacion: -30, reputacion: 5 },
      },
    ],
  },
  sinPreguntas: {
    fases: [5],
    titulo: 'Un cliente que no quiere preguntas',
    texto: 'Trae mucho dinero en muchas cuentas pequeñas. Pide que nadie mire de dónde sale.',
    opciones: [
      {
        t: 'No preguntar',
        d: 'Ganas {caja}. Es ilegal y mancha tu expediente',
        ef: { caja: 110, expediente: 1 },
      },
      { t: 'Cerrarle la puerta', d: '+6 de reputación', ef: { reputacion: 6 } },
    ],
  },
  equipoBarrio: {
    fases: [5],
    titulo: 'El equipo del barrio busca patrocinador',
    texto: 'Llevan once derrotas seguidas. Aseguran que es cuestión de botas.',
    opciones: [
      {
        t: 'Poner el nombre en la camiseta',
        d: 'Cuesta {caja}. Suele caer bien',
        azar: {
          p: 0.75,
          si: { caja: -20, reputacion: 9 },
          no: { caja: -20, reputacion: 3 },
          txtSi: 'Empatan. El barrio entero lo celebra.',
          txtNo: 'Doce derrotas. Al menos las botas son bonitas.',
        },
      },
      { t: 'Mandarles un balón', d: 'Un detalle: +1 de reputación', ef: { reputacion: 1 } },
    ],
  },
  compra: {
    fases: [5],
    pide: 'fondoLibre',
    titulo: 'Una gestora pequeña está en venta',
    texto: 'Tiene buenos clientes, malas cuentas y prisa.',
    opciones: [
      {
        t: 'Comprarlo',
        d: 'Cuesta {caja}. Llega un fondo nuevo, y más trabajo para todos',
        ef: { caja: -160, fondoNuevo: 1 },
      },
      { t: 'Dejarlo pasar', d: 'Lo compra otro: −4 de confianza en tus cuentas', ef: { confianza: -4 } },
    ],
  },
  ciudad: {
    fases: [5],
    titulo: 'Abrir en otra ciudad',
    texto: 'Tu equipo comercial tiene el local visto. Solo falta tu firma.',
    opciones: [
      { t: 'Firmar', d: 'Cuesta {caja}. +8 de reputación', ef: { caja: -90, reputacion: 8 } },
      { t: 'Crecer más despacio', d: 'Ahorras el dinero. −3 de reputación', ef: { reputacion: -3 } },
    ],
  },
  modelo: {
    fases: [5],
    titulo: 'Funciona, pero nadie sabe por qué',
    texto: 'Investigación tiene un modelo que acierta mucho. No pueden explicar cómo decide.',
    opciones: [
      {
        t: 'Usarlo ya',
        d: '+90 de investigación. Riesgo lo apunta en tu expediente',
        ef: { investigacion: 90, expediente: 1 },
      },
      {
        t: 'Exigir que se entienda',
        d: '+25 de investigación y +5 de reputación',
        ef: { investigacion: 25, reputacion: 5 },
      },
    ],
  },
  fuga: {
    fases: [5],
    titulo: 'Se ha filtrado una lista de clientes',
    texto: 'Todavía no lo sabe nadie de fuera.',
    opciones: [
      { t: 'Avisar hoy mismo', d: '−8 de confianza, +8 de reputación', ef: { confianza: -8, reputacion: 8 } },
      {
        t: 'Callar y arreglarlo',
        d: 'Nadie se entera, de momento. Mancha tu expediente',
        ef: { expediente: 1 },
      },
    ],
  },
};
