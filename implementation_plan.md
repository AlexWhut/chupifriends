# ChupiFriends — Plan de Implementación MVP

Plataforma multijugador en tiempo real estilo Jackbox/Uno/Gartic Phone. El navegador es el cliente, Firebase es el backend completo. El MVP permite: crear partida → unirse con código → elegir filtros → tirar dado → sacar carta → pasar turno → finalizar.

---

## User Review Required

> [!IMPORTANT]
> **TailwindCSS**: Has mencionado TailwindCSS en el stack. ¿Confirmas **TailwindCSS v4** (la última)? Lo usaré con Shadcn/ui.

> [!IMPORTANT]
> **Firebase Project**: ¿Ya tienes un proyecto Firebase creado o necesitas que te guíe para crearlo? Necesitaremos las credenciales (`firebaseConfig`) antes del Sprint 1.

> [!WARNING]
> **Firebase Blaze Plan**: Firestore real-time listeners + Firebase Functions requieren el plan **Blaze** (pay-as-you-go). El plan Spark (gratis) tiene límites estrictos. Para desarrollo y MVP será casi gratis, pero necesitas tener una tarjeta vinculada.

> [!IMPORTANT]
> **Idioma de las cartas**: ¿El MVP será solo en español o necesitas soporte multiidioma desde el inicio? El schema lo soporta, pero afecta cuántas cartas hay que crear.

## Open Questions

1. **Dominio de hosting**: ¿Usarás Firebase Hosting con dominio por defecto (`chupifriends.web.app`) o tienes un dominio propio?
2. **Avatares**: ¿Los jugadores eligen de un set predefinido de avatares o se genera algo automático (iniciales, Dicebear, etc.)?
3. **Número de cartas inicial**: ¿Cuántas cartas quieres para el MVP? Recomiendo mínimo **50 truths + 50 dares** para que no se repitan rápido.
4. **Máximo de jugadores por sala**: ¿Hay un límite? Recomiendo **2-12** para el MVP.
5. **Dado**: ¿Solo 2 caras (Truth/Dare) como mencionas, o prefieres un dado con más opciones para futuras expansiones?

---

## Tech Stack Definitivo

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Build | Vite | 6.x |
| UI Framework | React | 19.x |
| Routing | React Router | 7.x |
| State Management | Zustand | 5.x |
| Server State | TanStack Query (React Query) | 5.x |
| Styling | TailwindCSS | 4.x |
| Components | Shadcn/ui | latest |
| Animations | Framer Motion | 12.x |
| Forms | React Hook Form + Zod | latest |
| Auth | Firebase Authentication | 11.x |
| Database | Cloud Firestore | 11.x |
| Functions | Firebase Functions | 2nd gen |
| Storage | Firebase Storage | 11.x |
| Hosting | Firebase Hosting | - |
| Language | TypeScript | 5.x |

---

## Arquitectura General

```mermaid
graph TB
    subgraph "Frontend - React + Vite"
        UI["UI Components<br/>Shadcn/ui + Framer Motion"]
        Pages["Pages<br/>React Router"]
        Store["Zustand Store"]
        Hooks["Custom Hooks"]
        Engine["Game Engine<br/>(Pure TypeScript)"]
    end

    subgraph "Firebase Backend"
        Auth["Firebase Auth<br/>Anonymous + Google"]
        FS["Cloud Firestore<br/>Real-time listeners"]
        Func["Cloud Functions<br/>Server-side validation"]
        Host["Firebase Hosting"]
        Storage["Firebase Storage<br/>Assets"]
    end

    UI --> Store
    Pages --> Hooks
    Hooks --> Engine
    Hooks --> Store
    Engine --> FS
    Auth --> FS
    Func --> FS
    UI --> Host
```

---

## Esquema de Base de Datos (Firestore)

