import { CARD_LANGUAGES, getCardText } from './cardTranslations.js';

const truthIdeas = [
  ['verdad', 'Pregunta personal: cuenta una verdad que normalmente intentas esquivar.', 1],
  ['confesion', 'Confesion: cuenta algo que nunca hayas contado en este grupo.', 2],
  ['nunca-he', 'Nunca he... El jugador actual dice una frase y el grupo adivina si le ha pasado.', 1],
  ['ultima-vez', 'Cuando fue la ultima vez que mentiste para cancelar un plan?', 2],
  ['ultima-vez', 'Cuando fue la ultima vez que te arrepentiste de mandar un mensaje?', 2, { phone: true }],
  ['que-prefieres', 'Que prefieres: ensenar tu ultima busqueda o tu ultima foto guardada?', 2, { phone: true }],
  ['que-prefieres', 'Que prefieres: cambiar de movil con alguien 2 minutos o leer en voz alta tu ultimo chat?', 3, { phone: true, physical: true }],
  ['quien-probable', 'Di quien del grupo se haria viral por accidente y por que.', 1],
  ['quien-probable', 'Di quien del grupo llegaria tarde hasta a su propia boda.', 1],
  ['ranking', 'Ranking: elige a tres personas del grupo: quien sobrevive, quien lidera y quien se rinde primero.', 2],
  ['coger-besar-casarse', 'Elige a tres personas del grupo: una para una noche de solo sexo, una para besar y una para casarte de broma.', 3, { streamSafe: false }],
  ['elimina-uno', 'Elige a alguien del grupo y di que habito suyo eliminarias durante una semana.', 2],
  ['salva-uno', 'Elige a quien del grupo salvarias primero en una situacion extrema y por que.', 2],
  ['cambia-vidas', 'Con quien cambiarias de vida durante 24 horas y por que?', 1],
  ['red-flag', 'Red Flag: di cual seria tu red flag mas evidente y quien del grupo ya la noto.', 2],
  ['green-flag', 'Green Flag: di cual es tu mejor green flag y a quien del grupo le serviria mas.', 1],
  ['primera-impresion', 'Primera impresion: elige a alguien del grupo y dile que pensaste cuando lo conociste.', 1],
  ['adivina-quien', 'Adivina autoria: elige a alguien del grupo y adivina que primera impresion tuvo de ti.', 2],
  ['popularidad', 'Popularidad: elige a quien del grupo conseguiria seguidores mas rapido y por que.', 1],
  ['millonario', 'Elige a quien del grupo se haria millonario por talento, suerte o caos.', 1],
  ['policia', 'Di por que tonteria meterias en problemas a alguien del grupo y a quien seria.', 2],
  ['mentiroso', 'Elige a quien del grupo le crees menos una mentira y explica por que.', 2],
  ['influencer', 'Elige a quien del grupo ves como famoso y que tipo de famoso seria.', 1],
  ['votacion', 'Di que energia de protagonista tienes hoy y quien del grupo seria tu coestrella.', 1],
];

