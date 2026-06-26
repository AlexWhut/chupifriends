const truthIdeas = [
  ['verdad', 'Pregunta personal: cuenta una verdad que normalmente intentas esquivar.', 1],
  ['confesion', 'Confesion: cuenta algo que nunca hayas contado en este grupo.', 2],
  ['nunca-he', 'Nunca he... Di una frase de "Nunca he" y todos responden si o no.', 1],
  ['ultima-vez', 'Cuando fue la ultima vez que mentiste para cancelar un plan?', 2],
  ['ultima-vez', 'Cuando fue la ultima vez que te arrepentiste de mandar un mensaje?', 2, { phone: true }],
  ['que-prefieres', 'Que prefieres: ensenar tu ultima busqueda o tu ultima foto guardada?', 2, { phone: true }],
  ['que-prefieres', 'Que prefieres: cambiar de movil con alguien 2 minutos o leer en voz alta tu ultimo chat?', 3, { phone: true }],
  ['quien-probable', 'Quien es mas probable que se haga viral por accidente? Todo el grupo vota.', 1],
  ['quien-probable', 'Quien es mas probable que llegue tarde a su propia boda?', 1],
  ['ranking', 'Ranking: ordena a 3 jugadores segun quien sobreviviria mejor a una isla desierta.', 2],
  ['coger-besar-casarse', 'Coger / besar / casarse: el grupo elige automaticamente 3 jugadores para ti.', 3],
  ['elimina-uno', 'Elimina uno: escoge quien desapareceria del grupo durante una semana.', 2],
  ['salva-uno', 'Salva uno: solo puedes salvar a un jugador de una situacion extrema.', 2],
  ['cambia-vidas', 'Con quien cambiarias de vida durante 24 horas y por que?', 1],
  ['red-flag', 'Red Flag: quien seria la peor pareja y por que?', 2],
  ['green-flag', 'Green Flag: quien seria la mejor pareja y por que?', 1],
  ['primera-impresion', 'Primera impresion: que pensaste cuando conociste al jugador que elijas?', 1],
  ['adivina-quien', 'Adivina quien: todos escriben una respuesta anonima a "mi peor habito es..." y el grupo adivina.', 2],
  ['popularidad', 'Popularidad: quien conseguiria mas seguidores en un mes?', 1],
  ['millonario', 'Quien seria millonario primero?', 1],
  ['policia', 'Quien iria preso primero por una tonteria?', 2],
  ['mentiroso', 'Quien miente mejor?', 2],
  ['influencer', 'Quien seria famoso primero?', 1],
  ['votacion', 'Votacion: todos votan quien tiene mas energia de protagonista.', 1],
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
  'El primero en casarse.',
  'El primero en tener hijos.',
  'El que mejor guarda secretos.',
  'El que sobreviviria mas tiempo en una isla.',
  'El que seria mejor presidente.',
  'El mas probable en ganar la loteria.',
  'El mas probable en olvidarse del cumpleanos de un amigo.',
];

const romanticCards = [
  'Con quien tendrias una cita?',
  'Cuenta como imaginaste tu primer beso ideal.',
  'Quien seria tu match perfecto del grupo?',
  'Quien liga mas?',
  'Quien rompe mas corazones?',
  'Quien tardaria mas en enamorarse?',
  'Quien seria tu pareja ideal para una boda falsa?',
];

const spicyCards = [
  'Quien te parece mas atractivo del grupo?',
  'Con quien irias a una cita?',
  'Quien besa mejor, segun imaginas?',
  'Quien seria tu pareja por un mes?',
  'Con quien compartirias habitacion en un viaje?',
  'Quien tiene la mejor sonrisa?',
  'Quien tiene mejor estilo?',
  'A quien invitarian de viaje?',
  'Quien crees que recibe mas mensajes?',
  'Quien tiene mas probabilidades de ligar esta noche?',
];