```mermaid
erDiagram
    GAMES ||--o{ PLAYERS : contains
    GAMES {
        string id PK
        string code "6 dígitos: 845217"
        string password "opcional, hash"
        string hostId FK
        string status "waiting|starting|playing|paused|finished"
        number currentTurn "índice del turno actual"
        string currentCard "ID de carta actual"
        string currentPlayerId "jugador actual"
        string diceResult "truth|dare|null"
        map settings "configuración embebida"
        timestamp createdAt
        timestamp updatedAt
    }

    PLAYERS {
        string id PK
        string gameId FK
        string userId FK
        string name
        string avatar
        string status "connected|disconnected|spectator|host|playing"
        number turnOrder
        number score
        timestamp joinedAt
    }

    CARDS {
        string id PK
        string text "Texto de la carta"
        string type "truth|dare"
        number level "1-3"
        boolean streamSafe
        boolean nudity
        boolean screenShare
        boolean phone
        boolean alcohol
        string language "es|en"
        boolean enabled
        string[] tags "etiquetas opcionales"
        timestamp createdAt
    }

    USERS {
        string id PK "= Firebase Auth UID"
        string displayName
        string email "null si anónimo"
        string provider "anonymous|google"
        timestamp createdAt
        timestamp lastSeen
    }
```

### Detalle de `settings` (embebido en `games`)

```typescript
interface GameSettings {
  streamMode: boolean;       // Modo streamer (filtra NSFW)
  spicyLevel: number;        // 1=soft, 2=medium, 3=spicy
  allowNudity: boolean;
  allowAlcohol: boolean;
  allowPhone: boolean;
  allowScreenShare: boolean;
  language: 'es' | 'en';
  customDeck: string | null; // ID de deck personalizado (futuro)
  maxPlayers: number;        // 2-12
}
```

---

## Estructura del Proyecto

