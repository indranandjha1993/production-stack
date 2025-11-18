# Integrations

Guide to integrating external services with Orrava platform.

## Overview

Orrava integrates with multiple third-party services for voice AI, chat, and communication capabilities.

## VAPI Integration

### What is VAPI?

[VAPI](https://vapi.ai) is a voice AI platform that enables real-time voice conversations with AI assistants.

### Setup

1. **Create VAPI Account**
   - Visit [dashboard.vapi.ai](https://dashboard.vapi.ai)
   - Sign up for an account

2. **Create Assistant**
   - Navigate to "Assistants"
   - Click "Create New Assistant"
   - Configure voice, model, and prompts
   - Copy the Assistant ID

3. **Get API Key**
   - Go to Settings → API Keys
   - Create new API key
   - Copy the key (starts with `sk_`)

4. **Configure Orrava**
   ```bash
   NEXT_PUBLIC_VAPI_API_KEY=sk_live_...
   NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_...
   ```

### Features Used

- **Voice Calling** - WebRTC-based voice calls
- **Real-time Transcription** - Speech-to-text
- **AI Responses** - Natural language processing
- **Event System** - Call state management

### Architecture

```
Orrava (useVapi hook)
    ↓ VAPI SDK (@vapi-ai/web)
    ↓ VAPI API (api.vapi.ai)
    ↓ Daily.co (WebRTC infrastructure)
    ↓ User's Microphone
```

### Events Handled

```typescript
vapiInstance.on('call-start', handler);      // Call connected
vapiInstance.on('call-end', handler);        // Call disconnected
vapiInstance.on('speech-start', handler);    // AI starts speaking
vapiInstance.on('speech-end', handler);      // AI stops speaking
vapiInstance.on('message', handler);         // Transcript messages
vapiInstance.on('error', handler);           // Error events
```

### Error Handling

Common VAPI errors:

| Error | Cause | Solution |
|-------|-------|----------|
| "Permission denied" | Microphone access blocked | Prompt user to grant permission |
| "Meeting ended due to ejection" | Daily.co session issue | Retry connection |
| "Network connection issue" | Internet connectivity | Check network |
| "Assistant not found" | Invalid assistant ID | Verify configuration |

### Best Practices

- ✅ Use separate assistants for dev/prod
- ✅ Configure domain restrictions on API keys
- ✅ Monitor usage in VAPI dashboard
- ✅ Handle microphone permissions gracefully
- ❌ Don't hardcode API keys in code

### Daily.co Configuration

VAPI uses Daily.co for WebRTC. No separate Daily.co account needed.

**CSP Requirements**:
```javascript
"connect-src 'self' https://api.vapi.ai https://api.daily.co wss://*.daily.co https://*.daily.co"
"media-src 'self' https://*.daily.co blob:"
```

## N8N Chat Widget

### What is N8N?

[N8N](https://n8n.io) is a workflow automation tool that can power chatbots and integrations.

### Setup

1. **Deploy N8N Instance**
   - Self-hosted or cloud
   - Create workflow for chatbot

2. **Install Chat Widget**
   - Add N8N chat node to workflow
   - Generate widget embed code
   - Host widget JavaScript file

3. **Configure Orrava**
   ```bash
   NEXT_PUBLIC_CHAT_WIDGET_URL=https://your-n8n.com/widget.js
   NEXT_PUBLIC_SESSION_KEY=unique_session_key
   NEXT_PUBLIC_CALLBACK_REGISTRY=chatCallbacks
   ```

### Widget Loading

The `useChatWidget` hook:
1. Sets up callback registry on window object
2. Injects widget script into page
3. Enriches messages with metadata

### Metadata Sent

```javascript
{
  n8nchatui: {
    sessionKey: 'your_session_key'
  },
  timestamp: 1234567890,
  source: 'orrava-web',
  version: '1.0.0',
  pageUrl: 'https://example.com',
  pageContext: {
    url: 'https://example.com',
    timestamp: 1234567890
  }
}
```

### Callback Functions

```typescript
window[CALLBACK_REGISTRY] = {
  beforeSubmit: (data) => {
    // Modify data before sending to N8N
    data.metadata = { ...metadata };
    return data;
  }
};
```

### Customization

**Widget Appearance**:
- Modify in N8N workflow settings
- CSS can be overridden

**Behavior**:
- Configure in N8N chat node
- Set welcome message, placeholders

### Privacy

- **Geolocation**: NOT auto-requested (removed for privacy)
- **User Data**: Only metadata from env vars
- **Storage**: Managed by N8N widget

## Telegram Bot

### Setup

1. **Create Bot**
   - Message [@BotFather](https://t.me/botfather) on Telegram
   - Use `/newbot` command
   - Get bot username and token

2. **Configure Orrava**
   ```bash
   NEXT_PUBLIC_TELEGRAM_BOT=your_bot_name
   ```

3. **Link in UI**
   - Button links to `https://t.me/your_bot_name`
   - Users can start conversation

### Integration

Currently a simple link integration. For deeper integration:

1. **Webhook Setup**
   - Configure Telegram webhook to N8N
   - Process messages in workflow
   - Connect to same AI backend

2. **Unified Experience**
   - Same assistant across channels
   - Shared conversation history
   - Consistent responses

## WhatsApp Business

### Setup

1. **Get WhatsApp Business Number**
   - Register with Meta Business Suite
   - Verify phone number

2. **Configure Orrava**
   ```bash
   NEXT_PUBLIC_WHATSAPP_NUMBER=+15551234567
   ```

3. **Link Format**
   - Automatically generates: `https://wa.me/15551234567?text=Hello%20Orrava!`
   - Opens WhatsApp with pre-filled message

### Deep Integration (Optional)

For chatbot on WhatsApp:
- Use Meta WhatsApp Business API
- Connect to N8N webhook
- Same backend as web chat

## Email Integration

### Setup

Simple mailto link:

```bash
NEXT_PUBLIC_CONTACT_EMAIL=contact@example.com
```

Generates: `mailto:contact@example.com?subject=Contact from Orrava Website`

### Advanced (Optional)

For automated responses:
- Connect email to N8N
- Parse incoming emails
- Auto-respond with AI

## API Documentation

### Setup

Link to API documentation:

```bash
NEXT_PUBLIC_API_DOCS_URL=https://docs.example.com/api
```

### Suggested Stack

- **Swagger/OpenAPI** - API specification
- **Redoc** - Beautiful documentation
- **Postman** - Interactive testing

## Analytics & Monitoring

### Recommended Integrations

**Error Tracking**:
- [Sentry](https://sentry.io) - Error monitoring
- [Bugsnag](https://bugsnag.com) - Bug tracking

**Analytics**:
- [PostHog](https://posthog.com) - Product analytics
- [Google Analytics](https://analytics.google.com) - Web analytics
- [Mixpanel](https://mixpanel.com) - Event tracking

**Monitoring**:
- [Prometheus](https://prometheus.io) - Metrics
- [Grafana](https://grafana.com) - Visualization
- [Uptime Robot](https://uptimerobot.com) - Uptime monitoring

### Integration Example (Sentry)

```bash
npm install @sentry/nextjs
```

```javascript
// src/app/layout.tsx
import * as Sentry from '@sentry/nextjs';

if (process.env.NODE_ENV === 'production') {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: 'production',
  });
}
```

## CDN Integration

### Cloudflare

1. **Add Site**
   - Add domain to Cloudflare
   - Update nameservers

2. **Configure Settings**
   - Enable "Always Use HTTPS"
   - Set SSL mode to "Full"
   - Enable Brotli compression

3. **Page Rules**
   - Cache static assets
   - Bypass cache for API calls

### Vercel Edge

For even faster performance:
- Deploy static assets to Vercel
- Use Edge Functions for API routes
- Keep Docker for main application

## Authentication (Future)

Not currently implemented. Recommended:

**Options**:
- [Auth0](https://auth0.com)
- [Supabase Auth](https://supabase.com/auth)
- [Clerk](https://clerk.com)
- [NextAuth.js](https://next-auth.js.org)

**Integration Points**:
- Protect chat widget
- User-specific VAPI assistants
- Personalized experiences

## Database (Future)

Not currently needed (stateless). If needed:

**Options**:
- PostgreSQL (Supabase, Neon)
- MongoDB (Atlas)
- Redis (Upstash)

**Use Cases**:
- User preferences
- Chat history
- Analytics data

## Webhook Integrations

### N8N Webhooks

For event-driven workflows:

```javascript
// Send event to N8N
fetch('https://your-n8n.com/webhook/orrava-event', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    event: 'call_completed',
    userId: 'user_123',
    duration: 120
  })
});
```

### VAPI Webhooks

Configure in VAPI dashboard:
- Call started/ended events
- Transcript events
- Error events

Send to N8N for processing.

## Testing Integrations

### Development Environment

```bash
# Use test credentials
NEXT_PUBLIC_VAPI_API_KEY=sk_test_...
NEXT_PUBLIC_CHAT_WIDGET_URL=http://localhost:5678/widget.js
```

### Testing Checklist

- [ ] VAPI voice call works
- [ ] Chat widget loads
- [ ] Telegram link opens
- [ ] WhatsApp link works (if configured)
- [ ] Email link works (if configured)
- [ ] Microphone permissions requested
- [ ] Error states display correctly

## Troubleshooting

### VAPI Not Connecting

1. Check API key validity
2. Verify assistant exists
3. Check browser console for errors
4. Ensure CSP allows VAPI domains

### Chat Widget Not Loading

1. Verify widget URL is accessible
2. Check CORS headers
3. Verify callback registry name
4. Check browser console

### Telegram/WhatsApp Links Broken

1. Verify bot username format (no @)
2. Check phone number format (E.164)
3. Test links manually

## Related Documentation

- [Environment Variables](environment-variables.md)
- [Architecture](architecture.md)
- [Security](security.md)
- [Troubleshooting](troubleshooting.md)
