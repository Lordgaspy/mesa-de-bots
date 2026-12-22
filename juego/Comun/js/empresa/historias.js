// HISTORIAS: lo que pasa con las personas, el rival y las decisiones que tomaste hace días.
// Son dilemas como los de datos.js, pero `oculto`: no salen al azar, los trae algo que ha ocurrido antes.
//   luego: { evento, dias }  deja una consecuencia para más adelante
//   quien: persona que debe seguir en la empresa para que ocurra
//   vinculo: cuánto cambia su relación contigo (0 a 100, empieza en 50)

const RIVAL = { nombre: 'Nimbia', directora: 'Vera' };

const ESTILOS = {
  prudente: {
    nombre: 'Prudente',
    detalle: 'Los clientes se enfadan un 25 % menos. Cobras un 15 % menos de éxito.',
    enfado: 0.75,
    exito: 0.85,
    cansancio: 1,
    bots: 1,
  },
  agresiva: {
    nombre: 'Agresiva',
    detalle: 'Cobras un 25 % más de éxito. Los clientes se enfadan un 25 % más.',
    enfado: 1.25,
    exito: 1.25,
    cansancio: 1,
    bots: 1,
  },
  automatica: {
    nombre: 'Automatizada',
    detalle: 'Operar con bots cuesta la mitad. Tu gente se cansa un 25 % más.',
    enfado: 1,
    exito: 1,
    cansancio: 1.25,
    bots: 0.5,
  },
};

// Primer capítulo de cada persona. Empieza cuando lleva unos días contigo
const ARCOS = {
  sara: 'sara1',
  leo: 'leo1',
  nora: 'nora1',
  omar: 'omar1',
  irene: 'irene1',
  dani: 'dani1',
  clara: 'clara1',
  bruno: 'bruno1',
  rosa: 'rosa1',
};

