# ChupiFriends

Plataforma de juego multijugador en tiempo real — Verdad o Reto.

## Setup

```bash
npm install
cp .env.example .env.local
# Rellena .env.local con tus credenciales de Firebase
npm run dev
```

## Tech Stack

- **React 19** + TypeScript + Vite
- **Firebase** (Auth, Firestore, Hosting)
- **Zustand** (State Management)
- **TanStack Query** (Server State)
- **TailwindCSS v4** (Styling)
- **Framer Motion** (Animations)
- **React Hook Form** + Zod (Forms)

## Estructura

```
src/
├── app/          # App component, providers, router
├── components/   # UI components
├── pages/        # Route pages
├── engine/       # Game engine (pure TypeScript)
├── hooks/        # React hooks
├── services/     # Firebase services
├── store/        # Zustand stores
├── types/        # TypeScript types
├── utils/        # Utility functions
└── animations/   # Framer Motion variants
```
