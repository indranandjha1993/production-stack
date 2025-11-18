FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Accept build arguments for Next.js environment variables
ARG NEXT_PUBLIC_VAPI_API_KEY
ARG NEXT_PUBLIC_VAPI_ASSISTANT_ID
ARG NEXT_PUBLIC_CHAT_WIDGET_URL
ARG NEXT_PUBLIC_SESSION_KEY
ARG NEXT_PUBLIC_APP_VERSION
ARG NEXT_PUBLIC_TELEGRAM_BOT
ARG NEXT_PUBLIC_APP_SOURCE
ARG NEXT_PUBLIC_CALLBACK_REGISTRY
ARG NEXT_PUBLIC_NODE_ENV

# Set environment variables for build
ENV NEXT_PUBLIC_VAPI_API_KEY=${NEXT_PUBLIC_VAPI_API_KEY}
ENV NEXT_PUBLIC_VAPI_ASSISTANT_ID=${NEXT_PUBLIC_VAPI_ASSISTANT_ID}
ENV NEXT_PUBLIC_CHAT_WIDGET_URL=${NEXT_PUBLIC_CHAT_WIDGET_URL}
ENV NEXT_PUBLIC_SESSION_KEY=${NEXT_PUBLIC_SESSION_KEY}
ENV NEXT_PUBLIC_APP_VERSION=${NEXT_PUBLIC_APP_VERSION}
ENV NEXT_PUBLIC_TELEGRAM_BOT=${NEXT_PUBLIC_TELEGRAM_BOT}
ENV NEXT_PUBLIC_APP_SOURCE=${NEXT_PUBLIC_APP_SOURCE}
ENV NEXT_PUBLIC_CALLBACK_REGISTRY=${NEXT_PUBLIC_CALLBACK_REGISTRY}
ENV NEXT_PUBLIC_NODE_ENV=${NEXT_PUBLIC_NODE_ENV}

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
