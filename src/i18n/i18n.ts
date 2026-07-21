import { create } from 'zustand';
import type { Language } from '../types/game';

export type TranslationKey =
  | 'app.loading'
  | 'nav.language'
  | 'nav.logout'
  | 'nav.back'
  | 'nav.reset'
  | 'home.subtitle'
  | 'home.create.title'
  | 'home.create.desc'
  | 'home.create.button'
  | 'home.roomPassword'
  | 'home.roomPassword.placeholder'
  | 'home.join.title'
  | 'home.join.desc'
  | 'home.join.roomCode'
  | 'home.join.password'
  | 'home.join.button'
  | 'home.local.title'
  | 'home.local.desc'
  | 'home.stream.title'
  | 'home.stream.desc'
  | 'login.subtitle'
  | 'login.nameLabel'
  | 'login.namePlaceholder'
  | 'login.guestButton'
  | 'login.divider'
  | 'login.googleButton'
  | 'login.footer'
  | 'login.errorName'
  | 'login.errorAnonymous'
  | 'login.errorGoogle'
  | 'common.creating'
  | 'common.joining'
  | 'settings.title'
  | 'settings.helper'
  | 'settings.streamHelper'
  | 'settings.intensity'
  | 'settings.spicy.soft'
  | 'settings.spicy.softDesc'
  | 'settings.spicy.normal'
  | 'settings.spicy.normalDesc'
  | 'settings.spicy.hot'
  | 'settings.spicy.hotDesc'
  | 'settings.streamMode'
  | 'settings.streamModeDesc'
  | 'settings.alcohol'
  | 'settings.alcoholDesc'
  | 'settings.phone'
  | 'settings.phoneDesc'
  | 'settings.phoneStreamDesc'
  | 'settings.physical'
  | 'settings.physicalDesc'
  | 'settings.physicalStreamDesc'
  | 'settings.group'
  | 'settings.groupDesc'
  | 'settings.screen'
  | 'settings.screenDesc'
  | 'settings.screenStreamDesc'
  | 'settings.clothes'
  | 'settings.clothesDesc'
  | 'settings.clothesStreamDesc'
  | 'settings.blockedByStream'
  | 'settings.maxPlayers'
  | 'local.mode'
  | 'local.streamMode'
  | 'local.physicalTitle'
  | 'local.streamTitle'
  | 'local.filtersTitle'
  | 'local.filtersDesc'
  | 'local.streamFiltersDesc'
  | 'local.availableDeck'
  | 'local.questions'
  | 'local.dares'
  | 'local.start'
  | 'local.startStreamDice'
  | 'local.startChoice'
  | 'local.choiceMode'
  | 'local.choiceTitle'
  | 'local.choiceDesc'
  | 'local.diceTitle'
  | 'local.diceDesc'
  | 'local.pickDeck'
  | 'local.rollDice'
  | 'local.ready'
  | 'local.cardDone'
  | 'local.drawCard'
  | 'local.nextDecks'
  | 'local.nextRoll'
  | 'local.deckBlue'
  | 'local.deckRed'
  | 'local.deck'
  | 'local.tapToDraw'
  | 'local.cardsAvailable'
  | 'local.step.choice1'
  | 'local.step.choice2'
  | 'local.step.penalty'
  | 'local.step.choice4'
  | 'local.step.dice1'
  | 'local.step.dice2'
  | 'local.step.dice4'
  | 'card.truth'
  | 'card.dare'
  | 'card.dealing'
  | 'card.revealing'
  | 'card.ifPass'
  | 'card.noAnswer'
  | 'card.noComplete'
  | 'card.drinkSingular'
  | 'card.drinkPlural'
  | 'card.answered'
  | 'card.completed'
  | 'card.pass'
  | 'card.resolvedAction'
  | 'card.resolved'
  | 'card.waitResolved'
  | 'card.waiting'
  | 'card.tag.drink'
  | 'card.tag.physical'
  | 'card.tag.group'
  | 'card.tag.phone'
  | 'card.tag.screen'
  | 'card.tag.clothes'
  | 'card.tag.safe'
  | 'lobby.title'
  | 'lobby.desc'
  | 'lobby.roomCode'
  | 'lobby.copy'
  | 'lobby.copied'
  | 'lobby.leave'
  | 'lobby.start'
  | 'lobby.starting'
  | 'lobby.waitingHost'
  | 'lobby.needPlayers'
  | 'game.room'
  | 'game.round'
  | 'game.finish'
  | 'game.finishing'
  | 'game.yourTurn'
  | 'game.turnOf'
  | 'game.drawCard'
  | 'game.waitDraw'
  | 'game.nextTurn'
  | 'game.players';