```
chupifriends/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx                    # Router principal
│   │   └── providers.tsx              # Providers (QueryClient, etc.)
│   │
│   ├── components/
│   │   ├── ui/                        # Shadcn/ui components
│   │   ├── dice/
│   │   │   └── DiceRoller.tsx         # Componente del dado animado
│   │   ├── card/
│   │   │   └── GameCard.tsx           # Carta animada estilo UNO
│   │   ├── lobby/
│   │   │   ├── PlayerList.tsx
│   │   │   ├── JoinForm.tsx
│   │   │   └── SettingsPanel.tsx
│   │   ├── game/
│   │   │   ├── GameBoard.tsx
│   │   │   ├── TurnIndicator.tsx
│   │   │   └── PlayerAvatar.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       └── Footer.tsx
│   │
│   ├── pages/
│   │   ├── HomePage.tsx               # Landing + crear/unirse
│   │   ├── LobbyPage.tsx              # Sala de espera
│   │   ├── GamePage.tsx               # Pantalla de juego
│   │   ├── ResultsPage.tsx            # Pantalla final
│   │   ├── LoginPage.tsx              # Login anónimo/Google
│   │   └── admin/
│   │       └── AdminPage.tsx          # Panel de cartas
│   │
│   ├── engine/                        # 🔥 PURO TypeScript, SIN React
│   │   ├── GameEngine.ts             # Orquestador principal
│   │   ├── DiceEngine.ts             # Lógica del dado
│   │   ├── TurnEngine.ts             # Gestión de turnos
│   │   ├── CardEngine.ts             # Filtrado y selección de cartas
│   │   ├── PlayerEngine.ts           # Gestión de jugadores
│   │   ├── RoomEngine.ts             # Crear/unir/cerrar salas
│   │   └── SettingsEngine.ts         # Validación de configuración
│   │
│   ├── hooks/
│   │   ├── useAuth.ts                # Estado de autenticación
│   │   ├── useGame.ts                # Listener real-time del juego
│   │   ├── usePlayers.ts             # Listener real-time de jugadores
│   │   ├── useDice.ts                # Control del dado
│   │   ├── useCards.ts               # Cartas filtradas
│   │   └── useLobby.ts              # Estado del lobby
│   │
│   ├── services/
│   │   └── firebase/
│   │       ├── config.ts             # Firebase config + init
│   │       ├── auth.ts               # Auth helpers
│   │       ├── firestore.ts          # Firestore helpers
│   │       └── collections.ts        # Referencias a colecciones
│   │
│   ├── store/
│   │   ├── useGameStore.ts           # Estado global del juego
│   │   ├── useAuthStore.ts           # Estado global de auth
│   │   └── useUIStore.ts             # Estado de UI (modals, etc.)
│   │
│   ├── types/
│   │   ├── game.ts                   # Game, Player, Card, Settings
│   │   ├── engine.ts                 # Tipos del engine
│   │   └── firebase.ts               # Tipos de Firestore
│   │
│   ├── utils/
│   │   ├── generateCode.ts           # Genera código de 6 dígitos
│   │   ├── shuffleArray.ts           # Fisher-Yates shuffle
│   │   └── validators.ts             # Validaciones con Zod
│   │
│   ├── animations/
│   │   ├── dice.ts                   # Variantes de animación del dado
│   │   ├── card.ts                   # Variantes de animación de cartas
│   │   └── transitions.ts           # Transiciones de página
│   │
│   ├── styles/
│   │   └── globals.css               # Estilos globales + Tailwind
│   │
│   └── main.tsx                       # Entry point
│
├── functions/                         # Firebase Cloud Functions
│   ├── src/
│   │   ├── index.ts
│   │   ├── createGame.ts
│   │   ├── joinGame.ts
│   │   └── validateTurn.ts
│   ├── package.json
│   └── tsconfig.json
│
├── firestore.rules                    # Reglas de seguridad
├── firebase.json
├── .firebaserc
├── .env.local                         # Firebase config (no commitear)
├── tailwind.config.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## Proposed Changes por Sprint

### Sprint 1 — Proyecto + Firebase + Login

Inicialización completa del proyecto, configuración de Firebase, y sistema de autenticación.

#### [NEW] Proyecto base
- `npx -y create-vite@latest ./ --template react-ts` (no interactivo)
- Instalar dependencias: `react-router`, `zustand`, `@tanstack/react-query`, `tailwindcss`, `framer-motion`, `react-hook-form`, `zod`, `firebase`
- Configurar Shadcn/ui con `npx shadcn@latest init`
- Configurar TailwindCSS v4

#### [NEW] [config.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/services/firebase/config.ts)
- Inicialización de Firebase App, Auth, Firestore
- Variables de entorno desde `.env.local`

#### [NEW] [auth.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/services/firebase/auth.ts)
- `signInAnonymously()` — login anónimo automático
- `signInWithGoogle()` — login con popup de Google
- `signOut()`
- `onAuthStateChanged` listener

#### [NEW] [useAuth.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/hooks/useAuth.ts)
- Hook que envuelve Firebase Auth
- Expone `user`, `isLoading`, `isAnonymous`, `signIn`, `signOut`

#### [NEW] [useAuthStore.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/store/useAuthStore.ts)
- Zustand store para estado global de autenticación

#### [NEW] [LoginPage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/LoginPage.tsx)
- UI con dos botones: "Jugar como invitado" (anónimo) y "Iniciar con Google"
- Diseño premium con gradientes, glassmorphism

#### [NEW] [App.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/app/App.tsx)
- React Router con rutas: `/`, `/login`, `/lobby/:gameId`, `/game/:gameId`, `/results/:gameId`, `/admin`
- ProtectedRoute wrapper

#### [NEW] [types/game.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/types/game.ts)
- Interfaces TypeScript: `Game`, `Player`, `Card`, `GameSettings`, `GameStatus`, `PlayerStatus`, `DiceResult`

#### [NEW] Firebase Hosting + Deploy config
- `firebase.json`, `.firebaserc`
- Configurar SPA rewrite para React Router

---

### Sprint 2 — Sistema de Salas

#### [NEW] [RoomEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/RoomEngine.ts)
- `createRoom(hostId, settings)` → genera código 6 dígitos, crea doc en Firestore
- `joinRoom(code, password?, playerInfo)` → valida código, añade jugador
- `leaveRoom(gameId, playerId)`
- `closeRoom(gameId, hostId)` → solo el host puede cerrar
- Verificación de código único (query antes de crear)

#### [NEW] [PlayerEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/PlayerEngine.ts)
- `addPlayer(gameId, user)` → crea doc en subcolección `players`
- `removePlayer(gameId, playerId)`
- `updatePlayerStatus(gameId, playerId, status)`
- `getPlayers(gameId)` → lista de jugadores

#### [NEW] [generateCode.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/utils/generateCode.ts)
- Genera código numérico de 6 dígitos
- Verifica que no exista ya en Firestore

#### [NEW] [HomePage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/HomePage.tsx)
- Dos opciones: "Crear Partida" y "Unirse con Código"
- Input para código de 6 dígitos + password opcional
- Diseño llamativo con animaciones de entrada

#### [NEW] [LobbyPage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/LobbyPage.tsx)
- Muestra código de sala (grande, copiable)
- Lista de jugadores en tiempo real (Firestore listener)
- Panel de configuración (solo host)
- Botón "Empezar" (solo host, mínimo 2 jugadores)

#### [NEW] [PlayerList.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/lobby/PlayerList.tsx)
- Lista animada de jugadores con avatares
- Indicador de host (corona)
- Animación de entrada cuando alguien se une

#### [NEW] [SettingsPanel.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/lobby/SettingsPanel.tsx)
- Formulario con React Hook Form + Zod
- Toggles: streamMode, allowNudity, allowAlcohol, etc.
- Slider: spicyLevel (1-3)
- Select: language
- Solo editable por el host

#### [NEW] [useLobby.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/hooks/useLobby.ts)
- Hook que escucha cambios en la sala y jugadores en real-time
- Maneja la lógica de unirse/salir

#### [NEW] [firestore.rules](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/firestore.rules)
- Regla: solo el host puede modificar `settings` y `status`
- Regla: cualquier autenticado puede unirse (crear su player doc)
- Regla: solo puedes modificar tu propio player doc

---

### Sprint 3 — Motor de Turnos

#### [NEW] [TurnEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/TurnEngine.ts)
- `startGame(gameId)` → baraja jugadores, asigna `turnOrder`, pone `status=playing`
- `nextTurn(gameId)` → incrementa `currentTurn`, actualiza `currentPlayerId`
- `getCurrentPlayer(game, players)` → calcula quién juega
- `isGameOver(game)` → lógica de fin (manual por host)

#### [NEW] [GameEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/GameEngine.ts)
- Orquestador principal que coordina todos los engines
- `startGame()`, `nextTurn()`, `rollDice()`, `getCard()`, `endGame()`
- Todas las operaciones escriben en Firestore

#### [NEW] [SettingsEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/SettingsEngine.ts)
- `validateSettings(settings)` → valida con Zod
- `getDefaultSettings()` → configuración por defecto
- `updateSettings(gameId, settings)` → actualiza en Firestore

#### [NEW] [useGame.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/hooks/useGame.ts)
- Listener real-time al documento del juego
- Reactivo a cambios en `currentTurn`, `currentCard`, `diceResult`, `status`

#### [NEW] [useGameStore.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/store/useGameStore.ts)
- Zustand store: `game`, `players`, `isHost`, `isMyTurn`, `currentPhase`

#### [NEW] [GamePage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/GamePage.tsx) (estructura base)
- Layout del tablero de juego
- Indicador de turno actual
- Zona central para dado/carta
- Barra de jugadores
- Controles del host

#### [NEW] [shuffleArray.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/utils/shuffleArray.ts)
- Implementación Fisher-Yates para orden aleatorio de jugadores

---

### Sprint 4 — Dado

#### [NEW] [DiceEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/DiceEngine.ts)
- `rollDice()` → retorna `'truth'` o `'dare'` (50/50)
- `saveDiceResult(gameId, result)` → escribe en Firestore
- Puro TypeScript, sin dependencias de React

#### [NEW] [DiceRoller.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/dice/DiceRoller.tsx)
- Componente animado con Framer Motion
- 2 caras: Truth (azul) / Dare (rojo)
- Animación de giro ~2 segundos
- Resultado aparece con efecto de revelación
- Solo el jugador actual puede tirar

#### [NEW] [useDice.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/hooks/useDice.ts)
- Hook que conecta el DiceEngine con el componente
- Maneja estado de animación
- Escucha `diceResult` de Firestore para sincronizar

#### [NEW] [animations/dice.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/animations/dice.ts)
- Variantes de Framer Motion para el dado
- `spin`, `reveal`, `idle`

---

### Sprint 5 — Motor de Cartas

#### [NEW] [CardEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/CardEngine.ts)
- `getFilteredCards(allCards, settings, type)` → filtra por settings del juego
- `pickRandomCard(filteredCards, usedCardIds)` → elige una no usada
- `markCardAsUsed(gameId, cardId)` → registra en subcolección `usedCards`
- `resetUsedCards(gameId)` → cuando se acaben, resetear

#### [NEW] [GameCard.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/card/GameCard.tsx)
- Carta animada estilo UNO con Framer Motion
- Sale del centro, gira, se coloca delante
- Muestra texto de la carta con tipografía premium
- Indicador visual de tipo (Truth=azul, Dare=rojo)
- Nivel de picante (iconos de chile 🌶️)

#### [NEW] [useCards.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/hooks/useCards.ts)
- Carga cartas de Firestore (query con filtros)
- Cache con TanStack Query
- Escucha `currentCard` del juego para mostrar

#### [NEW] [animations/card.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/animations/card.ts)
- Variantes: `hidden`, `dealing`, `flipping`, `revealed`, `dismissed`

#### Script de seed para cartas iniciales
- Script Node.js para poblar Firestore con cartas iniciales
- Mínimo 50 truths + 50 dares en español
- Metadata completa (level, streamSafe, nudity, etc.)

---

### Sprint 6 — Filtros

Integración completa del sistema de filtros con la UI de settings.

#### [MODIFY] [SettingsPanel.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/lobby/SettingsPanel.tsx)
- Añadir preview: "Con estos filtros hay X cartas disponibles"
- Validación: avisar si quedan < 10 cartas con los filtros actuales

#### [MODIFY] [CardEngine.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/engine/CardEngine.ts)
- Implementar filtro completo:
  ```typescript
  filterCards(cards: Card[], settings: GameSettings): Card[] {
    return cards.filter(card => {
      if (settings.streamMode && !card.streamSafe) return false;
      if (!settings.allowNudity && card.nudity) return false;
      if (!settings.allowAlcohol && card.alcohol) return false;
      if (!settings.allowPhone && !card.phone) return false;
      if (!settings.allowScreenShare && card.screenShare) return false;
      if (card.level > settings.spicyLevel) return false;
      if (card.language !== settings.language) return false;
      return true;
    });
  }
  ```

#### [MODIFY] [GamePage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/GamePage.tsx)
- Integrar flujo completo: dado → filtrar cartas → mostrar carta → completar → siguiente turno

---

### Sprint 7 — Animaciones

#### [MODIFY] Todos los componentes interactivos
- **Transiciones de página** con Framer Motion `AnimatePresence`
- **Entrada de jugadores** al lobby: slide-in con spring physics
- **Dado**: animación de giro 3D con bounce
- **Carta**: flip animation estilo UNO (deal → flip → reveal)
- **Turno**: highlight animado del jugador actual
- **Botones**: hover effects, press states, ripple effects
- **Confetti/celebración** al finalizar partida

#### [NEW] [animations/transitions.ts](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/animations/transitions.ts)
- Variantes de transición entre páginas
- `fadeIn`, `slideUp`, `scaleIn`

#### [MODIFY] [GameBoard.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/components/game/GameBoard.tsx)
- Layout animado con `layout` prop de Framer Motion
- Reorganización suave cuando cambian jugadores

---

### Sprint 8 — Responsive

#### [MODIFY] Todos los componentes y páginas
- Mobile-first responsive design
- **Mobile (< 640px)**: Layout vertical, controles grandes para touch
- **Tablet (640-1024px)**: Layout híbrido
- **Desktop (> 1024px)**: Layout horizontal completo
- Touch targets mínimo 44x44px
- Viewport meta tag correcto
- PWA manifest para "Add to Home Screen"

#### [NEW] [public/manifest.json](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/public/manifest.json)
- PWA manifest básico
- Iconos, nombre, theme color

---

### Sprint 9 — Panel de Administración

#### [NEW] [AdminPage.tsx](file:///c:/Users/whutc/Desktop/GitHub/chupifriends/src/pages/admin/AdminPage.tsx)
- Tabla de cartas con filtros y búsqueda
- CRUD completo: Añadir, Editar, Eliminar, Activar/Desactivar
- Formulario con todos los campos de metadata
- Preview de la carta
- Solo accesible por admin (verificar UID contra lista whitelist)

#### [NEW] Firestore rules para admin
- Regla: solo UIDs en colección `admins` pueden escribir en `cards`

---

### Sprint 10 — Optimización

#### Rendimiento
- Lazy loading de páginas con `React.lazy` + `Suspense`
- Optimizar re-renders con `React.memo` y selectores de Zustand
- Prefetch de cartas cuando se crea la sala
- Firestore indexes para queries frecuentes

#### UX
- Loading skeletons para todas las pantallas
- Error boundaries con fallback UI
- Offline detection y reconexión
- Manejo de "jugador se desconecta" (heartbeat en Firestore)

#### Deploy
- Firebase Hosting con CI/CD (GitHub Actions)
- Variables de entorno por environment (dev/staging/prod)
- Firestore rules deploy automático

---

## Flujo del Juego (Completo)

```mermaid
sequenceDiagram
    participant Host
    participant Firebase
    participant Players

    Host->>Firebase: createRoom(settings)
    Firebase-->>Host: gameCode: "845217"
    Host->>Players: Comparte código
    Players->>Firebase: joinRoom("845217")
    Firebase-->>Host: Real-time: nuevo jugador
    Firebase-->>Players: Real-time: lista actualizada

    Host->>Firebase: startGame()
    Firebase-->>Players: status: "playing"

    loop Cada Turno
        Firebase-->>Players: currentPlayer actualizado
        Players->>Firebase: rollDice()
        Firebase-->>Players: diceResult: "truth"|"dare"
        Firebase-->>Players: currentCard: {text, type, level}
        Host->>Firebase: nextTurn()
    end

    Host->>Firebase: endGame()
    Firebase-->>Players: status: "finished"
