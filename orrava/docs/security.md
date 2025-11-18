# Security

Security best practices and considerations for Orrava platform.

## Overview

Orrava implements multiple security layers including Content Security Policy, type safety, error boundaries, and secure headers.

## Content Security Policy (CSP)

### Current Configuration

Defined in `next.config.js`:

```javascript
{
  key: 'Content-Security-Policy',
  value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://api.vapi.ai https://api.daily.co wss://*.daily.co https://*.daily.co https://t.me",
    "media-src 'self' https://*.daily.co blob:",
    "frame-src 'none'",
    "child-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "worker-src 'self' blob:"
  ].join('; ')
}
```

### Directive Explanations

| Directive | Value | Purpose |
|-----------|-------|---------|
| `default-src` | `'self'` | Only load resources from same origin by default |
| `script-src` | `'self' 'unsafe-inline' cdn` | Allow scripts from self, inline (for Next.js), and CDN |
| `style-src` | `'self' 'unsafe-inline'` | Allow styles from self and inline (for Tailwind) |
| `img-src` | `'self' data: https:` | Allow images from self, data URIs, and HTTPS |
| `connect-src` | See VAPI/Daily.co | Allow API connections to specific services |
| `media-src` | `'self' daily.co blob:` | Allow media from Daily.co for voice calls |
| `frame-src` | `'none'` | No iframes allowed (prevent clickjacking) |
| `object-src` | `'none'` | No plugins (Flash, etc.) |
| `worker-src` | `'self' blob:` | Allow service workers |

### Unsafe Directives

⚠️ **`'unsafe-inline'` is used for**:
- **Scripts**: Required for dynamic chat widget injection
- **Styles**: Required for Tailwind CSS

**Mitigation**:
- Specific to necessary use cases only
- Not using `'unsafe-eval'` (removed)
- Consider nonce-based CSP in future

### Adding New Domains

If integrating new services:

```javascript
// Example: Adding new API endpoint
"connect-src 'self' https://api.vapi.ai ... https://api.newservice.com"
```

**Process**:
1. Identify required domain
2. Add to appropriate directive
3. Test in development
4. Deploy and verify

## Security Headers

### Configured Headers

All configured in `next.config.js`:

```javascript
{
  key: 'X-Frame-Options',
  value: 'DENY'
}
```
**Purpose**: Prevent site from being embedded in iframe (clickjacking protection)

```javascript
{
  key: 'X-Content-Type-Options',
  value: 'nosniff'
}
```
**Purpose**: Prevent MIME-sniffing attacks

```javascript
{
  key: 'Referrer-Policy',
  value: 'strict-origin-when-cross-origin'
}
```
**Purpose**: Control referrer information sent to other sites

```javascript
{
  key: 'X-XSS-Protection',
  value: '1; mode=block'
}
```
**Purpose**: Enable browser XSS filtering (legacy, CSP is primary)

### Missing Headers (Future Consideration)

**Strict-Transport-Security (HSTS)**:
- Handled by Traefik automatically
- Forces HTTPS connections

**Cross-Origin Policies**:
```javascript
// Could add:
{
  key: 'Cross-Origin-Opener-Policy',
  value: 'same-origin'
}
```

## Permissions Policy

### Current Configuration

```javascript
{
  key: 'Permissions-Policy',
  value: 'camera=(self), microphone=(self), clipboard-write=(self), autoplay=(self), geolocation=(self)'
}
```

### Permissions Explained

| Permission | Value | Purpose |
|------------|-------|---------|
| `camera` | `(self)` | Only this site can access camera |
| `microphone` | `(self)` | Only this site can access microphone |
| `clipboard-write` | `(self)` | Only this site can write to clipboard |
| `autoplay` | `(self)` | Only this site can autoplay media |
| `geolocation` | `(self)` | Only this site can request location |

**Note**: Geolocation is NOT auto-requested in code (privacy feature).

### Why Restrictive?

- ✅ Prevents third-party trackers from accessing device features
- ✅ Mitigates supply chain attacks from compromised dependencies
- ✅ User privacy protection

## TypeScript Type Safety

### Full Type Coverage

**No `any` types** except for external SDK compatibility:

```typescript
// ✅ Good - properly typed
export function useVapi(): UseVapiReturn {
  const [state, setState] = useState<VapiState>(initialState);
  return state;
}

// ❌ Bad - would be rejected
export function useVapi(): any {
  return {};
}
```

### Benefits

- Compile-time error detection
- Prevents common runtime errors
- Better IDE autocomplete
- Safer refactoring

### Environment Validation

Runtime validation with clear errors:

```typescript
// src/lib/env.ts validates all required vars
const env = getEnv(); // Throws if vars missing
```

## Error Handling

### App Router Error Boundaries

**Route-level**: `src/app/error.tsx`
- Catches errors in page components
- Displays user-friendly error UI
- Provides retry functionality

**Root-level**: `src/app/global-error.tsx`
- Catches errors in root layout
- Last-resort error handling
- Full HTML document control

### Benefits

- ✅ Prevents white screen of death
- ✅ Graceful degradation
- ✅ User can recover without full reload
- ✅ Dev-only error details

## API Key Security

### Client-Side Exposure

⚠️ **All `NEXT_PUBLIC_*` variables are exposed in browser JavaScript**

This includes:
- VAPI API key
- Chat widget URLs
- Configuration values

### Mitigation Strategies

1. **VAPI Domain Restrictions**
   - Configure allowed domains in VAPI dashboard
   - Prevents key usage from unauthorized domains

2. **Separate Keys**
   - Development: `sk_test_...`
   - Production: `sk_live_...`
   - Staging: Separate key

