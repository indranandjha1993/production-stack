# Environment Variables

Complete reference for all environment variables used in the Orrava platform.

## Overview

Orrava uses environment variables for configuration. All client-side variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

## Required Variables

### VAPI Configuration

#### `NEXT_PUBLIC_VAPI_API_KEY`
- **Type**: `string`
- **Required**: Yes
- **Description**: Your VAPI API key for authentication
- **Where to get**: [VAPI Dashboard](https://dashboard.vapi.ai) → Settings → API Keys
- **Example**: `sk_live_abc123xyz...`

#### `NEXT_PUBLIC_VAPI_ASSISTANT_ID`
- **Type**: `string`
- **Required**: Yes
- **Description**: The ID of your VAPI voice assistant
- **Where to get**: VAPI Dashboard → Assistants → Copy ID
- **Example**: `asst_abc123...`

### Chat Widget Configuration

#### `NEXT_PUBLIC_CHAT_WIDGET_URL`
- **Type**: `string` (URL)
- **Required**: Yes
- **Description**: URL to your N8N chat widget JavaScript file
- **Format**: Must be a full URL with protocol
- **Example**: `https://your-domain.com/widget/chat.js`

#### `NEXT_PUBLIC_SESSION_KEY`
- **Type**: `string`
- **Required**: Yes
- **Description**: Session identifier for chat widget
- **Purpose**: Used in metadata for chat session tracking
- **Example**: `prod_session_001`

#### `NEXT_PUBLIC_CALLBACK_REGISTRY`
- **Type**: `string`
- **Required**: Yes
- **Description**: Global window object property name for widget callbacks
- **Purpose**: Defines the callback function name the widget will look for
- **Example**: `orravaWidgetCallbacks`
- **Note**: Must be a valid JavaScript identifier

## Optional Variables

### Application Metadata

#### `NEXT_PUBLIC_APP_SOURCE`
- **Type**: `string`
- **Required**: No
- **Default**: `orrava-web`
- **Description**: Source identifier for analytics and tracking
- **Example**: `orrava-web`, `orrava-mobile`

#### `NEXT_PUBLIC_APP_VERSION`
- **Type**: `string`
- **Required**: No
- **Default**: `1.0.0`
- **Description**: Application version for tracking
- **Example**: `1.2.3`

### Communication Channels

#### `NEXT_PUBLIC_TELEGRAM_BOT`
- **Type**: `string`
- **Required**: No
- **Default**: `orrava_bot`
- **Description**: Telegram bot username (without @)
- **Effect**: Used in Telegram button link
- **Example**: `your_bot_name`

#### `NEXT_PUBLIC_WHATSAPP_NUMBER`
- **Type**: `string` (E.164 format)
- **Required**: No
- **Description**: WhatsApp Business phone number
- **Format**: International format with country code
- **Effect**: If not set, WhatsApp button is disabled
- **Example**: `+15551234567`

#### `NEXT_PUBLIC_CONTACT_EMAIL`
- **Type**: `string` (email)
- **Required**: No
- **Description**: Contact email address
- **Effect**: If not set, Email button is disabled
- **Example**: `contact@example.com`

#### `NEXT_PUBLIC_API_DOCS_URL`
- **Type**: `string` (URL)
- **Required**: No
- **Description**: URL to API documentation
- **Effect**: If not set, API button is disabled
- **Example**: `https://docs.example.com/api`

## Environment Files

### Development (`.env.local`)

```bash
# VAPI Configuration
NEXT_PUBLIC_VAPI_API_KEY=sk_test_abc123...
NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_test_123...

# Chat Widget
NEXT_PUBLIC_CHAT_WIDGET_URL=https://dev.example.com/widget.js
NEXT_PUBLIC_SESSION_KEY=dev_session
NEXT_PUBLIC_CALLBACK_REGISTRY=devCallbacks

# App Metadata
NEXT_PUBLIC_APP_SOURCE=orrava-dev
NEXT_PUBLIC_APP_VERSION=1.0.0-dev

# Channels (optional)
NEXT_PUBLIC_TELEGRAM_BOT=test_bot
NEXT_PUBLIC_WHATSAPP_NUMBER=+15551234567
NEXT_PUBLIC_CONTACT_EMAIL=dev@example.com
NEXT_PUBLIC_API_DOCS_URL=http://localhost:8080/docs
```

### Production (`.env.production`)

```bash
# VAPI Configuration
NEXT_PUBLIC_VAPI_API_KEY=sk_live_xyz789...
NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_prod_789...

# Chat Widget
NEXT_PUBLIC_CHAT_WIDGET_URL=https://chat.example.com/widget.js
NEXT_PUBLIC_SESSION_KEY=prod_session
NEXT_PUBLIC_CALLBACK_REGISTRY=orravaCallbacks

# App Metadata
NEXT_PUBLIC_APP_SOURCE=orrava-web
NEXT_PUBLIC_APP_VERSION=1.0.0

# Channels
NEXT_PUBLIC_TELEGRAM_BOT=orrava_bot
NEXT_PUBLIC_WHATSAPP_NUMBER=+15559876543
NEXT_PUBLIC_CONTACT_EMAIL=contact@example.com
NEXT_PUBLIC_API_DOCS_URL=https://docs.example.com/api
```

### Docker (Build Args)

All `NEXT_PUBLIC_*` variables must be passed as build arguments in Docker:

```dockerfile
ARG NEXT_PUBLIC_VAPI_API_KEY
ARG NEXT_PUBLIC_VAPI_ASSISTANT_ID
# ... etc
```

In `docker-compose.yml`:

```yaml
services:
  orrava:
    build:
      context: ./orrava
      args:
        NEXT_PUBLIC_VAPI_API_KEY: ${NEXT_PUBLIC_VAPI_API_KEY}
        NEXT_PUBLIC_VAPI_ASSISTANT_ID: ${NEXT_PUBLIC_VAPI_ASSISTANT_ID}
        # ... etc
```

## Validation

The application validates all required environment variables at runtime using `src/lib/env.ts`.

### Validation Behavior

- **Browser**: Variables validated when modules load
- **Build/SSR**: Validation skipped (placeholder config returned)
- **Missing Variables**: Clear error messages in console

### Example Error

```
Environment validation failed:
  - NEXT_PUBLIC_VAPI_API_KEY is required
  - NEXT_PUBLIC_CHAT_WIDGET_URL is required
```

## Security Considerations

### ⚠️ Important Notes

1. **Client-Side Exposure**: All `NEXT_PUBLIC_*` variables are exposed in browser JavaScript
2. **API Keys**: VAPI key is visible to users - ensure VAPI has domain restrictions configured
3. **No Secrets**: Never put actual secrets (database passwords, private keys) in `NEXT_PUBLIC_*`
4. **Build-Time**: These variables are embedded at build time, not runtime

### Best Practices

- ✅ Use separate keys for development and production
- ✅ Configure VAPI API key with domain restrictions
- ✅ Rotate keys regularly
- ✅ Use environment-specific values
- ❌ Don't commit `.env.local` to version control
- ❌ Don't use production keys in development

## Troubleshooting

### Build Fails with "Environment validation failed"

**Solution**: Ensure all required variables are set as build arguments in Docker.

### Variables Not Updating

**Cause**: Next.js embeds variables at build time.

**Solution**: Rebuild the application:
```bash
npm run build
# or
docker-compose build orrava
```

### VAPI Connection Fails

**Check**:
1. API key is correct
2. Assistant ID exists
3. No typos in variable names
4. Variables are prefixed with `NEXT_PUBLIC_`

### Chat Widget Not Loading

**Check**:
1. `CHAT_WIDGET_URL` is accessible
2. `CALLBACK_REGISTRY` is a valid identifier
3. URL includes protocol (https://)

## Related Documentation

- [Architecture](architecture.md) - How env vars are used in the system
- [Security](security.md) - Security best practices
- [Deployment](deployment.md) - Production deployment
- [Troubleshooting](troubleshooting.md) - Common issues