```

---

## Reglas de Seguridad (Firebase Rules)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Games
    match /games/{gameId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null 
        && resource.data.hostId == request.auth.uid;
      allow delete: if request.auth != null 
        && resource.data.hostId == request.auth.uid;
      
      // Players subcollection
      match /players/{playerId} {
        allow read: if request.auth != null;
        allow create: if request.auth != null;
        allow update: if request.auth != null 
          && playerId == request.auth.uid;
        allow delete: if request.auth != null 
          && (playerId == request.auth.uid 
              || get(/databases/$(database)/documents/games/$(gameId)).data.hostId == request.auth.uid);
      }
    }
    
    // Cards - read any, write only admin
    match /cards/{cardId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null 
        && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Users
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null 
        && userId == request.auth.uid;
    }
    
    // Admins
    match /admins/{adminId} {
      allow read: if request.auth != null 
        && adminId == request.auth.uid;
    }
  }
}
```

---

## Verification Plan

### Automated Tests
```bash
# Unit tests del Engine (Vitest)
npx vitest run src/engine/

# Type checking
npx tsc --noEmit

# Lint
npx eslint src/

# Build de producción (verifica que compile)
npm run build
```

### Manual Verification
- **Sprint 1**: Login anónimo y Google funcionan, redirect correcto
- **Sprint 2**: Crear sala, compartir código, otro navegador se une, lista se actualiza en real-time
- **Sprint 3**: Empezar juego, turnos rotan correctamente, solo el host controla
- **Sprint 4**: Dado gira con animación, resultado se sincroniza entre clientes
- **Sprint 5**: Carta aparece según resultado del dado, no se repiten
- **Sprint 6**: Cambiar filtros reduce/amplía las cartas disponibles
- **Sprint 7**: Todas las animaciones fluidas a 60fps
- **Sprint 8**: Probar en móvil real (Chrome DevTools + dispositivo físico)
- **Sprint 9**: Panel admin CRUD funciona, cartas nuevas aparecen en juegos
- **Sprint 10**: Lighthouse score > 90, tiempo de carga < 3s

### Multi-Device Testing
- Abrir 3+ pestañas del navegador simulando distintos jugadores
- Verificar sincronización real-time en todas las pantallas
- Probar desconexión/reconexión de un jugador