const HISTORIAS = {
  estilo: {
    titulo: '¿Qué empresa quieres ser?',
    texto: 'Te piden que lo pongas en la tarjeta de visita. No se puede cambiar después.',
    opciones: Object.entries(ESTILOS).map(([id, x]) => ({
      t: x.nombre,
      d: x.detalle,
      ef: { estilo: id },
    })),
  },

  // ---------- Sara: quiere montar lo suyo ----------
  sara1: {
    quien: 'sara',
    titulo: 'La libreta de Sara',
    texto: 'Se la ha dejado abierta. Hay un plan para montar su propia empresa, con números y todo.',
    opciones: [
      {
        t: 'Preguntarle por ella',
        d: 'Puede ser incómodo, pero es de frente',
        ef: { vinculo: 15 },
        luego: { evento: 'sara2', dias: 2 },
      },
      {
        t: 'Cerrarla y callar',
        d: 'Ya lo contará si quiere',
        ef: { vinculo: -10 },
        luego: { evento: 'sara2b', dias: 3 },
      },
    ],
  },
  sara2: {
    quien: 'sara',
    titulo: 'Sara te enseña el plan',
    texto: '«Es bueno», te dice. Y tiene razón: es muy bueno. Falta una cosa, y es dinero.',
    opciones: [
      {
        t: 'Hacerla socia de verdad',
        d: 'Cuesta {caja}. Se queda para siempre y trabaja mejor',
        ef: { caja: -40, vinculo: 35, nivel: 4, marca: 'saraSocia' },
      },
      {
        t: 'Pedirle que espere',
        d: 'Ahora no es el momento',
        ef: { vinculo: -8 },
        luego: { evento: 'sara3', dias: 4 },
      },
    ],
  },
  sara2b: {
    quien: 'sara',
    titulo: 'La libreta ya tiene nombre',
    texto: 'Un cliente te pregunta, sin mala intención, cuándo abre Sara su empresa.',
    opciones: [
      {
        t: 'Hablar con ella hoy',
        d: 'Depende de cómo la hayas tratado',
        azar: {
          p: 'vinculo',
          si: { vinculo: 15, animoDe: 10 },
          no: { vinculo: -5 },
          txtSi: '«Pensaba que no te importaba.» Se queda.',
          txtNo: '«Llegas tarde», te dice, pero no se va todavía.',
        },
        luego: { evento: 'sara3', dias: 4 },
      },
      {
        t: 'Despediros bien',
        d: 'Se va hoy y quedáis en buenos términos. +4 de reputación',
        ef: { fuera: 1, reputacion: 4, marca: 'saraAmiga' },
        luego: { evento: 'sara4', dias: 5 },
      },
    ],
  },
  sara3: {
    quien: 'sara',
    titulo: 'Sara se decide',
    texto: 'Ha encontrado local. Es pequeño y huele a humedad. Le brillan los ojos.',
    opciones: [
      {
        t: 'Ayudarla a mudarse',
        d: 'Se va, pero no la pierdes',
        ef: { fuera: 1, marca: 'saraAmiga', reputacion: 3 },
        luego: { evento: 'sara4', dias: 4 },
      },
      {
        t: 'Ofrecerle más dinero',
        d: 'Cobrará {sueldo} más al día. Si no confía en ti, se irá igual',
        azar: {
          p: 'vinculo',
          si: { sueldoDe: 14, vinculo: 5, marca: 'saraSeQueda' },
          no: { fuera: 1, marca: 'saraEnfadada', rival: 8 },
          txtSi: 'Guarda la libreta en un cajón. No la tira.',
          txtNo: `«No era por el dinero.» Firma con ${RIVAL.nombre}.`,
        },
      },
    ],
  },
  sara4: {
    titulo: 'Llega una carta de Sara',
    texto: 'Su empresa ya tiene seis clientes. A dos de ellos les ha hablado de ti.',
    opciones: [
      {
        t: 'Recomendaros el uno al otro',
        d: '+8 de reputación y +5 de confianza',
        ef: { reputacion: 8, confianza: 5 },
      },
      {
        t: 'Invertir en su empresa',
        d: 'Cuesta {caja}. +14 de reputación',
        ef: { caja: -35, reputacion: 14 },
      },
    ],
  },

  // ---------- Leo: programa demasiado ----------
  leo1: {
    quien: 'leo',
    titulo: 'El bot secreto de Leo',
    texto: 'Lleva noches programando uno que opera solo mientras todos duermen. No te lo había dicho.',
    opciones: [
      {
        t: 'Dejarle probar',
        d: '+80 de experiencia. A ver qué pasa',
        ef: { vinculo: 14, experiencia: 80 },
        luego: { evento: 'leo2', dias: 3 },
      },
      {
        t: 'Pedirle que lo apague',
        d: 'Es dinero de otros. +3 de reputación',
        ef: { vinculo: -10, reputacion: 3 },
        luego: { evento: 'leo2b', dias: 4 },
      },
    ],
  },
  leo2: {
    quien: 'leo',
    titulo: 'El bot ha comprado trescientas veces',
    texto: 'La misma acción, toda la noche. Leo está blanco.',
    opciones: [
      {
        t: 'Asumirlo como tuyo',
        d: 'Cuesta {caja}. Leo no lo olvidará',
        ef: { caja: -30, vinculo: 25, marca: 'leoFiel', nivel: 2 },
        luego: { evento: 'leo3', dias: 4 },
      },
      {
        t: 'Que dé la cara él',
        d: 'Te ahorras el dinero. −20 de ánimo para Leo',
        ef: { vinculo: -25, animoDe: -20, reputacion: -3 },
      },
    ],
  },
  leo2b: {
    quien: 'leo',
    titulo: 'Leo quiere enseñarte algo',
    texto: 'Ha rehecho el bot con límites, alarmas y un botón rojo enorme. «Ahora sí», te dice.',
    opciones: [
      {
        t: 'Ponerlo en marcha',
        d: '+150 de experiencia',
        ef: { experiencia: 150, vinculo: 18, marca: 'leoFiel', nivel: 2 },
      },
      { t: 'Mejor no', d: 'Prefieres no arriesgar', ef: { vinculo: -8 } },
    ],
  },
  leo3: {
    quien: 'leo',
    titulo: 'Leo publica su código',
    texto: 'Quiere regalarlo en internet. También lo usará la competencia.',
    opciones: [
      {
        t: 'Animarle',
        d: '+10 de reputación. El rival también lo aprovecha',
        ef: { reputacion: 10, vinculo: 12, rival: 5 },
      },
      { t: 'Pedirle que no', d: 'Ventaja para ti. Leo se lo guarda', ef: { vinculo: -10, rival: -5 } },
    ],
  },

  // ---------- Nora: su primer error ----------
  nora1: {
    quien: 'nora',
    titulo: 'El primer error de Nora',
    texto: 'Puso un cero de más. El cliente aún no lo sabe y ella no ha dormido.',
    opciones: [
      {
        t: 'Cubrir la pérdida',
        d: 'Cuesta {caja}. Aprende de golpe',
        ef: { caja: -14, vinculo: 22, nivel: 3, marca: 'noraFiel' },
        luego: { evento: 'nora2', dias: 4 },
      },
      {
        t: 'Echarle la bronca',
        d: 'No volverá a pasar. Tampoco volverá a preguntar',
        ef: { vinculo: -20, nivel: 1, animoDe: -15 },
        luego: { evento: 'nora2b', dias: 4 },
      },
    ],
  },
  nora2: {
    quien: 'nora',
    titulo: 'Nora rechaza una oferta',
    texto: `${RIVAL.nombre} le ofrecía el doble. «Ya tengo trabajo», les dijo. Te enteras por otra persona.`,
    opciones: [
      { t: 'Darle las gracias', d: '+12 de ánimo para todo el equipo', ef: { animo: 12, vinculo: 10 } },
      {
        t: 'Subirle el sueldo',
        d: 'Cobrará {sueldo} más al día y mejora',
        ef: { sueldoDe: 6, vinculo: 18, nivel: 3 },
      },
    ],
  },
  nora2b: {
    quien: 'nora',
    titulo: 'Nora trae una carta',
    texto: `${RIVAL.nombre} le ofrece el doble. Ha venido a decírtelo ella misma.`,
    opciones: [
      {
        t: 'Pedirle perdón',
        d: 'Depende de cuánto confíe en ti',
        azar: {
          p: 'vinculo',
          si: { vinculo: 25, animoDe: 20 },
          no: { fuera: 1, rival: 6 },
          txtSi: 'Rompe la carta. «Era lo único que quería oír.»',
          txtNo: 'Te da la mano y se va.',
        },
      },
      {
        t: 'Igualar la oferta',
        d: 'Cobrará {sueldo} más al día',
        ef: { sueldoDe: 14, vinculo: 5 },
      },
    ],
  },

  // ---------- Omar: lo que pasó en el banco ----------
  omar1: {
    quien: 'omar',
    titulo: 'Omar no quiere firmar',
    texto: 'El informe de riesgos está bien, pero no lo firma. «La última vez que firmé algo…», y se calla.',
    opciones: [
      {
        t: 'Firmar tú',
        d: 'La responsabilidad es tuya',
        ef: { vinculo: 20 },
        luego: { evento: 'omar2', dias: 3 },
      },
      {
        t: 'Insistir',
        d: 'Es su trabajo. −10 de ánimo para Omar',
        ef: { vinculo: -18, animoDe: -10 },
        luego: { evento: 'omar2b', dias: 3 },
      },
    ],
  },
  omar2: {
    quien: 'omar',
    titulo: 'Lo que pasó en el banco',
    texto: 'Avisó de un fraude. Le hicieron firmar que todo estaba bien. Perdieron los de siempre.',
    opciones: [
      {
        t: 'Darle poder de veto',
        d: 'Una auditoría con fallos quedará perdonada',
        ef: { vinculo: 20, indulto: 1, marca: 'omarFiel' },
      },
      {
        t: 'Ayudarle a denunciarlo',
        d: 'Cuesta {caja}. +12 de reputación',
        ef: { caja: -25, reputacion: 12, vinculo: 25, marca: 'omarFiel' },
      },
    ],
  },
  omar2b: {
    quien: 'omar',
    titulo: 'Omar habla con el auditor',
    texto: 'No miente. Le cuenta lo que ha visto, sin adornos.',
    opciones: [
      {
        t: 'Reconocer los errores',
        d: 'Multa de {caja}. Expediente limpio',
        forzoso: true,
        ef: { caja: -28, limpia: 1, vinculo: 12 },
      },
      { t: 'Negarlo todo', d: 'Mancha tu expediente', ef: { expediente: 1, vinculo: -20 } },
    ],
  },

  // ---------- El resto del equipo ----------
  irene1: {
    quien: 'irene',
    con: 'negocio',
    titulo: 'Irene ha encontrado algo',
    texto: 'Antes era periodista. Tiene pruebas de que {peor} no paga a sus empleados.',
    opciones: [
      {
        t: 'Que lo publique',
        d: '+10 de reputación, −16 de confianza con ese cliente',
        ef: { reputacion: 10, confianzaPeor: -16, vinculo: 20, marca: 'ireneFiel' },
      },
      {
        t: 'Guardarlo en un cajón',
        d: 'El cliente sigue contento. Irene, no',
        ef: { vinculo: -22, animoDe: -15 },
        luego: { evento: 'irene2', dias: 4 },
      },
    ],
  },
  irene2: {
    titulo: 'Sale publicado igual',
    texto: 'En otro periódico y con otra firma. Dice que tú lo sabías.',
    opciones: [
      { t: 'Reconocerlo', d: '−6 de reputación', ef: { reputacion: -6 } },
      {
        t: 'Desmentirlo',
        d: 'Si no cuela, −14 de reputación',
        azar: {
          p: 0.45,
          si: {},
          no: { reputacion: -14 },
          txtSi: 'Nadie tira del hilo.',
          txtNo: 'Al día siguiente sacan los correos.',
        },
      },
    ],
  },
  dani1: {
    quien: 'dani',
    titulo: 'Dani cobra poco, según Dani',
    texto: 'Ha hecho una hoja de cálculo con doce pestañas para demostrarlo. Es convincente.',
    opciones: [
      { t: 'Pagarle lo que pide', d: 'Cobrará {sueldo} más al día', ef: { sueldoDe: 12, vinculo: 16 } },
      {
        t: 'Corregirle la hoja',
        d: 'Hay un error en la pestaña nueve. Puede tomárselo bien o no',
        azar: {
          p: 'vinculo',
          si: { vinculo: 14, animoDe: 10 },
          no: { vinculo: -18, animoDe: -15 },
          txtSi: 'Se ríe durante un minuto entero.',
          txtNo: 'No encuentra la gracia por ningún lado.',
        },
      },
    ],
  },
  clara1: {
    quien: 'clara',
    titulo: 'Clara tiene que irse a las cuatro',
    texto: 'Hoy actúa su hija. Es el peor día posible: hay tres clientes esperando.',
    opciones: [
      {
        t: 'Que se vaya ya',
        d: 'Pierdes su tarde. Ganas algo mejor',
        ef: { vinculo: 24, libreHoy: 1, animoDe: 20, marca: 'claraFiel' },
      },
      {
        t: 'Pedirle que se quede',
        d: 'Hoy se trabaja',
        ef: { vinculo: -24, animoDe: -20, confianza: 2 },
        luego: { evento: 'clara2', dias: 4 },
      },
    ],
  },
  clara2: {
    quien: 'clara',
    titulo: 'Clara ha echado cuentas',
    texto: 'Quince años de oficio y cuatro funciones perdidas. Viene con la carta escrita.',
    opciones: [
      {
        t: 'Cambiarle el horario',
        d: 'Cuesta {caja} reorganizarlo todo',
        ef: { caja: -20, vinculo: 22, animoDe: 20 },
      },
      { t: 'Aceptar la carta', d: 'Se va', ef: { fuera: 1 } },
    ],
  },
  bruno1: {
    quien: 'bruno',
    titulo: 'Bruno no habla con nadie',
    texto: 'Hace su trabajo perfecto y come solo. El equipo cree que os espía.',
    opciones: [
      {
        t: 'Comer con él',
        d: 'Resulta que cuenta chistes malísimos',
        ef: { vinculo: 20, animo: 6, marca: 'brunoFiel' },
      },
      { t: 'Dejarle tranquilo', d: 'Cada uno es como es', ef: { vinculo: -6 } },
    ],
  },
  rosa1: {
    quien: 'rosa',
    titulo: 'La agenda de Rosa',
    texto: 'Treinta años de teléfonos. Puede llamar a alguien importante, pero solo una vez.',
    opciones: [
      {
        t: 'Un favor para la empresa',
        d: '+10 de confianza en todas tus cuentas',
        ef: { confianza: 10, vinculo: 6 },
      },
      {
        t: 'Un favor para ella',
        d: 'Encuentra trabajo a un viejo compañero. Rosa no lo olvidará',
        ef: { vinculo: 28, nivel: 3, marca: 'rosaFiel' },
      },
    ],
  },

  // ---------- Decisiones que vuelven ----------
  inspectorCobra: {
    titulo: 'El inspector viene a por su puesto',
    texto: 'Trae el currículum en la mano y una sonrisa que no te gusta. Se lo prometiste.',
    opciones: [
      {
        t: 'Contratarlo',
        d: 'Cuesta {caja}. −8 de reputación: la gente no es tonta',
        ef: { caja: -45, reputacion: -8 },
      },
      {
        t: 'Romper la promesa',
        d: 'La próxima auditoría se adelanta y mirará con lupa',
        ef: { auditoriaEn: -2, expediente: 1 },
      },
    ],
  },
  brokerVuelve: {
    titulo: 'El bróker quiere más',
    texto: 'Ahora tiene copia de todo lo que aceptaste. «Seguro que nos entendemos», dice.',
    opciones: [
      {
        t: 'Seguirle el juego',
        d: 'Ganas {caja}. Mancha tu expediente',
        ef: { caja: 40, expediente: 1 },
        luego: { evento: 'brokerCae', dias: 4 },
      },
      {
        t: 'Denunciarlo, y denunciarte',
        d: 'Multa de {caja}. Expediente limpio y +5 de reputación',
        forzoso: true,
        ef: { caja: -55, limpia: 1, reputacion: 5 },
      },
    ],
  },
  brokerCae: {
    titulo: 'Detienen al bróker',
    texto: 'Tu nombre sale en la tercera página de su libreta.',
    opciones: [
      {
        t: 'Colaborar',
        d: 'Multa de {caja}. −8 de reputación',
        forzoso: true,
        ef: { caja: -60, reputacion: -8, limpia: 1 },
      },
      { t: 'No sé nada', d: '−18 de reputación', ef: { reputacion: -18 } },
    ],
  },
  fusionInvestigan: {
    titulo: 'Alguien ganó demasiado aquel lunes',
    texto: 'Investigan quién compró justo antes de la fusión. La lista es corta y estás en ella.',
    opciones: [
      {
        t: 'Contar la verdad',
        d: 'Devuelves {caja}. −8 de reputación y expediente limpio',
        forzoso: true,
        ef: { caja: -90, reputacion: -8, limpia: 1 },
      },
      {
        t: 'Decir que fue suerte',
        d: 'La mitad de las veces no cuela',
        azar: {
          p: 0.5,
          si: { expediente: 1 },
          no: { caja: -150, reputacion: -16 },
          txtSi: 'Cierran la carpeta, pero no la tiran.',
          txtNo: 'Tenían grabada la cena.',
        },
      },
    ],
  },
  fusionCena: {
    titulo: 'Otra cena con el mismo cliente',
    texto: 'Aquella empresa acabó en los tribunales. «Menos mal que no me hiciste caso», te dice.',
    opciones: [
      { t: 'Brindar por ello', d: '+8 de confianza en todas tus cuentas', ef: { confianza: 8 } },
      { t: 'Pedirle que te recomiende', d: '+8 de reputación', ef: { reputacion: 8 } },
    ],
  },
  informeSeSabe: {
    titulo: 'Un cliente ha comparado los dos informes',
    texto: 'El de verdad y el maquillado. Ha subrayado las diferencias en rojo.',
    opciones: [
      { t: 'Compensarles', d: 'Cuesta {caja}. −4 de confianza', ef: { caja: -50, confianza: -4 } },
      { t: 'Culpar a un error', d: '−15 de confianza', ef: { confianza: -15 } },
    ],
  },
  informeHonesto: {
    titulo: 'Guardaron tu informe malo',
    texto: '«Fue el único que no nos mintió ese mes.» Quieren hablar contigo.',
    opciones: [
      { t: 'Escucharles', d: '+10 de confianza', ef: { confianza: 10 } },
      { t: 'Pedirles una reseña', d: '+9 de reputación', ef: { reputacion: 9 } },
    ],
  },
  cocheRegalo: {
    titulo: 'El señor del coche vuelve',
    texto: 'Se ha sentado un rato dentro, en silencio. Luego te ha dejado un sobre.',
    opciones: [
      { t: 'Aceptarlo', d: 'Ganas {caja}', ef: { caja: 70 } },
      { t: 'Devolvérselo', d: 'Todo el equipo lo ha visto: +18 de ánimo', ef: { animo: 18 } },
    ],
  },
  vecinoGracias: {
    titulo: 'El vecino trae un bizcocho',
    texto: 'Por fin duerme. Y resulta que su cuñado conoce a todos tus clientes.',
    opciones: [
      { t: 'Compartirlo con el equipo', d: '+10 de ánimo', ef: { animo: 10 } },
      { t: 'Invitar al cuñado', d: '+6 de confianza en todas tus cuentas', ef: { confianza: 6 } },
    ],
  },
  gritoDisculpa: {
    titulo: '{peor} llama para disculparse',
    texto: '«Tenías razón en pararme. No estaba pasando por un buen momento.»',
    opciones: [
      { t: 'Aceptar las disculpas', d: '+14 de confianza con ese cliente', ef: { confianzaPeor: 14 } },
      { t: 'Que se las pida al equipo', d: '+14 de ánimo', ef: { animo: 14 } },
    ],
  },
  ataqueVuelve: {
    titulo: 'Han vuelto a entrar',
    texto: 'Los mismos, con la misma nota. Ya saben que pagas.',
    opciones: [
      { t: 'Pagar otra vez', d: 'Cuesta {caja}. −6 de reputación', ef: { caja: -90, reputacion: -6 } },
      { t: 'Empezar de cero', d: 'Cinco horas sin operar, pero se acabó', ef: { apagon: 300 } },
    ],
  },
  fugaSale: {
    titulo: 'La filtración sale en las noticias',
    texto: 'Y también que lo sabías desde hace días.',
    opciones: [
      {
        t: 'Pedir perdón en público',
        d: '−10 de confianza, −6 de reputación',
        ef: { confianza: -10, reputacion: -6 },
      },
      { t: 'Decir que lo investigabais', d: '−16 de reputación', ef: { reputacion: -16 } },
    ],
  },

  // ---------- El rival ----------
  rivalLlega: {
    titulo: `${RIVAL.nombre} abre enfrente`,
    texto: `${RIVAL.directora} cruza la calle para saludarte. «Espero que haya sitio para dos», dice. No lo parece.`,
    opciones: [
      { t: 'Desearle suerte', d: '+3 de reputación', ef: { reputacion: 3, marca: 'veraRespeto' } },
      { t: 'Decirle que no lo hay', d: '+8 de ánimo. Se lo toma como un reto', ef: { animo: 8, rival: 8 } },
    ],
  },
  rivalCliente: {
    titulo: `${RIVAL.nombre} llama a {peor}`,
    texto: 'Le ofrecen cobrarle menos. Te lo cuenta para ver qué dices.',
    opciones: [
      {
        t: 'Bajarle la tarifa',
        d: 'Te pagará un 30 % menos fijo. +16 de confianza',
        ef: { fijaPeor: 0.7, confianzaPeor: 16 },
      },
      {
        t: 'Confiar en tu trabajo',
        d: 'Con buena reputación suele quedarse',
        azar: {
          p: 'reputacion',
          si: { confianzaPeor: 10 },
          no: { pierdePeor: 1, rival: 6 },
          txtSi: '«Me quedo con quien me coge el teléfono.»',
          txtNo: `Se lleva su dinero a ${RIVAL.nombre}.`,
        },
      },
    ],
  },
  rivalRumor: {
    titulo: 'Alguien dice que vais a cerrar',
    texto: `El rumor ha salido de ${RIVAL.nombre}. Nadie puede probarlo.`,
    opciones: [
      {
        t: 'Enseñar las cuentas',
        d: 'Cuesta {caja}. +5 de reputación',
        ef: { caja: -20, reputacion: 5, rival: -5 },
      },
      {
        t: 'Devolver el golpe',
        d: '−6 de reputación para ti, peor para ellos',
        ef: { reputacion: -6, rival: -14, marca: 'veraEnemiga' },
      },
    ],
  },
  rivalPacto: {
    titulo: `${RIVAL.directora} propone una tregua`,
    texto: 'Repartiros los clientes y no pisaros. Es cómodo. También es ilegal.',
    opciones: [
      {
        t: 'Aceptar el trato',
        d: 'El rival deja de atacarte. Mancha tu expediente',
        ef: { rival: -25, expediente: 1, marca: 'pacto' },
      },
      { t: 'Decir que no', d: '+8 de reputación', ef: { reputacion: 8, rival: 4 } },
    ],
  },
  rivalVenta: {
    titulo: `${RIVAL.directora} quiere vender`,
    texto: `${RIVAL.nombre} no aguanta más. Prefiere que se la quede alguien que la entienda.`,
    opciones: [
      {
        t: 'Comprarla y contratarla a ella',
        d: 'Cuesta {caja}. Llega un fondo nuevo. +8 de reputación',
        ef: { caja: -170, fondoNuevo: 1, reputacion: 8, marca: 'rivalComprada' },
      },
      { t: 'Dejar que cierre', d: 'Se acabó la competencia', ef: { marca: 'rivalCerrada' } },
    ],
  },
  rivalOferta: {
    titulo: `${RIVAL.nombre} quiere comprarte`,
    texto: 'El edificio, los bots y el gato. La cifra tiene demasiados ceros como para contestar deprisa.',
    opciones: [
      {
        t: 'Seguir en pie',
        d: '+10 de ánimo y +6 de reputación',
        ef: { animo: 10, reputacion: 6, rival: -10 },
      },
      { t: 'Vender la empresa', d: 'Aquí termina tu historia', ef: { vende: 1 } },
    ],
  },
};
for (const id in HISTORIAS) EVENTOS[id] = { fases: [], oculto: true, ...HISTORIAS[id] };

