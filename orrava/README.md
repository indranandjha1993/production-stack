# Orrava - AI Agents Reimagined

A modern React application for building conversational AI agents.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🐳 Docker

```bash
# Build and run
docker build -t orrava-app .
docker run -p 80:80 orrava-app
```

## 📁 Structure

```
src/
├── components/     # React components
├── pages/         # Page components
├── lib/           # Constants and config
└── utils/         # Helper functions
```

## 🔧 Configuration

The chat widget connects to n8n webhook:
`https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f`

Built with React 18, Vite, and Tailwind CSS.
