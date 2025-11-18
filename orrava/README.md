# Orrava - AI Agents Reimagined

> A modern AI agent platform landing page with multi-channel communication capabilities including voice AI, chat, and social integrations.

![Next.js](https://img.shields.io/badge/Next.js-16.0.3-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2.0-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.17-38bdf8?logo=tailwind-css)

## 🌟 Features

- **🎤 Voice AI Integration** - Real-time voice conversations powered by VAPI
- **💬 Chat Widget** - N8N-powered chatbot with metadata tracking
- **📱 Multi-Channel Support** - WhatsApp, Telegram, Email, API endpoints
- **🎨 Animated UI** - Custom SVG robot agent with voice interaction states
- **🔒 Security Hardened** - CSP headers, type-safe code, error boundaries
- **⚡ Performance Optimized** - Next.js 16 with Turbopack, standalone output
- **🐳 Docker Ready** - Multi-stage builds, health checks, production-ready

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [Development](#-development)
- [Architecture](#-architecture)
- [Documentation](#-documentation)
- [Deployment](#-deployment)
- [Tech Stack](#-tech-stack)

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x or higher
- npm or yarn
- Docker (for containerized deployment)

### Local Development

```bash
# Clone the repository
cd orrava

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Docker Deployment

```bash
# Build and run with docker-compose
docker-compose up -d orrava

# Or use Makefile
make restart-orrava
```

## 🔐 Environment Variables

### Required Variables

```bash
# VAPI Configuration (Voice AI)
NEXT_PUBLIC_VAPI_API_KEY=your_vapi_api_key
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id

# Chat Widget Configuration (N8N)
NEXT_PUBLIC_CHAT_WIDGET_URL=https://your-widget-url.com/widget.js
NEXT_PUBLIC_SESSION_KEY=your_session_key
NEXT_PUBLIC_CALLBACK_REGISTRY=yourCallbackRegistryName
```

### Optional Variables

```bash
# Application Metadata
NEXT_PUBLIC_APP_SOURCE=orrava-web
NEXT_PUBLIC_APP_VERSION=1.0.0

# Social/Communication Channels
NEXT_PUBLIC_TELEGRAM_BOT=orrava_bot
NEXT_PUBLIC_WHATSAPP_NUMBER=+1234567890
NEXT_PUBLIC_CONTACT_EMAIL=contact@example.com
NEXT_PUBLIC_API_DOCS_URL=https://docs.example.com/api
```

📖 **Detailed documentation**: [docs/environment-variables.md](docs/environment-variables.md)

## 💻 Development

```bash
# Development server with hot reload
npm run dev

# TypeScript type checking
npm run lint

# Production build
npm run build

# Run production build locally
npm run start
```

### Project Structure

```
orrava/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── error.tsx     # Error boundary
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and helpers
│   └── types/            # TypeScript type definitions
├── docs/                 # Documentation
├── public/               # Static assets
└── docker-compose.yml    # Docker configuration
```

📖 **Development guide**: [docs/development.md](docs/development.md)

## 🏗️ Architecture

### Tech Stack

**Frontend**
- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4

**Integrations**
- VAPI (Voice AI - @vapi-ai/web)
- Daily.co (WebRTC for voice)
- N8N Chat Widget
- Telegram Bot API

**Infrastructure**
- Docker (multi-stage builds)
- Traefik (reverse proxy)
- Let's Encrypt (SSL/TLS)

### Key Components

- **`OrravaAgent`** - Animated SVG robot with voice state management
- **`InterfaceButtons`** - Multi-channel communication buttons
- **`useVapi`** - Global VAPI state management hook
- **`useChatWidget`** - N8N chat widget loader
- **`env.ts`** - Type-safe environment validation

📖 **Architecture details**: [docs/architecture.md](docs/architecture.md)

## 📚 Documentation

Comprehensive guides are available in the `docs/` directory:

- **[Environment Variables](docs/environment-variables.md)** - Complete configuration reference
- **[Architecture](docs/architecture.md)** - System design and component overview
- **[Development Guide](docs/development.md)** - Setup, workflow, and best practices
- **[Deployment Guide](docs/deployment.md)** - Docker, production, and scaling
- **[Integrations](docs/integrations.md)** - VAPI, N8N, Daily.co setup
- **[Security](docs/security.md)** - CSP, headers, best practices
- **[Troubleshooting](docs/troubleshooting.md)** - Common issues and solutions
- **[API Reference](docs/api-reference.md)** - Hooks, utilities, and types

## 🚢 Deployment

### Docker Compose (Recommended)

```bash
# Production deployment
docker-compose up -d orrava

# View logs
docker logs -f production-stack_orrava

# Check health
docker inspect production-stack_orrava --format='{{.State.Health.Status}}'
```

### Environment Setup

1. Copy environment variables to `.env` file
2. Build the Docker image: `docker-compose build orrava`
3. Start the service: `docker-compose up -d orrava`
4. Verify health: Service should be accessible via Traefik

📖 **Deployment guide**: [docs/deployment.md](docs/deployment.md)

## 🔒 Security

- **Content Security Policy** - Strict CSP headers for XSS protection
- **Permissions Policy** - Camera/microphone restricted to same-origin
- **Type Safety** - Full TypeScript coverage
- **Error Boundaries** - Graceful error handling (App Router)
- **Environment Validation** - Runtime checks for required configuration
- **No Debug Logging** - Production logs are minimal

📖 **Security documentation**: [docs/security.md](docs/security.md)

## 🧪 Testing

```bash
# Lint check
npm run lint

# Type check
npx tsc --noEmit

# Build test
npm run build
```

## 🐛 Troubleshooting

Common issues and solutions:

- **Build fails**: Check environment variables are set
- **VAPI errors**: Verify API key and assistant ID
- **Chat widget not loading**: Check widget URL and callback registry name
- **Voice call fails**: Ensure microphone permissions granted

📖 **Full troubleshooting guide**: [docs/troubleshooting.md](docs/troubleshooting.md)

## 📦 Dependencies

### Production
- `@vapi-ai/web` - Voice AI SDK
- `next` - React framework
- `react` & `react-dom` - UI library

### Development
- `typescript` - Type safety
- `tailwindcss` - Utility-first CSS
- `eslint` - Code linting

## 📄 License

Proprietary - All rights reserved

## 🤝 Contributing

Internal project. For questions or issues, contact the development team.

## 📞 Support

- **Documentation**: [docs/](docs/)
- **Issues**: Internal issue tracker
- **Contact**: development@example.com

---

**Built with ❤️ using Next.js, VAPI, and modern web technologies**