// Lo que decides hoy en un dilema normal puede volver dentro de unos días: [dilema, opción, consecuencia, días]
for (const [id, opcion, evento, dias] of [
  ['fichaje', 0, 'inspectorCobra', 4],
  ['broker', 0, 'brokerVuelve', 4],
  ['fusion', 0, 'fusionInvestigan', 4],
  ['fusion', 1, 'fusionCena', 5],
  ['informe', 0, 'informeHonesto', 4],
  ['informe', 1, 'informeSeSabe', 4],
  ['coche', 0, 'cocheRegalo', 5],
  ['vecino', 0, 'vecinoGracias', 4],
  ['grito', 0, 'gritoDisculpa', 3],
  ['ataque', 0, 'ataqueVuelve', 4],
  ['fuga', 1, 'fugaSale', 3],
])
  EVENTOS[id].opciones[opcion].luego = { evento, dias };

// Cómo acaba la historia: depende del estilo, de tu gente y del rival
function epilogo(e) {
  const m = e.marcas;
  const lineas = [];
  const si = (marca, texto) => m[marca] && lineas.push(texto);
  si('saraSocia', 'Sara firma a tu lado. En la puerta hay dos nombres.');
  si('saraAmiga', 'La empresa de Sara va bien. Coméis juntos los jueves.');
  si('saraEnfadada', 'Sara te saluda por la calle, pero no se para.');
  si('leoFiel', 'Leo guarda en una pared la nota de la noche de las trescientas compras.');
  si('noraFiel', 'Nora enseña ahora a los que empiezan. Nunca grita.');
  si('omarFiel', 'Omar firma los informes. Con su nombre completo.');
  si('claraFiel', 'Clara no se pierde una función.');
  si('rivalComprada', `${RIVAL.directora} dirige una planta de tu torre y sigue llevándote la contraria.`);
  si('rivalCerrada', `El local de ${RIVAL.nombre} lleva meses vacío.`);
  if (!lineas.length) lineas.push('Nadie recuerda muy bien cómo empezó todo. Quizá solo tú.');
  if (e.final === 'vendida')
    return {
      titulo: 'Vendes la empresa',
      texto: 'Entregas las llaves, te llevas el gato y una caja de cartón. El garaje sigue en alquiler.',
      lineas,
    };
  const finales = {
    prudente: [
      'La casa que nunca falló',
      'No fuisteis los más rápidos. Fuisteis los que seguían ahí al día siguiente.',
    ],
    agresiva: [
      'La torre más alta',
      'Subisteis más deprisa que nadie. Desde aquí, todo lo demás parece pequeño.',
    ],
    automatica: [
      'La empresa que no duerme',
      'De noche se apagan las luces y la torre sigue trabajando, sola.',
    ],
  };
  const [titulo, texto] = finales[e.estilo] || ['De cero a la torre', 'Empezaste con un ordenador viejo.'];
  const oscuro = e.expediente > 0 || m.pacto;
  return {
    titulo,
    texto: texto + (oscuro ? ' Hay un cajón que nadie abre, y tú sabes lo que hay dentro.' : ''),
    lineas,
  };
}
