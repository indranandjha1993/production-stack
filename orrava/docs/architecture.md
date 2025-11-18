# Architecture

System architecture and component overview for the Orrava platform.

## Overview

Orrava is a Next.js 16 application built with the App Router, featuring real-time voice AI, chat capabilities, and multi-channel communication interfaces.

## Technology Stack

### Frontend Framework
- **Next.js 16.0.3** - React framework with App Router
- **React 19.2.0** - UI library with latest features
- **TypeScript 5.9.3** - Type-safe JavaScript
- **Tailwind CSS 4.1.17** - Utility-first styling

### External Services
- **VAPI (@vapi-ai/web 2.5.0)** - Voice AI SDK
- **Daily.co** - WebRTC infrastructure (via VAPI)
- **N8N** - Chat widget and workflow automation
- **Telegram Bot API** - Messaging integration

### Infrastructure
- **Docker** - Containerization
- **Traefik** - Reverse proxy and SSL termination
- **Let's Encrypt** - Automatic SSL certificates

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Orrava Next.js Application                           │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  │  │
│  │  │ OrravaAgent │  │ Chat Widget  │  │ Interface   │  │  │
│  │  │ Component   │  │              │  │ Buttons     │  │  │
│  │  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘  │  │
│  │         │                 │                 │         │  │
│  │    ┌────▼─────┐      ┌───▼────┐      ┌────▼─────┐   │  │
│  │    │ useVapi  │      │ useChat│      │ env.ts   │   │  │
│  │    │ hook     │      │ Widget │      │          │   │  │
│  │    └────┬─────┘      └───┬────┘      └──────────┘   │  │
│  └─────────┼─────────────────┼───────────────────────────┘  │
│            │                 │                               │
└────────────┼─────────────────┼───────────────────────────────┘
             │                 │
         ┌───▼───┐         ┌───▼────┐
         │ VAPI  │         │  N8N   │
         │  API  │         │ Widget │
         └───┬───┘         └────────┘
             │
      ┌──────▼──────┐
      │  Daily.co   │
      │  (WebRTC)   │
      └─────────────┘
```

## Project Structure

```
orrava/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout (metadata, HTML wrapper)
│   │   ├── page.tsx            # Home page (landing page)
│   │   ├── error.tsx           # Route-level error boundary
│   │   ├── global-error.tsx    # Root error boundary
│   │   └── globals.css         # Global styles (Tailwind)
│   │
│   ├── components/             # React components
│   │   ├── OrravaAgent.tsx     # Animated robot agent (331 lines)
│   │   ├── InterfaceButtons.tsx # Communication channel buttons
│   │   └── FeatureGrid.tsx     # Feature showcase grid
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useVapi.ts          # VAPI state management (274 lines)
│   │   └── useChatWidget.ts    # N8N widget loader (81 lines)
│   │
│   ├── lib/                    # Utilities and helpers
│   │   └── env.ts              # Environment validation (129 lines)
│   │
│   └── types/                  # TypeScript definitions
│       ├── vapi.ts             # VAPI SDK types
│       └── window.ts           # Global window extensions
│
├── public/                     # Static assets (empty - no assets yet)
├── docs/                       # Documentation
├── Dockerfile                  # Multi-stage Docker build
├── docker-compose.yml          # Docker Compose config
├── next.config.js              # Next.js configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## Core Components

### 1. OrravaAgent (`src/components/OrravaAgent.tsx`)

**Purpose**: Main visual component - animated SVG robot with voice interaction states.

**Responsibilities**:
- Display animated robot character
- Reflect voice AI state (idle, connecting, listening, speaking, error)
- Handle voice call initiation on click
- Provide scroll-to-agent functionality

**State Management**:
- Uses `useVapi()` hook for global VAPI state
- React refs for scroll behavior

**Key Features**:
- 5 visual states with unique animations
- Error display with retry capability
- Click-to-talk interaction
- Smooth state transitions

### 2. InterfaceButtons (`src/components/InterfaceButtons.tsx`)

**Purpose**: Multi-channel communication interface selector.

**Channels**:
- Web Chat (opens chat widget)
- WhatsApp (opens wa.me link - optional)
- Telegram (opens t.me link)
- Voice Call (VAPI integration)
- Email (mailto link - optional)
- API (documentation link - optional)

**Features**:
- Dynamic button states (normal, connecting, disconnect)
- Disabled state for unconfigured channels
- VAPI call control integration

### 3. FeatureGrid (`src/components/FeatureGrid.tsx`)

**Purpose**: Simple presentational component showing platform features.

**Features Displayed**:
- Voice AI
- Vision AI
- Real-time
- Global

## Custom Hooks

### useVapi (`src/hooks/useVapi.ts`)

**Architecture**: Singleton pattern with global state management.

**Global State**:
```typescript
{
  isConnected: boolean,      // Call active
  isConnecting: boolean,     // Call initiating
  isSpeaking: boolean,       // AI speaking
  transcript: Array,         // Conversation history
  error: string | null,      // Error message
  listeners: Set             // State subscribers
}
```

**Key Features**:
- Singleton VAPI instance (prevents multiple initializations)
- Race condition protection
- Event-driven state updates
- Microphone permission checking
- Enhanced error handling
- Debug logging (dev only)

**Events Handled**:
- `call-start` - Call connected
- `call-end` - Call disconnected
- `speech-start` - AI starts speaking
- `speech-end` - AI stops speaking
- `message` - Transcript messages
- `error` - Error events