const individualTruthPrompts = [
  ['Que es lo primero que te llama la atencion de alguien cuando te atrae?', 1],
  ['Que detalle fisico te parece irresistible aunque no lo digas mucho?', 2],
  ['Que tipo de mirada te hace pensar "aqui puede pasar algo"?', 2],
  ['Que te gana mas: una persona graciosa, intensa, segura o misteriosa?', 1],
  ['Que parte del cuerpo sueles mirar primero cuando alguien te gusta?', 2],
  ['Que outfit te parece mas atractivo en una cita?', 1],
  ['Que frase o actitud te hace perder el interes al instante?', 1],
  ['Que gesto pequeno te parece muy sexy?', 2],
  ['Que red flag ignorarias si la persona te atrae mucho?', 2],
  ['Que green flag te hace imaginar una cita con alguien?', 1],
  ['Que tipo de beso te gusta mas?', 2, { streamSafe: false }],
  ['Que hace que un beso pase de normal a inolvidable?', 2, { streamSafe: false }],
  ['Que prefieres en una cita: tension lenta o ir directo al coqueteo?', 2],
  ['Que es lo mas atrevido que te han dicho ligando?', 2, { streamSafe: false }],
  ['Que es lo mas atrevido que has dicho tu ligando?', 2, { streamSafe: false }],
  ['Que parte de ligar se te da mejor: mirar, hablar, tocar o hacer reir?', 2],
  ['Que te gusta que hagan para acercarse a ti sin parecer intenso?', 1],
  ['Que te parece mas atractivo: confianza, ternura, picardia o elegancia?', 1],
  ['Que tipo de personalidad te hace bajar la guardia rapido?', 1],
  ['Que cosa inocente te prende mas de lo que deberia?', 3, { streamSafe: false }],
  ['Que posicion sexual te gusta mas o te da mas curiosidad probar?', 3, { streamSafe: false }],
  ['Que parte del sexo opuesto o de la gente que te atrae capta tu atencion primero?', 2],
  ['Que le ves a una chica, chico o persona atractiva que te hace quedarte mirando?', 2],
  ['Que te gusta que te digan cuando hay tension entre dos personas?', 2],
  ['Que te resulta mas sexy: que te dominen un poco o tomar la iniciativa?', 3, { streamSafe: false }],
  ['Que fantasia suave te daria curiosidad contar en una cita?', 3, { streamSafe: false }],
  ['Que lugar te parece mas divertido para tener una cita con final incierto?', 2],
  ['Que te pone mas nervioso: un cumplido directo o una mirada larga?', 1],
  ['Que cumplido te gustaria recibir de alguien que te atrae?', 1],
  ['Que es lo mas rapido que alguien puede hacer para parecerte interesante?', 1],
  ['Que te parece mas dificil: dar el primer paso o admitir que alguien te gusta?', 1],
  ['Que tipo de mensaje te hace sonreir como tonto?', 1],
  ['Que emoji o forma de escribir te parece coqueta?', 1],
  ['Que plan de noche tiene mas posibilidades de acabar en beso?', 2],
  ['Que cancion pondrias para crear ambiente con alguien?', 2],
  ['Que bebida pedirias para parecer mas interesante en una cita?', 1],
  ['Que tema de conversacion te sube la tension con alguien?', 2],
  ['Que pregunta te gustaria que te hicieran para conocerte de forma mas picante?', 2],
  ['Que te gusta mas: coqueteo por mensajes o coqueteo cara a cara?', 1],
  ['Que tan importante es para ti la quimica fisica al empezar algo?', 2],
  ['Que cosa te da curiosidad preguntar a alguien que te atrae, pero te da verguenza?', 2],
  ['Que fue lo mas inesperado que te atrajo de alguien?', 2],
  ['Que comportamiento te hace pensar "esta persona sabe ligar"?', 1],
  ['Que detalle te hace sentir deseado?', 2],
  ['Que momento de una cita te parece perfecto para besar?', 2, { streamSafe: false }],
  ['Que seria para ti una primera noche ideal sin entrar en detalles explicitos?', 3, { streamSafe: false }],
  ['Que limite romantico o fisico tienes claro desde el principio?', 2],
  ['Que cosa no perdonas aunque la persona te guste mucho?', 2],
  ['Que prefieres: alguien que te rete, que te cuide o que te provoque?', 2],
  ['Que pregunta picante te gustaria responder sin que nadie te juzgue?', 3, { streamSafe: false }],
];

const superlatives = [
  'divertido',
  'toxico',
  'inteligente',
  'celoso',
  'coqueto',
  'raro',
  'intenso',
  'ligon',
  'desordenado',
  'dramatico',
  'impuntual',
  'fiestero',
  'timido',
  'mentiroso',
];

const votingCards = [
  'Di quien del grupo se casaria primero y si te incluirias en esa lista.',
  'Elige a alguien del grupo que tendria hijos pronto y a alguien que nunca.',
  'Elige a quien del grupo le contarias un secreto y a quien no.',
  'Di con quien del grupo sobrevivirias mas tiempo en una isla.',
  'Elige a quien del grupo pondrias de presidente y que cargo te darias a ti.',
  'Di que harias si ganaras la loteria y a quien del grupo invitarias primero.',
  'Elige a quien del grupo se le olvidaria tu cumpleanos y perdonalo o condenalo.',
];

const romanticCards = [
  'Elige a alguien del grupo y di que tipo de cita tendrias con esa persona.',
  'Cuenta como imaginaste tu primer beso ideal.',
  'Elige a quien del grupo se acerca mas a tu match perfecto y por que.',
  'Di si ligas mejor mirando, hablando o haciendo reir, y con quien lo probarias.',
  'Di si rompes corazones o te los rompen, y quien del grupo te pondria a prueba.',
  'Di si tardas mucho en enamorarte o caes rapido, y quien del grupo te haria dudar.',
  'Elige a alguien del grupo para una boda falsa y describe la escena.',
];