const psychologicalCards = [
  'Quien sobreviviria a un apocalipsis?',
  'Quien traicionaria primero?',
  'Quien seria un buen lider?',
  'Quien seria un mal jefe?',
  'Quien es el mas competitivo?',
  'Quien guarda mas secretos?',
];

const dareIdeas = [
  ['reto-individual', 'Reto individual: haz una pose dramatica durante 10 segundos.', 1],
  ['reto-doble', 'Reto doble: elige a otro jugador y haced una escena de pelicula improvisada.', 1],
  ['reto-grupal', 'Reto grupal: todos hacen una cuenta atras epica desde 10.', 1],
  ['duelo', 'Duelo: reta a otro jugador a piedra, papel o tijera. Quien pierda bebe agua o hace 5 sentadillas.', 1],
  ['cooperativo', 'Cooperativo: dos jugadores deben inventar un anuncio absurdo en 30 segundos.', 1],
  ['temporizador', 'Temporizador 30 segundos: nombra 10 canciones sin repetir artista.', 1],
  ['temporizador', 'Temporizador 60 segundos: el grupo te hace preguntas rapidas y no puedes dudar.', 2],
  ['temporizador', 'Temporizador 90 segundos: cuenta una historia improvisada con palabras que elija la sala.', 2],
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

const actingPrompts = [
  'un profesor',
  'un famoso',
  'un streamer',
  'otro jugador',
  'un personaje',
  'un animal',
];

const dancePrompts = ['moonwalk', 'baile de TikTok', 'salsa', 'robot', 'baile congelado'];
const voicePrompts = ['canta', 'haz rap', 'voz sexy', 'voz de bebe', 'voz de anciano', 'voz de villano'];

const humiliationPrompts = [
  'habla sin vocales hasta tu siguiente turno',
  'solo puedes ladrar durante 30 segundos',
  'solo puedes maullar durante 30 segundos',
  'no puedes decir "si" hasta tu siguiente turno',
  'no puedes reirte durante una ronda',
  'no puedes mirar a nadie durante 30 segundos',
];

const drinkPrompts = [
  'Tu bebes.',
  'Todos beben.',
  'Elige quien bebe.',
  'Elige quien toma contigo.',
  'Dale 3 tragos a la persona mas alta.',
  'Dale 2 tragos a la persona que mas quieres.',
  'Dale 2 tragos a quien te haria reir en un funeral.',
  'Dale 3 tragos a quien llega mas tarde.',
  'Dale 2 tragos a quien mejor baila.',
  'Dale 2 tragos a quien peor disimula.',
  'Dale 3 tragos a quien mas probabilidades tiene de mandar un audio largo.',
  'Elige a alguien para brindar contigo. Ambos toman.',
  'Elige a dos personas: una toma 1 trago y la otra toma 2.',
  'La persona que mas usa el movil toma 2 tragos.',
  'La persona con mas bateria en el movil reparte 3 tragos.',
  'Quien tenga la bebida mas llena toma 2 tragos.',
  'Quien haya llegado ultimo toma 2 tragos.',
  'Quien haya dormido menos toma 2 tragos.',
  'Quien tenga mas mensajes sin responder toma 2 tragos.',
  'Quien haya dicho "yo nunca" mas veces reparte 3 tragos.',
  'La sala vota quien cuenta peor los chismes. El elegido toma 2 tragos.',
  'La sala vota quien tiene mas energia de caos. El elegido toma 2 tragos.',
  'La sala vota quien se enamora mas rapido. El elegido toma 2 tragos.',
  'La sala vota quien miente peor. El elegido toma 2 tragos.',
  'La sala vota quien seria peor companero de viaje. El elegido toma 2 tragos.',
  'La sala vota quien parece mas culpable sin haber hecho nada. El elegido toma 2 tragos.',
  'Beben los hombres.',
  'Beben las mujeres.',
  'Bebe el mas joven.',
  'Bebe el mayor.',
  'Bebe quien tenga mascota.',
  'Bebe quien tenga pareja.',
  'Beben los solteros.',
];

const clothingPrompts = [
  'Super picante: quitate una prenda o toma 3 tragos.',
  'Super picante: elige quien se quita una prenda o toma 3 tragos.',
  'Super picante: elige que prenda se quita la persona mas alta o esa persona toma 3 tragos.',
  'Super picante: elige que prenda se quita la persona mas baja o esa persona toma 3 tragos.',
  'Super picante: elige que prenda se quita la persona mas atrevida o esa persona toma 3 tragos.',
  'Super picante: elige que prenda se quita la persona mas timida o esa persona toma 3 tragos.',
  'Super picante: la sala vota quien se quita una prenda o toma 3 tragos.',
  'Super picante: la sala vota quien tiene mas cara de travieso. El elegido se quita una prenda o toma 3 tragos.',
  'Super picante: el jugador actual elige a dos personas. Una se quita una prenda y la otra reparte 3 tragos.',
  'Super picante: quien lleve mas capas se quita una prenda o reparte 3 tragos.',
  'Super picante: quien tenga la prenda mas llamativa se la quita o toma 3 tragos.',
  'Super picante: elige una prenda. Quien la lleve puesta se la quita o toma 2 tragos.',
  'Super picante: la persona con mas accesorios se quita uno o toma 2 tragos.',
  'Super picante: elige a alguien para que decida que prenda te quitas. Puedes cambiarlo por 3 tragos.',
  'Super picante: el mas coqueto se quita una prenda o toma 3 tragos.',
  'Super picante: el mas fiestero se quita una prenda o reparte 3 tragos.',
];

const specialCards = [
  'Robo de turno: robas el siguiente turno.',
  'Salta turno: no juegas esta ronda.',
  'Doble turno: juegas otra vez.',
  'Carta maldita: te persigue durante 3 rondas; si fallas un reto, bebes o pierdes 1 punto.',
  'Proteccion: no puedes recibir retos hasta tu siguiente turno.',
  'Venganza: escoge quien juega despues.',
  'Reverse: invierte el orden de juego.',
  'Wild Card: escoge cualquier jugador para responder o hacer un reto suave.',
];

const groupCards = [
  'Todos responden: que jugador seria peor companero de piso?',
  'Todos votan: quien tiene mas pinta de guardar un secreto enorme?',
  'Todos hacen el reto: posar como portada de album durante 5 segundos.',
  'Todos escriben: una palabra que describa al jugador actual.',
  'Todos responden si o no: han stalkeado a alguien esta semana.',
  'Todos eligen a alguien: quien seria mejor lider del grupo?',
  'Todos votan: quien tiene mas cara de mentir bien?',
];

const eventCards = [
  'Evento: todos cambian de sitio.',
  'Evento: intercambiad nombres hasta el final de la ronda.',
  'Evento: intercambiad bebida con alguien, solo si ambos aceptais.',
  'Evento: intercambiad movil durante 2 minutos, sin abrir nada privado.',
  'Evento: intercambiad asiento.',
  'Evento: cambiad avatares hasta el final de la partida.',
];

const minigames = [
  'Piedra, papel o tijera contra otro jugador.',
  'Cara o cruz: si fallas, aceptas una pregunta extra.',
  'Adivina el numero del 1 al 10. El grupo solo puede decir mayor o menor.',
  'Pasa la palabra: di una palabra y el siguiente jugador continua sin repetir.',
  'Memoria: repite una lista que el grupo va ampliando.',
  'Mimica: representa una pelicula y que la adivinen.',
  'Tabu: explica una palabra sin usar las 3 palabras prohibidas que diga el grupo.',
  'Dibuja algo en 30 segundos y que el grupo lo adivine.',
  'Charadas: interpreta una profesion sin hablar.',
];

const chaosCards = [
  'Caos: todos cambian de asiento.',
  'Caos: todos cambian de nombre durante una ronda.',
  'Caos: todos hablan como robots hasta el siguiente turno.',
  'Caos: todos hablan cantando durante una ronda.',
  'Caos: todos hablan susurrando durante una ronda.',
  'Caos: todos deben rimar durante una ronda.',
  'Caos: todos hablan con acento durante una ronda.',
];

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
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
    ...superlatives.map((item) => ({
      type: 'truth',
      text: `Superlativo: quien es el mas ${item}? Todo el grupo vota.`,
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
      tags: ['truth', 'romantica'],
    })),
    ...spicyCards.map((text) => ({
      type: 'truth',
      text: `Picante: ${text}`,
      level: 3,
      streamSafe: false,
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
      tags: ['dare', tag],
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
    ...actingPrompts.map((item) => ({
      type: 'dare',
      text: `Actuacion: imita a ${item} durante 20 segundos.`,
      level: 1,
      tags: ['dare', 'actuacion'],
    })),
    ...dancePrompts.map((item) => ({
      type: 'dare',
      text: `Baile: haz ${item} durante 15 segundos.`,
      level: 1,
      tags: ['dare', 'baile'],
    })),
    ...voicePrompts.map((item) => ({
      type: 'dare',
      text: `Voz: ${item} durante 15 segundos.`,
      level: item === 'voz sexy' ? 3 : 1,
      streamSafe: item !== 'voz sexy',
      tags: ['dare', 'voz'],
    })),
    ...humiliationPrompts.map((text) => ({
      type: 'dare',
      text: `Humillacion: ${text}.`,
      level: 2,
      tags: ['dare', 'humillacion'],
    })),
    ...drinkPrompts.map((text) => ({
      type: 'dare',
      text: `Bebida: ${text}`,
      level: 2,
      alcohol: true,
      tags: ['dare', 'bebida'],
    })),
    ...clothingPrompts.map((text) => ({
      type: 'dare',
      text,
      level: 3,
      streamSafe: false,
      nudity: true,
      tags: ['dare', 'super-picante', 'ropa'],
    })),
    ...specialCards.map((text) => ({
      type: 'dare',
      text: `Carta especial: ${text}`,
      level: 2,
      tags: ['dare', 'especial'],
    })),
    ...groupCards.map((text) => ({
      type: text.includes('responden') || text.includes('votan') || text.includes('senalan') ? 'truth' : 'dare',
      text: `Carta de grupo: ${text}`,
      level: 1,
      tags: ['grupo'],
    })),
    ...eventCards.map((text) => ({
      type: 'dare',
      text,
      level: text.includes('movil') ? 3 : 1,
      streamSafe:
        !text.includes('sitio') &&
        !text.includes('asiento') &&
        !text.includes('bebida') &&
        !text.includes('movil'),
      phone: text.includes('movil'),
      tags: ['dare', 'evento'],
    })),
    ...minigames.map((text) => ({
      type: 'dare',
      text: `Minijuego: ${text}`,
      level: 1,
      tags: ['dare', 'minijuego'],
    })),
    ...chaosCards.map((text) => ({
      type: 'dare',
      text,
      level: 1,
      streamSafe: !text.includes('asiento'),
      tags: ['dare', 'caos'],
    })),
  ];
}

export function buildSeedCards() {
  const counts = { truth: 0, dare: 0 };

  return buildRawCards().map((card) => {
    counts[card.type] += 1;
    const prefix = card.type === 'truth' ? 'truth' : 'dare';
    const slug = normalize(card.tags.at(-1) || card.text).slice(0, 28);

    return {
      id: `${prefix}-${String(counts[card.type]).padStart(3, '0')}-${slug}`,
      text: card.text,
      type: card.type,
      level: card.level,
      streamSafe: card.streamSafe ?? true,
      nudity: card.nudity ?? false,
      screenShare: card.screenShare ?? false,
      phone: card.phone ?? false,
      alcohol: card.alcohol ?? false,
      language: 'es',
      enabled: true,
      tags: [...new Set([card.type, ...card.tags])],
      createdAt: null,
    };
  });
}
