# Development Guide

Complete guide for developing on the Orrava platform.

## Prerequisites

### Required Software
- **Node.js**: 20.x or higher ([Download](https://nodejs.org/))
- **npm**: 10.x or higher (comes with Node.js)
- **Git**: Latest version
- **Code Editor**: VS Code recommended

### Recommended VS Code Extensions
- **ESLint** - Code linting
- **TypeScript** - Language support
- **Tailwind CSS IntelliSense** - CSS utility autocomplete
- **Prettier** - Code formatting
- **Error Lens** - Inline error display

## Initial Setup

### 1. Clone the Repository

```bash
cd /path/to/production-stack
cd orrava
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4
- VAPI SDK
- Dev dependencies

### 3. Environment Configuration

Create `.env.local` file:

```bash
# Copy from example (if exists)
cp .env.example .env.local

# Or create manually
touch .env.local
```

Add required variables (see [environment-variables.md](environment-variables.md)):

```bash
# Minimal setup for development
NEXT_PUBLIC_VAPI_API_KEY=sk_test_...
NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_test_...
NEXT_PUBLIC_CHAT_WIDGET_URL=https://dev.example.com/widget.js
NEXT_PUBLIC_SESSION_KEY=dev_session
NEXT_PUBLIC_CALLBACK_REGISTRY=devCallbacks
```

### 4. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Development Workflow

### Daily Development

```bash
# Start dev server (port 3000)
npm run dev

# In separate terminal - type checking
npx tsc --watch --noEmit

# Lint code
npm run lint

# Build for production (testing)
npm run build

# Run production build locally
npm run start
```

### Hot Module Replacement (HMR)

Next.js automatically reloads changes:
- **Component changes** - Instant refresh
- **CSS changes** - Instant update
- **Config changes** - Requires server restart

### File Structure Best Practices

```
src/
├── app/              # Pages and layouts only
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks
├── lib/              # Utilities, helpers
└── types/            # TypeScript type definitions
```

**Guidelines**:
- One component per file
- Co-locate related files
- Use TypeScript for all files
- Keep components small (<300 lines)

## Code Style

### TypeScript

```typescript
// ✅ Good - explicit types
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function Button({ label, onClick, disabled }: ButtonProps) {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
}

// ❌ Bad - implicit any
export function Button({ label, onClick, disabled }) {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
}
```

### React Components

```typescript
// ✅ Good - functional component with TypeScript
interface Props {
  title: string;
  children: React.ReactNode;
}

export default function Card({ title, children }: Props) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

// ❌ Bad - class component (avoid in new code)
export default class Card extends React.Component {
  render() {
    return <div>...</div>;
  }
}
```

### Hooks

```typescript
// ✅ Good - custom hook with types
export function useCounter(initial: number = 0) {
  const [count, setCount] = useState(initial);

  const increment = useCallback(() => {
    setCount(c => c + 1);
  }, []);

  return { count, increment };
}

// ❌ Bad - no types, no memoization
export function useCounter(initial) {
  const [count, setCount] = useState(initial);
  const increment = () => setCount(count + 1);
  return { count, increment };
}
```

### Tailwind CSS

```tsx
// ✅ Good - semantic classes, readable
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">
  <h2 className="text-xl font-bold text-gray-900">Title</h2>
  <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
    Click
  </button>
</div>

// ❌ Bad - inline styles, no Tailwind
<div style={{ display: 'flex', padding: '16px', background: 'white' }}>
  <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Title</h2>
</div>
```

## Common Tasks

### Adding a New Component

1. **Create component file**:
```bash
touch src/components/MyComponent.tsx
```

2. **Write component**:
```typescript
interface MyComponentProps {
  title: string;
}

export default function MyComponent({ title }: MyComponentProps) {
  return <div className="p-4">{title}</div>;
}
```

3. **Import and use**:
```typescript
import MyComponent from '@/components/MyComponent';

export default function Page() {
  return <MyComponent title="Hello" />;
}
```

### Adding a New Hook

1. **Create hook file**:
```bash
touch src/hooks/useMyHook.ts
```

2. **Write hook**:
```typescript
import { useState, useEffect } from 'react';

export function useMyHook(param: string) {
  const [data, setData] = useState<string | null>(null);

  useEffect(() => {
    // Hook logic
    setData(param);
  }, [param]);

  return data;
}
```

3. **Use in component**:
```typescript
import { useMyHook } from '@/hooks/useMyHook';

export default function Component() {
  const data = useMyHook('test');
  return <div>{data}</div>;
}
```

### Adding Environment Variables

1. **Add to interface** in `src/lib/env.ts`:
```typescript
interface EnvConfig {
  // ... existing
  MY_NEW_VAR: string;
}
```

2. **Add validation**:
```typescript
const MY_NEW_VAR = process.env.NEXT_PUBLIC_MY_NEW_VAR;
if (!MY_NEW_VAR) {
  errors.push('NEXT_PUBLIC_MY_NEW_VAR is required');
}
```

3. **Add to config object**:
```typescript
this.config = {
  // ... existing
  MY_NEW_VAR,
};
```

4. **Add to `.env.local`**:
```bash
NEXT_PUBLIC_MY_NEW_VAR=value
```

5. **Use in components**:
```typescript
import { getEnv } from '@/lib/env';

const env = getEnv();
console.log(env.MY_NEW_VAR);
```

### Updating Dependencies

```bash
# Check for updates
npm outdated

# Update specific package
npm update package-name

# Update all (careful!)
npm update

# Always test after updates
npm run build
```

## Debugging

### Browser DevTools

**React DevTools**:
- Install [React DevTools extension](https://react.dev/learn/react-developer-tools)
- Inspect component tree
- View props and state
- Track re-renders

**Console Logging**:
```typescript
// Development only
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}
```

### TypeScript Errors

```bash
# Type check without building
npx tsc --noEmit

# Watch mode
npx tsc --watch --noEmit
```

### Common Issues

**Port 3000 already in use**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill
```

**Module not found**:
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
```

**Types not updating**:
```bash
# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

## Testing

### Manual Testing

1. **Test all interface buttons**
   - Chat widget opens
   - Telegram link works
   - Voice call initiates
   - WhatsApp/Email/API disabled if not configured

2. **Test voice functionality**
   - Click agent or voice button
   - Grant microphone permission
   - Speak and verify response
   - End call properly

3. **Test error states**
   - Deny microphone permission
   - Network offline
   - Invalid assistant ID

### Build Testing

```bash
# Production build
npm run build

# Check for:
# - Type errors
# - Build failures
# - Missing env vars

# Run production build
npm run start
```

## Git Workflow

### Branching Strategy

```bash
# Feature branch
git checkout -b feature/my-feature

# Work on feature
git add .
git commit -m "Add my feature"

# Push to remote
git push origin feature/my-feature
```

### Commit Messages

```bash
# Format: <type>: <description>

# Examples:
git commit -m "feat: add WhatsApp integration"
git commit -m "fix: resolve VAPI connection issue"
git commit -m "docs: update environment variables guide"
git commit -m "refactor: simplify useVapi hook"
git commit -m "style: format code with prettier"
```

**Types**:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `refactor` - Code refactoring
- `style` - Code formatting
- `test` - Tests
- `chore` - Build/config changes

## Performance Tips

### Development Server

```bash
# Use Turbopack for faster builds (default in dev)
npm run dev

# Monitor memory usage
node --inspect npm run dev
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build

# Check output
ls -lh .next/static/chunks
```

### Code Splitting

```typescript
// Dynamic import for large dependencies
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('@/components/Heavy'), {
  loading: () => <p>Loading...</p>,
});
```

## IDE Configuration

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

### VS Code Launch Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    }
  ]
}
```

## Related Documentation

- [Environment Variables](environment-variables.md) - Configuration
- [Architecture](architecture.md) - System design
- [API Reference](api-reference.md) - Code reference
- [Troubleshooting](troubleshooting.md) - Common issues
