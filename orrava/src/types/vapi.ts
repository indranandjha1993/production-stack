/**
 * Type definitions for VAPI integration
 * Based on @vapi-ai/web SDK
 */

export type VapiEventName =
  | 'call-start'
  | 'call-end'
  | 'speech-start'
  | 'speech-end'
  | 'message'
  | 'error'
  | 'volume-level'
  | 'call-start-progress'
  | 'call-start-success'
  | 'call-start-failed';

export interface VapiMessage {
  type: string;
  role?: 'user' | 'assistant' | 'system';
  transcript?: string;
  message?: string;
  [key: string]: unknown;
}

export interface VapiError {
  message?: string;
  code?: string;
  type?: string;
  [key: string]: unknown;
}

// VAPI SDK instance type
// Simplified interface for the methods we use
export type VapiInstance = {
  start(
    assistant?: string | object,
    assistantOverrides?: object,
    squad?: string | object,
    workflow?: string | object,
    workflowOverrides?: object,
    options?: object
  ): Promise<unknown>;
  stop(): void;
  on(event: VapiEventName, handler: (...args: unknown[]) => void): void;
  off(event: VapiEventName, handler: (...args: unknown[]) => void): void;
  removeAllListeners(): void;
};

export interface TranscriptEntry {
  role: string;
  text: string;
}

export interface VapiState {
  isConnected: boolean;
  isConnecting: boolean;
  isSpeaking: boolean;
  transcript: TranscriptEntry[];
  error: string | null;
  canRetry?: boolean;
  listeners: Set<() => void>;
}

export interface UseVapiReturn {
  startCall: () => Promise<void>;
  endCall: () => void;
  retryCall: () => Promise<void>;
  cleanup: () => void;
  isConnected: boolean;
  isConnecting: boolean;
  isSpeaking: boolean;
  transcript: TranscriptEntry[];
  error: string | null;
  canRetry: boolean;
}