**Methods**:
- `startCall()` - Initiate voice call
- `endCall()` - Terminate call
- State accessors (isConnected, isSpeaking, etc.)

### useChatWidget (`src/hooks/useChatWidget.ts`)

**Purpose**: Dynamic N8N chat widget loader.

**Responsibilities**:
- Load external chat widget script
- Set up callback registry for metadata
- Handle loading errors
- Provide chat open functionality

**Metadata Tracking**:
- Timestamp
- Source (app identifier)
- Version
- Page URL
- Location (optional, opt-in)

**Privacy**: Geolocation is NOT auto-requested (removed for privacy).

## Utilities

### Environment Validation (`src/lib/env.ts`)

**Purpose**: Type-safe environment variable access with validation.

**Architecture**:
```typescript
EnvValidator (singleton)
  ├── validate() -> EnvConfig
  ├── get() -> EnvConfig
  └── SSR-safe (returns placeholder during build)
```

**Features**:
- Runtime validation
- TypeScript type safety
- Clear error messages
- SSR/build compatibility
- Centralized configuration

## Type System

### VAPI Types (`src/types/vapi.ts`)

```typescript
VapiEventName - Event literals
VapiMessage - Message structure
VapiError - Error structure
VapiInstance - SDK interface
TranscriptEntry - Conversation entry
VapiState - Global state
UseVapiReturn - Hook return type
```

### Window Extensions (`src/types/window.ts`)

```typescript
ChatbotWidget - N8N widget interface
ChatCallbackData - Callback data structure
ChatCallbacks - Callback functions
Window (extended) - Global properties
```

## Data Flow

### Voice Call Flow

```
1. User clicks OrravaAgent or Voice button
   ↓
2. InterfaceButtons/OrravaAgent calls startCall()
   ↓
3. useVapi checks permissions & state
   ↓
4. VAPI SDK initialized (if needed)
   ↓
5. Call initiated with assistantId
   ↓
6. Daily.co WebRTC connection established
   ↓
7. Events fire: call-start, speech-start, message
   ↓
8. Global state updated
   ↓
9. Components re-render (listeners notified)
   ↓
10. UI reflects current state (listening/speaking)
```

### Chat Widget Flow

```
1. Page loads
   ↓
2. useChatWidget runs in useEffect
   ↓
3. Callback registry set up on window object
   ↓
4. External script injected into <head>
   ↓
5. Widget loads and reads callback registry
   ↓
6. User opens chat → beforeSubmit callback fires
   ↓
7. Metadata added to chat messages
   ↓
8. Messages sent to N8N backend
```

## State Management Strategy

### Global State (useVapi)
- **Why**: Voice state needs to be shared across multiple components
- **How**: Module-level singleton with listener pattern
- **Benefits**: Simple, no external dependencies, React-friendly

### Local State (React hooks)
- **Where**: Component-specific UI state
- **Examples**: Chat widget loading, button hover states

### No State Library
- **Rationale**: Application is small enough to not need Redux/Zustand
- **Future**: If state grows complex, consider Zustand

## Security Architecture

### Content Security Policy

Defined in `next.config.js`:
- `default-src 'self'` - Only same-origin by default
- `script-src` - Self + chat widget CDN
- `connect-src` - VAPI, Daily.co, Telegram
- `media-src` - Daily.co for audio/video
- `frame-src 'none'` - No iframes allowed

### Permissions Policy

- Camera, microphone: `(self)` only
- Prevents third-party permission requests

### Type Safety

- Full TypeScript coverage
- No `any` types (except necessary external SDK compatibility)
- Runtime environment validation

### Error Handling

- App Router error boundaries (`error.tsx`, `global-error.tsx`)
- Graceful degradation
- User-friendly error messages

## Build & Deployment

### Build Process

1. **Dependencies** - Install Node modules
2. **Type Check** - TypeScript compilation
3. **Build** - Next.js build with Turbopack
4. **Optimization** - Static page generation
5. **Standalone** - Self-contained output

### Docker Multi-Stage Build

```
Stage 1 (deps): Install dependencies
Stage 2 (builder): Build application
Stage 3 (runner): Minimal runtime image
```

**Benefits**:
- Small image size
- Security (non-root user)
- Fast builds (layer caching)

## Performance Considerations

### Optimization Techniques

1. **Static Generation** - Pages pre-rendered at build time
2. **Code Splitting** - Automatic route-based splitting
3. **Dynamic Imports** - VAPI SDK lazy-loaded
4. **Standalone Output** - Minimal runtime dependencies
5. **Tailwind Purging** - Unused CSS removed

### Bundle Size

- Main bundle: ~80KB (gzipped)
- VAPI SDK: Loaded on-demand
- Chat widget: External, async loaded

## Scalability

### Current Architecture
- **Stateless** - No server-side state
- **CDN-Ready** - Static assets can be CDN-hosted
- **Horizontal Scaling** - Multiple containers possible

### Future Considerations
- Add caching layer (Redis)
- Implement rate limiting
- Add monitoring/observability
- Consider API gateway

## Related Documentation

- [Development Guide](development.md) - Development workflow
- [Deployment Guide](deployment.md) - Production deployment
- [Integrations](integrations.md) - External service setup
- [API Reference](api-reference.md) - Code documentation
