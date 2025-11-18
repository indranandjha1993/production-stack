/**
 * Type definitions for window object extensions
 */

export interface ChatbotWidget {
  open?: () => void;
  close?: () => void;
  toggle?: () => void;
}

export interface ChatCallbackData {
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ChatCallbacks {
  beforeSubmit?: (data: ChatCallbackData) => ChatCallbackData;
  afterSubmit?: (data: ChatCallbackData) => void;
}

declare global {
  interface Window {
    Chatbot?: ChatbotWidget;
    scrollToAgent?: () => void;
    // Dynamic callback registry - property name is configured via NEXT_PUBLIC_CALLBACK_REGISTRY
    // TypeScript will allow any string key at runtime
  }
}

export {};