const spicyCards = [
  'Elige a alguien del grupo con quien tendrias una noche de solo sexo.',
  'Elige a alguien del grupo con quien solo te arruncharias.',
  'Elige a alguien del grupo con quien dormirias de lejos porque te da pena o te incomoda.',
  'Elige a tres personas: una para besar, una para dormir abrazados y una para evitar la tension.',
  'Elige a alguien del grupo con quien compartir habitacion seria divertido, intenso o peligroso.',
  'Di a quien del grupo le dedicarias tu sonrisa mas coqueta.',
  'Elige a alguien del grupo y dile que detalle de su estilo le queda mejor.',
  'Elige a alguien del grupo para un viaje con final incierto y di el plan.',
  'Di quien del grupo te dejaria en visto y quien te responderia demasiado rapido.',
  'Di con quien del grupo tendrias mas probabilidad de ligar esta noche.',
];

const psychologicalCards = [
  'Elige a quien del grupo llevarias contigo a un apocalipsis y a quien dejarias lejos.',
  'Di si traicionarias o serias leal bajo presion, y quien del grupo lo notaria primero.',
  'Elige a quien del grupo seguirias como lider y que rol tendrias tu.',
  'Di que tipo de jefe serias y a quien del grupo contratarias primero.',
  'Di que tan competitivo eres y contra quien del grupo te daria rabia perder.',
  'Di si guardas secretos o se te escapan, y a quien del grupo le confiarias uno.',
];

const dareIdeas = [
  ['duelo', 'Duelo: reta a otro jugador a piedra, papel o tijera. Quien pierda bebe agua o hace 5 sentadillas.', 1],
  ['temporizador', 'Temporizador 30 segundos: nombra 10 canciones sin repetir artista.', 1],
  ['temporizador', 'Temporizador 60 segundos: el grupo te hace preguntas rapidas y no puedes dudar.', 2],
  ['temporizador', 'Temporizador 90 segundos: cuenta una historia improvisada con palabras que elija la sala.', 2],
  ['reto-individual', 'Reto individual: di una frase para ligar sin usar la palabra "hola".', 1],
  ['reto-individual', 'Reto individual: cuenta tu peor intento de ligar en 20 segundos.', 1],
  ['reto-individual', 'Reto individual: describe tu cita ideal como si fuera un trailer de pelicula.', 1],
  ['reto-individual', 'Reto individual: di una red flag tuya y vendela como si fuera atractiva.', 2],
  ['reto-individual', 'Reto individual: manda una mirada coqueta a la camara o al grupo durante 3 segundos.', 2],
  ['reto-individual', 'Reto individual: responde cual seria tu movimiento mas obvio para llamar la atencion.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile un cumplido que suene a primera cita.', 1],
  ['reto-pareja', 'Reto en pareja: elige a alguien y hazle una pregunta coqueta pero elegante.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile que detalle suyo parece mas interesante.', 1],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile que plan improvisado hariais esta noche.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile una frase de pelicula romantica sin reirte.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile si le ves energia tierna, picara o peligrosa.', 1],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile que cancion pondrias para crear tension.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y vendete como una buena cita en 15 segundos.', 2],
  ['reto-pareja', 'Reto en pareja: elige a alguien y dile una green flag que le ves.', 1],
];