3. **Regular Rotation**
   - Rotate API keys quarterly
   - Immediately rotate if leaked

4. **Rate Limiting**
   - Configure in VAPI dashboard
   - Prevents abuse

### What NOT to Put in NEXT_PUBLIC_

❌ **Never expose**:
- Database credentials
- Private API keys (backend-only)
- Encryption keys
- Session secrets
- OAuth client secrets

## Authentication & Authorization

### Current State

**No authentication** - Public landing page

### Future Considerations

If adding auth:

**Recommended**: [NextAuth.js](https://next-auth.js.org), [Clerk](https://clerk.com), or [Auth0](https://auth0.com)

**Protected Routes**:
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('session');
  if (!token) {
    return NextResponse.redirect('/login');
  }
}
```

## Input Validation

### Current Inputs

1. **Environment Variables** - Validated by `env.ts`
2. **User Voice Input** - Handled by VAPI (sanitized)
3. **Chat Messages** - Handled by N8N widget

### Validation Best Practices

```typescript
// ✅ Good - validate and sanitize
function setPhoneNumber(input: string) {
  const cleaned = input.replace(/[^0-9+]/g, '');
  if (!cleaned.match(/^\+?[1-9]\d{1,14}$/)) {
    throw new Error('Invalid phone number');
  }
  return cleaned;
}

// ❌ Bad - no validation
function setPhoneNumber(input: any) {
  return input;
}
```

## Dependency Security

### Current Dependencies

Minimal dependencies reduce attack surface:
- Next.js 16
- React 19
- @vapi-ai/web
- Tailwind CSS

### Security Practices

1. **Regular Updates**
   ```bash
   npm update
   npm audit
   ```

2. **Audit Dependencies**
   ```bash
   npm audit --audit-level=moderate
   ```

3. **Lock File**
   - `package-lock.json` committed
   - Ensures consistent installations
   - Prevents supply chain attacks

4. **Vulnerability Scanning**
   - GitHub Dependabot enabled
   - Automated security alerts

## Container Security

### Docker Best Practices

**Non-root User**:
```dockerfile
USER nextjs  # UID 1001, not root
```

**Minimal Base Image**:
```dockerfile
FROM node:20-alpine  # Small, secure base
```

**Multi-stage Build**:
- Reduces attack surface
- No dev dependencies in production

**Health Checks**:
```yaml
healthcheck:
  test: ["CMD", "wget", "..."]
```

### Additional Hardening

```dockerfile
# Optional: Read-only filesystem
docker run --read-only ...

# Optional: Drop capabilities
docker run --cap-drop=ALL ...

# Optional: Resource limits
docker run --memory=512m --cpus=1 ...
```

## Network Security

### Traefik Configuration

- **HTTPS Only** - Forced by Let's Encrypt
- **TLS 1.2+** - Modern protocols only
- **Automatic Cert Renewal** - No expired certs

### Firewall Rules

```bash
# Allow only necessary ports
ufw allow 80/tcp   # HTTP (redirects to HTTPS)
ufw allow 443/tcp  # HTTPS
ufw deny 3000/tcp  # Block direct container access
```

## Logging & Monitoring

### Security Events to Monitor

1. **Failed Health Checks** - Potential DoS
2. **Unusual Traffic Patterns** - Bot attacks
3. **Error Spikes** - Application issues
4. **Certificate Expiration** - TLS issues

### Logging Best Practices

```typescript
// ✅ Good - log security events
if (authFailed) {
  console.error(`Auth failed for IP: ${request.ip}`);
}

// ❌ Bad - log sensitive data
console.log(`Password: ${password}`); // NEVER DO THIS
```

### Recommended Tools

- **Sentry** - Error tracking
- **CloudFlare** - DDoS protection
- **Fail2Ban** - Brute force prevention

## Incident Response

### Security Incident Checklist

1. **Identify**
   - What happened?
   - What data was affected?
   - When did it occur?

2. **Contain**
   - Rotate compromised keys
   - Block malicious IPs
   - Disable affected features

3. **Investigate**
   - Review logs
   - Identify root cause
   - Document findings

4. **Remediate**
   - Fix vulnerability
   - Deploy patch
   - Verify fix

5. **Communicate**
   - Notify affected users
   - Internal stakeholders
   - Compliance requirements

## Security Checklist

### Deployment

- [ ] All environment variables set correctly
- [ ] VAPI key has domain restrictions
- [ ] CSP headers configured
- [ ] HTTPS enforced (via Traefik)
- [ ] Health checks passing
- [ ] Error boundaries working
- [ ] No debug logging in production

### Regular Maintenance

- [ ] Update dependencies monthly
- [ ] Run `npm audit` regularly
- [ ] Rotate API keys quarterly
- [ ] Review access logs
- [ ] Test error scenarios
- [ ] Verify SSL certificate validity

### Code Review

- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] Error handling comprehensive
- [ ] Types properly defined
- [ ] Security headers present

## Vulnerability Disclosure

**If you discover a security vulnerability**:

1. Do NOT open a public issue
2. Email: security@example.com
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

## Compliance Considerations

### GDPR (If serving EU users)

- User consent for data collection
- Right to data deletion
- Privacy policy
- Data processing agreement

### CCPA (If serving California users)

- Privacy notice
- Opt-out mechanisms
- Data sale disclosure

### Accessibility (WCAG 2.1)

- Keyboard navigation
- Screen reader compatibility
- Color contrast
- ARIA labels

## Related Documentation

- [Environment Variables](environment-variables.md)
- [Architecture](architecture.md)
- [Deployment](deployment.md)
- [Troubleshooting](troubleshooting.md)
