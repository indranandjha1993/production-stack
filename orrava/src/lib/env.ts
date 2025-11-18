/**
 * Environment variable validation and type-safe access
 */

interface EnvConfig {
  // VAPI Configuration
  VAPI_API_KEY: string;
  VAPI_ASSISTANT_ID: string;

  // Chat Widget Configuration
  CHAT_WIDGET_URL: string;
  SESSION_KEY: string;
  CALLBACK_REGISTRY: string;

  // App Configuration
  APP_SOURCE: string;
  APP_VERSION: string;
  TELEGRAM_BOT: string;

  // Optional Contact Configuration
  WHATSAPP_NUMBER?: string;
  CONTACT_EMAIL?: string;
  API_DOCS_URL?: string;
}

class EnvValidator {
  private config: EnvConfig | null = null;

  validate(): EnvConfig {
    if (this.config) {
      return this.config;
    }

    // During SSR/build time, use environment variables without validation
    if (typeof window === 'undefined') {
      this.config = {
        VAPI_API_KEY: process.env.NEXT_PUBLIC_VAPI_API_KEY || '',
        VAPI_ASSISTANT_ID: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || '',
        CHAT_WIDGET_URL: process.env.NEXT_PUBLIC_CHAT_WIDGET_URL || '',
        SESSION_KEY: process.env.NEXT_PUBLIC_SESSION_KEY || '',
        CALLBACK_REGISTRY: process.env.NEXT_PUBLIC_CALLBACK_REGISTRY || '',
        APP_SOURCE: process.env.NEXT_PUBLIC_APP_SOURCE || 'orrava-web',
        APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
        TELEGRAM_BOT: process.env.NEXT_PUBLIC_TELEGRAM_BOT || '',
        WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
        CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
        API_DOCS_URL: process.env.NEXT_PUBLIC_API_DOCS_URL,
      };
      return this.config;
    }

    const errors: string[] = [];

    // Required VAPI variables
    const VAPI_API_KEY = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    if (!VAPI_API_KEY) {
      errors.push('NEXT_PUBLIC_VAPI_API_KEY is required');
    }
    if (!VAPI_ASSISTANT_ID) {
      errors.push('NEXT_PUBLIC_VAPI_ASSISTANT_ID is required');
    }

    // Required Chat Widget variables
    const CHAT_WIDGET_URL = process.env.NEXT_PUBLIC_CHAT_WIDGET_URL;
    const SESSION_KEY = process.env.NEXT_PUBLIC_SESSION_KEY;
    const CALLBACK_REGISTRY = process.env.NEXT_PUBLIC_CALLBACK_REGISTRY;

    if (!CHAT_WIDGET_URL) {
      errors.push('NEXT_PUBLIC_CHAT_WIDGET_URL is required');
    }
    if (!SESSION_KEY) {
      errors.push('NEXT_PUBLIC_SESSION_KEY is required');
    }
    if (!CALLBACK_REGISTRY) {
      errors.push('NEXT_PUBLIC_CALLBACK_REGISTRY is required');
    }

    // Optional but recommended variables
    const APP_SOURCE = process.env.NEXT_PUBLIC_APP_SOURCE || 'orrava-web';
    const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0';
    const TELEGRAM_BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT || '';

    // Optional contact configuration
    const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
    const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
    const API_DOCS_URL = process.env.NEXT_PUBLIC_API_DOCS_URL;

    if (errors.length > 0) {
      const errorMessage = `Environment validation failed:\n${errors.map(e => `  - ${e}`).join('\n')}`;
      console.error(errorMessage);
      throw new Error(errorMessage);
    }

    this.config = {
      VAPI_API_KEY: VAPI_API_KEY!,
      VAPI_ASSISTANT_ID: VAPI_ASSISTANT_ID!,
      CHAT_WIDGET_URL: CHAT_WIDGET_URL!,
      SESSION_KEY: SESSION_KEY!,
      CALLBACK_REGISTRY: CALLBACK_REGISTRY!,
      APP_SOURCE,
      APP_VERSION,
      TELEGRAM_BOT,
      WHATSAPP_NUMBER,
      CONTACT_EMAIL,
      API_DOCS_URL,
    };

    return this.config;
  }

  get(): EnvConfig {
    if (!this.config) {
      return this.validate();
    }
    return this.config;
  }
}

// Singleton instance
const envValidator = new EnvValidator();

// Export validation function
export function validateEnv(): EnvConfig {
  return envValidator.validate();
}

// Export getter for validated config
export function getEnv(): EnvConfig {
  return envValidator.get();
}

// Validate on module import only in browser environment
// Skip validation during build/SSR to allow builds without env vars
if (typeof window !== 'undefined') {
  try {
    validateEnv();
  } catch (error) {
    // Log error but don't throw to prevent app from breaking completely
    console.error('Failed to validate environment variables:', error);
  }
}