const flirtyDarePrompts = [
  ['Di que persona del grupo se te hace mas atractiva del sexo opuesto y del sexo que te atrae.', 2],
  ['Di que persona del grupo se te hace mas atractiva de tu mismo sexo.', 2],
  ['Di que persona del grupo se te hace mas atractiva de tu sexo opuesto.', 2],
  ['Elige a alguien y dile que detalle fisico suyo capta mas tu atencion.', 2],
  ['Elige a alguien y dile que parte de su personalidad te parece mas atractiva.', 1],
  ['Mira a alguien durante 5 segundos y dile una frase para ligarle sin reirte.', 2],
  ['Elige a alguien y dile que outfit le quedaria peligrosamente bien.', 1],
  ['Di con quien del grupo tendrias una cita solo para ver que pasa.', 2],
  ['Elige a alguien y vendete como si quisieras conseguir una cita con esa persona.', 2],
  ['Di quien del grupo tiene mas energia de buen beso y explica por que.', 3, { streamSafe: false }],
  ['Elige a alguien y dile una green flag suya que podria hacerte caer.', 1],
  ['Di quien del grupo te intimidaria mas en una cita y por que.', 2],
  ['Elige a alguien y dile que le preguntarias si estuvierais solos en una cita.', 2],
  ['Di quien del grupo tiene mas pinta de saber ligar sin esforzarse.', 1],
  ['Elige a dos personas: una para una cita elegante y otra para una cita caotica.', 2],
  ['Di quien del grupo te daria mas curiosidad besar, o bebe la penalizacion.', 3, { streamSafe: false }],
  ['Elige a alguien y dile que seria lo primero que notarias si entrara a una fiesta.', 1],
  ['Hazle a alguien una pregunta coqueta que no sea demasiado directa.', 2],
  ['Di quien del grupo tendria mas probabilidades de conquistarte por mensajes.', 1],
  ['Elige a alguien y dile que cancion pondrias si quisieras crear tension con esa persona.', 2],
  ['Di quien del grupo se ve mas peligroso para tu estabilidad emocional.', 2],
  ['Elige a alguien y dile un cumplido que suene a primera cita.', 1],
  ['Di quien del grupo tiene mas pinta de ser intenso cuando le gusta alguien.', 1],
  ['Elige a alguien y dile si le ves mas energia de persona tierna, picara o misteriosa.', 1],
  ['Di con quien del grupo tendrias una conversacion hasta las 3 de la manana.', 1],
  ['Elige a alguien y dile que gesto suyo podria confundirse con coqueteo.', 2],
  ['Di quien del grupo te haria ponerte nervioso si se te acerca demasiado.', 2],
  ['Elige a alguien y dile una frase que usarias para romper el hielo en una cita.', 1],
  ['Di quien del grupo tiene mas cara de robar miradas en una discoteca.', 1],
  ['Elige a alguien y dile que tipo de cita crees que planearia.', 1],
  ['Di quien del grupo te parece mas dificil de conquistar y por que.', 2],
  ['Elige a alguien y dile si le daria mejor ligar con humor, misterio o seguridad.', 1],
  ['Di quien del grupo tiene mas vibra de crush secreto.', 2],
  ['Elige a alguien y dile que red flag le perdonarias por lo atractivo que parece.', 3, { streamSafe: false }],
  ['Di quien del grupo te parece mas probable que bese bien y defiende tu respuesta.', 3, { streamSafe: false }],
  ['Elige a alguien y dile que haria que una cita contigo suba de nivel.', 3, { streamSafe: false }],
];

const phoneShows = [
  'fondo de pantalla',
  'ultima foto',
  'ultima selfie',
  'ultima busqueda',
  'aplicacion mas usada',
  'tiempo de uso',
  'historial de emojis',
  'playlist favorita',
  'ultima descarga',
  'ultima llamada',
  'contacto favorito',
  'cinco contactos recientes',
  'ultimo video guardado',
  'album de memes',
  'carpeta de capturas',
];

const screenShows = [
  'escritorio',
  'descargas',
  'historial del navegador',
  'pestanas abiertas',
  'Steam',
  'Spotify',
  'escritorio durante 1 minuto',
  'ultima carpeta abierta',
];

const drinkPrompts = [
  'Tu bebes.',
  'El grupo elige si tomas 1, 2 o 3 tragos.',
  'El grupo te hace una pregunta rapida. Si dudas, tomas 2 tragos.',
  'El grupo vota que tan culpable pareces hoy: toma 1, 2 o 3 tragos segun la votacion.',
  'El grupo elige una palabra prohibida para ti durante 30 segundos. Si la dices, tomas 2 tragos.',
  'El grupo decide si respondes una pregunta incomoda o tomas 2 tragos.',
  'El grupo elige una categoria. Si no dices 5 ejemplos en 20 segundos, tomas 2 tragos.',
  'El grupo vota si tienes energia de caos hoy. Si gana el si, tomas 2 tragos.',
  'El grupo vota si pareces de los que mandan audios largos. Si gana el si, tomas 2 tragos.',
  'El grupo vota si ligas mejor por mensajes o en persona. Si no te gusta la respuesta, tomas 2 tragos.',
  'El grupo vota si eres mas intenso, coqueto o misterioso. Toma tantos tragos como votos tenga la opcion ganadora, maximo 3.',
  'El grupo decide una pregunta de si o no. Si no respondes, tomas 2 tragos.',
  'El grupo elige a alguien para hacerte una pregunta. Si no respondes, tomas 2 tragos.',
  'El grupo vota que tan bien disimulas cuando te gusta alguien: toma 1, 2 o 3 tragos.',
  'El grupo vota si hoy tienes cara de meterte en problemas. Si gana el si, tomas 2 tragos.',
  'El grupo elige si brindas solo o con alguien. Tu tomas 2 tragos igualmente.',
  'El grupo decide si cuentas un chisme suave o tomas 2 tragos.',
  'El grupo vota si eres mas red flag o green flag. Si sale red flag, tomas 2 tragos.',
  'El grupo decide un reto verbal para ti. Si no lo haces, tomas 2 tragos.',
];