type TranslationTable = Record<TranslationKey, string>;

const STORAGE_KEY = 'chupifriends_language';

const translations: Record<Language, TranslationTable> = {
  es: {
    'app.loading': 'Cargando ChupiFriends...',
    'nav.language': 'Idioma',
    'nav.logout': 'Salir',
    'nav.back': 'Volver',
    'nav.reset': 'Reiniciar',
    'home.subtitle': 'Elige como vais a jugar y ajusta los filtros antes de empezar.',
    'home.create.title': 'Crear partida online',
    'home.create.desc': 'Cada jugador entra con su movil usando el codigo de sala',
    'home.create.button': 'Crear partida online',
    'home.roomPassword': 'Clave de sala',
    'home.roomPassword.placeholder': 'Deja vacio para sala abierta',
    'home.join.title': 'Unirse con codigo',
    'home.join.desc': 'Introduce el codigo de 6 digitos de la sala',
    'home.join.roomCode': 'Codigo de sala',
    'home.join.password': 'Contrasena',
    'home.join.button': 'Unirse a la partida',
    'home.local.title': 'Jugar en fisico',
    'home.local.desc': 'Un grupo presencial, un movil, dado y cartas locales.',
    'home.stream.title': 'Modo local',
    'home.stream.desc': 'Un solo dispositivo, barajas de Pregunta o Reto y filtros ajustables.',
    'login.subtitle': 'El juego de verdad o reto para amigos',
    'login.nameLabel': 'Tu nombre en la partida',
    'login.namePlaceholder': 'Ej. Alex',
    'login.guestButton': 'Jugar como invitado',
    'login.divider': 'o',
    'login.googleButton': 'Continuar con Google',
    'login.footer': 'Al jugar aceptas pasarlo bien',
    'login.errorName': 'Escribe un nombre para que tus amigos te reconozcan.',
    'login.errorAnonymous': 'No se pudo iniciar sesion. Intentalo de nuevo.',
    'login.errorGoogle': 'No se pudo iniciar con Google. Intentalo de nuevo.',
    'common.creating': 'Creando...',
    'common.joining': 'Uniendose...',
    'settings.title': 'Filtros de partida',
    'settings.helper': 'Estos mismos filtros se usan en online y local para que todos entiendan que cartas entran.',
    'settings.streamHelper': 'Los filtros son los mismos que en cualquier partida. Restringido bloquea movil, pantalla y ropa; fisico presencial queda como filtro independiente.',
    'settings.intensity': 'Intensidad',
    'settings.spicy.soft': 'Suave',
    'settings.spicy.softDesc': 'Risas tranquilas y preguntas ligeras',
    'settings.spicy.normal': 'Normal',
    'settings.spicy.normalDesc': 'Mezcla divertida con algo de picante',
    'settings.spicy.hot': 'Picante',
    'settings.spicy.hotDesc': 'Secretos intensos y retos atrevidos',
    'settings.streamMode': 'Restringido',
    'settings.streamModeDesc': 'Oculta cartas de movil, pantalla o ropa para una partida mas controlada',
    'settings.alcohol': 'Alcohol',
    'settings.alcoholDesc': 'Incluye cartas de beber o repartir tragos',
    'settings.phone': 'Movil',
    'settings.phoneDesc': 'Incluye cartas de ensenar, pasar o intercambiar el movil',
    'settings.phoneStreamDesc': 'Bloqueado por restringido: puede exponer datos privados o requerir otro movil',
    'settings.physical': 'Fisico presencial',
    'settings.physicalDesc': 'Incluye cartas de cambiar sitio, intercambiar objetos o depender del grupo en persona',
    'settings.physicalStreamDesc': 'Bloqueado por restringido: requiere acciones imposibles si solo se comparte pantalla',
    'settings.group': 'Grupal',
    'settings.groupDesc': 'Incluye preguntas para votar, elegir jugadores y retos de toda la sala',
    'settings.screen': 'Pantalla',
    'settings.screenDesc': 'Incluye cartas de mostrar escritorio, navegador o apps',
    'settings.screenStreamDesc': 'Bloqueado por restringido: evita filtrar informacion privada',
    'settings.clothes': 'Ropa',
    'settings.clothesDesc': 'Permite cartas de quitarse prendas o super picantes',
    'settings.clothesStreamDesc': 'Bloqueado por restringido: mantiene la partida mas controlada',
    'settings.blockedByStream': 'Bloqueado por restringido',
    'settings.maxPlayers': 'Max jugadores',
    'local.mode': 'Modo local',
    'local.streamMode': 'Modo local',
    'local.physicalTitle': 'Jugar en fisico',
    'local.streamTitle': 'Modo local',
    'local.filtersTitle': 'Filtros de partida',
    'local.filtersDesc': 'Configura el mazo y empieza. En local no hay jugadores ni turnos: se tira, sale carta y se pasa el movil si hace falta.',
    'local.streamFiltersDesc': 'Configura una partida local con movil, pantalla y ropa bloqueados. Fisico presencial se controla con su propio filtro.',
    'local.availableDeck': 'Mazo disponible',
    'local.questions': 'Preguntas',
    'local.dares': 'Retos',
    'local.start': 'Empezar modo local',
    'local.startStreamDice': 'Empezar dado local',
    'local.startChoice': 'Empezar Pregunta o Reto',
    'local.choiceMode': 'Tipo de juego local',
    'local.choiceTitle': 'Pregunta o Reto',
    'local.choiceDesc': 'Dos barajas visibles para elegir cada carta en directo',
    'local.diceTitle': 'Dado clasico',
    'local.diceDesc': 'El dado decide si toca pregunta o reto',
    'local.pickDeck': 'Elige baraja',
    'local.rollDice': 'Tira el dado',
    'local.ready': 'Listo para jugar',
    'local.cardDone': 'Carta completada',
    'local.drawCard': 'Sacar carta',
    'local.nextDecks': 'Volver a las barajas',
    'local.nextRoll': 'Otra tirada',
    'local.deckBlue': 'Baraja azul',
    'local.deckRed': 'Baraja roja',
    'local.deck': 'Deck',
    'local.tapToDraw': 'tocar para sacar',
    'local.cardsAvailable': 'Cartas disponibles',
    'local.step.choice1': '1. Elige Pregunta o Reto.',
    'local.step.choice2': '2. Lee la carta en pantalla.',
    'local.step.penalty': '3. Si pasas, bebes tantos tragos como picante tenga la carta.',
    'local.step.choice4': '4. Vuelve a elegir baraja.',
    'local.step.dice1': '1. Pulsa tirar dado.',
    'local.step.dice2': '2. Saca la carta que toque.',
    'local.step.dice4': '4. Otra tirada.',
    'card.truth': 'Verdad',
    'card.dare': 'Reto',
    'card.dealing': 'Repartiendo carta...',
    'card.revealing': 'Revelando carta...',
    'card.ifPass': 'Si pasas',
    'card.noAnswer': 'No responder',
    'card.noComplete': 'No cumplir',
    'card.drinkSingular': 'trago',
    'card.drinkPlural': 'tragos',
    'card.answered': 'Respondido',
    'card.completed': 'Cumplido',
    'card.pass': 'Paso',
    'card.resolvedAction': 'Carta resuelta',
    'card.resolved': 'Carta resuelta. Espera el siguiente turno.',
    'card.waitResolved': '{name} resolvio la carta.',
    'card.waiting': 'Esperando a que {name} responda/juegue...',
    'card.tag.drink': 'Beber',
    'card.tag.physical': 'Fisico',
    'card.tag.group': 'Grupal',
    'card.tag.phone': 'Movil',
    'card.tag.screen': 'Pantalla',
    'card.tag.clothes': 'Ropa',
    'card.tag.safe': 'Seguro',
    'lobby.title': 'Sala de espera',
    'lobby.desc': 'Comparte el codigo con tus amigos para empezar a jugar',
    'lobby.roomCode': 'Codigo de sala',
    'lobby.copy': 'Copiar',
    'lobby.copied': 'Copiado',
    'lobby.leave': 'Salir de la sala',
    'lobby.start': 'Empezar partida',
    'lobby.starting': 'Iniciando...',
    'lobby.waitingHost': 'Esperando a que el anfitrion empiece...',
    'lobby.needPlayers': 'Se necesitan minimo 2 jugadores para jugar.',
    'game.room': 'Sala',
    'game.round': 'Ronda',
    'game.finish': 'Finalizar partida',
    'game.finishing': 'Terminando...',
    'game.yourTurn': 'Es tu turno de jugar',
    'game.turnOf': 'Turno de: {name}',
    'game.drawCard': 'Sacar carta',
    'game.waitDraw': 'Esperando a que {name} saque carta...',
    'game.nextTurn': 'Siguiente turno',
    'game.players': 'Jugadores',
  },
  en: {
    'app.loading': 'Loading ChupiFriends...',
    'nav.language': 'Language',
    'nav.logout': 'Log out',
    'nav.back': 'Back',
    'nav.reset': 'Reset',
    'home.subtitle': 'Choose how you want to play and adjust the filters before starting.',
    'home.create.title': 'Create online game',
    'home.create.desc': 'Each player joins from their phone using the room code',
    'home.create.button': 'Create online game',
    'home.roomPassword': 'Room key',
    'home.roomPassword.placeholder': 'Leave empty for an open room',
    'home.join.title': 'Join with code',
    'home.join.desc': 'Enter the 6-digit room code',
    'home.join.roomCode': 'Room code',
    'home.join.password': 'Password',
    'home.join.button': 'Join game',
    'home.local.title': 'Play in person',
    'home.local.desc': 'One in-person group, one phone, dice and local cards.',
    'home.stream.title': 'Local mode',
    'home.stream.desc': 'One device, Question or Dare decks and adjustable filters.',
    'login.subtitle': 'The truth or dare game for friends',
    'login.nameLabel': 'Your game name',
    'login.namePlaceholder': 'E.g. Alex',
    'login.guestButton': 'Play as guest',
    'login.divider': 'or',
    'login.googleButton': 'Continue with Google',
    'login.footer': 'By playing, you agree to have fun',
    'login.errorName': 'Write a name so your friends can recognize you.',
    'login.errorAnonymous': 'Could not sign in. Try again.',
    'login.errorGoogle': 'Could not sign in with Google. Try again.',
    'common.creating': 'Creating...',
    'common.joining': 'Joining...',
    'settings.title': 'Game filters',
    'settings.helper': 'These same filters are used in online and local modes so everyone understands what can appear.',
    'settings.streamHelper': 'The filters are the same as any game. Restricted blocks phone, screen and clothing cards; in-person stays as its own filter.',
    'settings.intensity': 'Intensity',
    'settings.spicy.soft': 'Soft',
    'settings.spicy.softDesc': 'Light laughs and easy questions',
    'settings.spicy.normal': 'Normal',
    'settings.spicy.normalDesc': 'A fun mix with some spice',
    'settings.spicy.hot': 'Spicy',
    'settings.spicy.hotDesc': 'Intense secrets and bolder dares',
    'settings.streamMode': 'Restricted',
    'settings.streamModeDesc': 'Hides phone, screen and clothing cards for a more controlled game',
    'settings.alcohol': 'Alcohol',
    'settings.alcoholDesc': 'Includes drinking and drink-giving cards',
    'settings.phone': 'Phone',
    'settings.phoneDesc': 'Includes cards that show, pass or swap phones',
    'settings.phoneStreamDesc': 'Blocked by restricted: may expose private data or require another phone',
    'settings.physical': 'In-person',
    'settings.physicalDesc': 'Includes cards that require changing seats, swapping objects or being together',
    'settings.physicalStreamDesc': 'Blocked by restricted: requires actions impossible with screen share only',
    'settings.group': 'Group',
    'settings.groupDesc': 'Includes voting questions, player choices and full-room dares',
    'settings.screen': 'Screen',
    'settings.screenDesc': 'Includes cards showing desktop, browser or apps',
    'settings.screenStreamDesc': 'Blocked by restricted: avoids leaking private info',
    'settings.clothes': 'Clothes',
    'settings.clothesDesc': 'Allows clothing-removal and super spicy cards',
    'settings.clothesStreamDesc': 'Blocked by restricted: keeps the game more controlled',
    'settings.blockedByStream': 'Blocked by restricted',
    'settings.maxPlayers': 'Max players',
    'local.mode': 'Local mode',
    'local.streamMode': 'Local mode',
    'local.physicalTitle': 'Play in person',
    'local.streamTitle': 'Local mode',
    'local.filtersTitle': 'Game filters',
    'local.filtersDesc': 'Set up the deck and start. Local mode has no players or turns: roll, draw and pass the phone if needed.',
    'local.streamFiltersDesc': 'Set up a local game with phone, screen and clothing cards blocked. In-person is controlled by its own filter.',
    'local.availableDeck': 'Available deck',
    'local.questions': 'Questions',
    'local.dares': 'Dares',
    'local.start': 'Start local mode',
    'local.startStreamDice': 'Start local dice',
    'local.startChoice': 'Start Question or Dare',
    'local.choiceMode': 'Local game type',
    'local.choiceTitle': 'Question or Dare',
    'local.choiceDesc': 'Two visible decks to choose each card live',
    'local.diceTitle': 'Classic dice',
    'local.diceDesc': 'The dice decides question or dare',
    'local.pickDeck': 'Pick a deck',
    'local.rollDice': 'Roll the dice',
    'local.ready': 'Ready to play',
    'local.cardDone': 'Card completed',
    'local.drawCard': 'Draw card',
    'local.nextDecks': 'Back to decks',
    'local.nextRoll': 'Roll again',
    'local.deckBlue': 'Blue deck',
    'local.deckRed': 'Red deck',
    'local.deck': 'Deck',
    'local.tapToDraw': 'tap to draw',
    'local.cardsAvailable': 'Cards available',
    'local.step.choice1': '1. Choose Question or Dare.',
    'local.step.choice2': '2. Read the card on screen.',
    'local.step.penalty': '3. If you pass, drink as many sips as the card spice level.',
    'local.step.choice4': '4. Choose a deck again.',
    'local.step.dice1': '1. Roll the dice.',
    'local.step.dice2': '2. Draw the matching card.',
    'local.step.dice4': '4. Roll again.',
    'card.truth': 'Truth',
    'card.dare': 'Dare',
    'card.dealing': 'Dealing card...',
    'card.revealing': 'Revealing card...',
    'card.ifPass': 'If you pass',
    'card.noAnswer': 'No answer',
    'card.noComplete': 'No completion',
    'card.drinkSingular': 'sip',
    'card.drinkPlural': 'sips',
    'card.answered': 'Answered',
    'card.completed': 'Completed',
    'card.pass': 'Pass',
    'card.resolvedAction': 'Card resolved',
    'card.resolved': 'Card resolved. Wait for the next turn.',
    'card.waitResolved': '{name} resolved the card.',
    'card.waiting': 'Waiting for {name} to answer/play...',
    'card.tag.drink': 'Drink',
    'card.tag.physical': 'In-person',
    'card.tag.group': 'Group',
    'card.tag.phone': 'Phone',
    'card.tag.screen': 'Screen',
    'card.tag.clothes': 'Clothes',
    'card.tag.safe': 'Safe',
    'lobby.title': 'Waiting room',
    'lobby.desc': 'Share the code with your friends to start playing',
    'lobby.roomCode': 'Room code',
    'lobby.copy': 'Copy',
    'lobby.copied': 'Copied',
    'lobby.leave': 'Leave room',
    'lobby.start': 'Start game',
    'lobby.starting': 'Starting...',
    'lobby.waitingHost': 'Waiting for the host to start...',
    'lobby.needPlayers': 'At least 2 players are needed to play.',
    'game.room': 'Room',
    'game.round': 'Round',
    'game.finish': 'Finish game',
    'game.finishing': 'Finishing...',
    'game.yourTurn': 'It is your turn',
    'game.turnOf': 'Turn of: {name}',
    'game.drawCard': 'Draw card',
    'game.waitDraw': 'Waiting for {name} to draw a card...',
    'game.nextTurn': 'Next turn',
    'game.players': 'Players',
  },
  pt: {
    'app.loading': 'Carregando ChupiFriends...',
    'nav.language': 'Idioma',
    'nav.logout': 'Sair',
    'nav.back': 'Voltar',
    'nav.reset': 'Reiniciar',
    'home.subtitle': 'Escolha como voces vao jogar e ajuste os filtros antes de comecar.',
    'home.create.title': 'Criar partida online',
    'home.create.desc': 'Cada jogador entra pelo celular usando o codigo da sala',
    'home.create.button': 'Criar partida online',
    'home.roomPassword': 'Chave da sala',
    'home.roomPassword.placeholder': 'Deixe vazio para sala aberta',
    'home.join.title': 'Entrar com codigo',
    'home.join.desc': 'Digite o codigo de 6 digitos da sala',
    'home.join.roomCode': 'Codigo da sala',
    'home.join.password': 'Senha',
    'home.join.button': 'Entrar na partida',
    'home.local.title': 'Jogar presencial',
    'home.local.desc': 'Um grupo presencial, um celular, dado e cartas locais.',
    'home.stream.title': 'Modo local',
    'home.stream.desc': 'Um dispositivo, baralhos de Pergunta ou Desafio e filtros ajustaveis.',
    'login.subtitle': 'O jogo de verdade ou desafio para amigos',
    'login.nameLabel': 'Seu nome na partida',
    'login.namePlaceholder': 'Ex. Alex',
    'login.guestButton': 'Jogar como convidado',
    'login.divider': 'ou',
    'login.googleButton': 'Continuar com Google',
    'login.footer': 'Ao jogar, voce aceita se divertir',
    'login.errorName': 'Escreva um nome para seus amigos reconhecerem voce.',
    'login.errorAnonymous': 'Nao foi possivel iniciar sessao. Tente de novo.',
    'login.errorGoogle': 'Nao foi possivel entrar com Google. Tente de novo.',
    'common.creating': 'Criando...',
    'common.joining': 'Entrando...',
    'settings.title': 'Filtros da partida',
    'settings.helper': 'Os mesmos filtros sao usados no online e local para todos entenderem quais cartas entram.',
    'settings.streamHelper': 'Os filtros sao iguais aos de qualquer partida. Restrito bloqueia celular, tela e roupa; presencial fica como filtro independente.',
    'settings.intensity': 'Intensidade',
    'settings.spicy.soft': 'Leve',
    'settings.spicy.softDesc': 'Risos tranquilos e perguntas leves',
    'settings.spicy.normal': 'Normal',
    'settings.spicy.normalDesc': 'Mistura divertida com um pouco de picante',
    'settings.spicy.hot': 'Picante',
    'settings.spicy.hotDesc': 'Segredos intensos e desafios ousados',
    'settings.streamMode': 'Restrito',
    'settings.streamModeDesc': 'Oculta cartas de celular, tela e roupa para uma partida mais controlada',
    'settings.alcohol': 'Alcool',
    'settings.alcoholDesc': 'Inclui cartas de beber ou distribuir goles',
    'settings.phone': 'Celular',
    'settings.phoneDesc': 'Inclui cartas de mostrar, passar ou trocar celular',
    'settings.phoneStreamDesc': 'Bloqueado por restrito: pode expor dados privados ou exigir outro celular',
    'settings.physical': 'Presencial',
    'settings.physicalDesc': 'Inclui cartas de trocar lugar, objetos ou depender do grupo presente',
    'settings.physicalStreamDesc': 'Bloqueado por restrito: exige acoes impossiveis apenas compartilhando tela',
    'settings.group': 'Grupo',
    'settings.groupDesc': 'Inclui perguntas de votacao, escolha de jogadores e desafios da sala toda',
    'settings.screen': 'Tela',
    'settings.screenDesc': 'Inclui cartas de mostrar desktop, navegador ou apps',
    'settings.screenStreamDesc': 'Bloqueado por restrito: evita vazar informacoes privadas',
    'settings.clothes': 'Roupa',
    'settings.clothesDesc': 'Permite cartas de tirar pecas de roupa ou super picantes',
    'settings.clothesStreamDesc': 'Bloqueado por restrito: mantem a partida mais controlada',
    'settings.blockedByStream': 'Bloqueado por restrito',
    'settings.maxPlayers': 'Max jogadores',
    'local.mode': 'Modo local',
    'local.streamMode': 'Modo local',
    'local.physicalTitle': 'Jogar presencial',
    'local.streamTitle': 'Modo local',
    'local.filtersTitle': 'Filtros da partida',
    'local.filtersDesc': 'Configure o baralho e comece. No local nao ha jogadores nem turnos: rola, sai carta e passa o celular se precisar.',
    'local.streamFiltersDesc': 'Configure uma partida local com celular, tela e roupa bloqueados. Presencial e controlado pelo proprio filtro.',
    'local.availableDeck': 'Baralho disponivel',
    'local.questions': 'Perguntas',
    'local.dares': 'Desafios',
    'local.start': 'Comecar modo local',
    'local.startStreamDice': 'Comecar dado local',
    'local.startChoice': 'Comecar Pergunta ou Desafio',
    'local.choiceMode': 'Tipo de jogo local',
    'local.choiceTitle': 'Pergunta ou Desafio',
    'local.choiceDesc': 'Dois baralhos visiveis para escolher cada carta ao vivo',
    'local.diceTitle': 'Dado classico',
    'local.diceDesc': 'O dado decide se sai pergunta ou desafio',
    'local.pickDeck': 'Escolha baralho',
    'local.rollDice': 'Role o dado',
    'local.ready': 'Pronto para jogar',
    'local.cardDone': 'Carta concluida',
    'local.drawCard': 'Comprar carta',
    'local.nextDecks': 'Voltar aos baralhos',
    'local.nextRoll': 'Outra rolagem',
    'local.deckBlue': 'Baralho azul',
    'local.deckRed': 'Baralho vermelho',
    'local.deck': 'Baralho',
    'local.tapToDraw': 'tocar para comprar',
    'local.cardsAvailable': 'Cartas disponiveis',
    'local.step.choice1': '1. Escolha Pergunta ou Desafio.',
    'local.step.choice2': '2. Leia a carta na tela.',
    'local.step.penalty': '3. Se passar, beba tantos goles quanto o nivel picante da carta.',
    'local.step.choice4': '4. Escolha outro baralho.',
    'local.step.dice1': '1. Role o dado.',
    'local.step.dice2': '2. Compre a carta indicada.',
    'local.step.dice4': '4. Role de novo.',
    'card.truth': 'Verdade',
    'card.dare': 'Desafio',
    'card.dealing': 'Distribuindo carta...',
    'card.revealing': 'Revelando carta...',
    'card.ifPass': 'Se passar',
    'card.noAnswer': 'Nao responder',
    'card.noComplete': 'Nao cumprir',
    'card.drinkSingular': 'gole',
    'card.drinkPlural': 'goles',
    'card.answered': 'Respondido',
    'card.completed': 'Cumprido',
    'card.pass': 'Passo',
    'card.resolvedAction': 'Carta resolvida',
    'card.resolved': 'Carta resolvida. Aguarde o proximo turno.',
    'card.waitResolved': '{name} resolveu a carta.',
    'card.waiting': 'Esperando {name} responder/jogar...',
    'card.tag.drink': 'Beber',
    'card.tag.physical': 'Presencial',
    'card.tag.group': 'Grupo',
    'card.tag.phone': 'Celular',
    'card.tag.screen': 'Tela',
    'card.tag.clothes': 'Roupa',
    'card.tag.safe': 'Seguro',
    'lobby.title': 'Sala de espera',
    'lobby.desc': 'Compartilhe o codigo com seus amigos para comecar',
    'lobby.roomCode': 'Codigo da sala',
    'lobby.copy': 'Copiar',
    'lobby.copied': 'Copiado',
    'lobby.leave': 'Sair da sala',
    'lobby.start': 'Comecar partida',
    'lobby.starting': 'Iniciando...',
    'lobby.waitingHost': 'Esperando o anfitriao comecar...',
    'lobby.needPlayers': 'Sao necessarios pelo menos 2 jogadores.',
    'game.room': 'Sala',
    'game.round': 'Rodada',
    'game.finish': 'Finalizar partida',
    'game.finishing': 'Finalizando...',
    'game.yourTurn': 'E a sua vez',
    'game.turnOf': 'Vez de: {name}',
    'game.drawCard': 'Comprar carta',
    'game.waitDraw': 'Esperando {name} comprar uma carta...',
    'game.nextTurn': 'Proximo turno',
    'game.players': 'Jogadores',
  },
};

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

function getInitialLanguage(): Language {
  if (typeof localStorage === 'undefined') return 'es';
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'en' || saved === 'pt' || saved === 'es' ? saved : 'es';
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: getInitialLanguage(),
  setLanguage: (language) => {
    localStorage.setItem(STORAGE_KEY, language);
    set({ language });
  },
}));

export function useI18n() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  const t = (key: TranslationKey, values?: Record<string, string | number>) => {
    let text = translations[language][key] || translations.es[key] || key;
    if (values) {
      Object.entries(values).forEach(([name, value]) => {
        text = text.replaceAll(`{${name}}`, String(value));
      });
    }
    return text;
  };

  return { language, setLanguage, t };
}