const clothingPrompts = [
  'Super picante: quitate una prenda o toma 3 tragos.',
  'Super picante: el grupo elige si te quitas una prenda o tomas 3 tragos.',
  'Super picante: el grupo elige que prenda te quitas. Puedes cambiarlo por 3 tragos.',
  'Super picante: el grupo vota si tienes energia de travieso. Si gana el si, te quitas una prenda o tomas 3 tragos.',
  'Super picante: el grupo decide si haces una confesion picante o tomas 3 tragos.',
  'Super picante: el grupo elige una pregunta picante para ti. Si no respondes, tomas 3 tragos.',
  'Super picante: el grupo vota si hoy tienes cara de ligar. Si gana el si, tomas 3 tragos.',
  'Super picante: el grupo decide si te quitas un accesorio o tomas 2 tragos.',
  'Super picante: el grupo elige si te toca reto o pregunta. Si rechazas, tomas 3 tragos.',
  'Super picante: el grupo decide una prenda segura para quitarte. Puedes cambiarlo por 3 tragos.',
  'Super picante: el grupo vota si pareces el mas coqueto. Si gana el si, tomas 3 tragos.',
  'Super picante: elige a alguien para que decida que prenda te quitas. Puedes cambiarlo por 3 tragos.',
  'Super picante: el grupo decide si tienes que revelar tu crush del grupo. Si no lo dices, tomas 3 tragos.',
  'Super picante: el grupo vota si eres mas timido o atrevido. la mayor cantidad de votos, son los tragos que tomaras, tomas 3 tragos.',
];

const groupCards = [
  'Elige a un integrante del grupo con quien tendrias una noche de solo sexo.',
  'Elige a un integrante del grupo con quien solo te arruncharias.',
  'Elige a un integrante del grupo con quien dormirias de lejos porque te da pena o te incomoda.',
  'Elige a tres integrantes: uno para una cita elegante, uno para un beso impulsivo y uno para conversar hasta tarde.',
  'Elige a quien del grupo te pondria mas nervioso si se sienta a tu lado.',
  'Elige a quien del grupo te parece mas peligroso para tu estabilidad emocional.',
];

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function inferGroupCard(card) {
  const tags = card.tags || [];
  const groupTags = new Set([
    'grupo',
    'votacion',
    'superlativo',
    'quien-probable',
    'ranking',
    'coger-besar-casarse',
    'elimina-uno',
    'salva-uno',
    'red-flag',
    'green-flag',
    'primera-impresion',
    'adivina-quien',
    'popularidad',
    'millonario',
    'policia',
    'mentiroso',
    'influencer',
    'reto-grupal',
  ]);

  if (tags.some((tag) => groupTags.has(tag))) return true;

  const text = card.text.toLowerCase();
  if (card.type === 'truth' && (text.includes('quien ') || text.includes('con quien '))) {
    return !text.includes('con quien cambiarias de vida');
  }

  return [
    'todo el grupo',
    'todos ',
    'la sala',
    'el grupo',
    'todos votan',
    'todos responden',
    'todos hacen',
    'todos escriben',
    'beben los',
  ].some((needle) => text.includes(needle));
}

function buildRawCards() {
  return [
    ...truthIdeas.map(([tag, text, level, flags = {}]) => ({
      type: 'truth',
      text,
      level,
      tags: ['truth', tag],
      ...flags,
    })),
    ...individualTruthPrompts.map(([text, level, flags = {}]) => ({
      type: 'truth',
      text: `Pregunta individual: ${text}`,
      level,
      group: false,
      tags: ['truth', 'individual'],
      ...flags,
    })),
    ...superlatives.map((item) => ({
      type: 'truth',
      text: `Superlativo: elige a quien del grupo te gana en ser el mas ${item}, o di que nadie.`,
      level: ['toxico', 'celoso', 'coqueto'].includes(item) ? 2 : 1,
      tags: ['truth', 'superlativo', 'votacion'],
    })),
    ...votingCards.map((text) => ({
      type: 'truth',
      text: `Carta de votacion: ${text}`,
      level: 1,
      tags: ['truth', 'votacion'],
    })),
    ...romanticCards.map((text) => ({
      type: 'truth',
      text: `Romantica: ${text}`,
      level: 2,
      streamSafe: false,
      group: text !== 'Cuenta como imaginaste tu primer beso ideal.',
      tags: ['truth', 'romantica'],
    })),
    ...spicyCards.map((text) => ({
      type: 'truth',
      text: `Picante: ${text}`,
      level: 3,
      streamSafe: false,
      group: true,
      tags: ['truth', 'picante'],
    })),
    ...psychologicalCards.map((text) => ({
      type: 'truth',
      text: `Psicologica: ${text}`,
      level: 2,
      tags: ['truth', 'psicologica'],
    })),
    ...dareIdeas.map(([tag, text, level]) => ({
      type: 'dare',
      text,
      level,
      group: tag === 'reto-grupal',
      tags: ['dare', tag],
    })),
    ...flirtyDarePrompts.map(([text, level, flags = {}]) => ({
      type: 'dare',
      text: `Reto de ligue: ${text}`,
      level,
      group: false,
      tags: ['dare', 'ligue'],
      ...flags,
    })),
    ...phoneShows.map((item) => ({
      type: 'dare',
      text: `Reto del movil: muestra tu ${item}.`,
      level: ['ultima busqueda', 'ultima llamada', 'cinco contactos recientes'].includes(item) ? 3 : 2,
      streamSafe: false,
      phone: true,
      tags: ['dare', 'movil'],
    })),
    ...screenShows.map((item) => ({
      type: 'dare',
      text: `Reto de Discord/stream: muestra ${item}.`,
      level: item.includes('historial') || item.includes('pestanas') ? 3 : 2,
      streamSafe: false,
      screenShare: true,
      tags: ['dare', 'discord', 'stream'],
    })),
    ...drinkPrompts.map((text) => ({
      type: 'dare',
      text: `Bebida: ${text}`,
      level: 2,
      alcohol: true,
      group:
        text.includes('El grupo') ||
        text.includes('La sala') ||
        text.includes('Todos'),
      tags: ['dare', 'bebida'],
    })),
    ...clothingPrompts.map((text) => ({
      type: 'dare',
      text,
      level: 3,
      streamSafe: false,
      nudity: true,
      group: text.includes('el grupo'),
      tags: ['dare', 'super-picante', 'ropa'],
    })),
    ...groupCards.map((text) => ({
      type: 'truth',
      text: `Carta de grupo: ${text}`,
      level: 1,
      group: true,
      tags: ['grupo'],
    })),
  ];
}

export function buildSeedCards() {
  const rawCards = buildRawCards();

  return CARD_LANGUAGES.flatMap((language) => {
    const counts = { truth: 0, dare: 0 };

    return rawCards.map((card, index) => {
      counts[card.type] += 1;
      const prefix = card.type === 'truth' ? 'truth' : 'dare';
      const slug = normalize(card.tags.at(-1) || card.text).slice(0, 28);
      const baseId = `${prefix}-${String(counts[card.type]).padStart(3, '0')}-${slug}`;

      return {
        id: language === 'es' ? baseId : `${language}-${baseId}`,
        text: getCardText(language, index, card.text),
        type: card.type,
        level: card.level,
        streamSafe: card.streamSafe ?? true,
        nudity: card.nudity ?? false,
        screenShare: card.screenShare ?? false,
        phone: card.phone ?? false,
        alcohol: card.alcohol ?? false,
        physical: card.physical ?? false,
        group: card.group ?? inferGroupCard(card),
        language,
        enabled: true,
        tags: [...new Set([card.type, ...card.tags])],
        createdAt: null,
      };
    });
  });
}
