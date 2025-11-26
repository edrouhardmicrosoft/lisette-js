import type { CoreMessage, LanguageModel, ToolSet } from 'ai';

/**
 * Usage statistics for token tracking
 */
export interface Usage {
  input: number;
  output: number;
  total: number;
}

/**
 * Options for creating a Chat instance
 */
export interface ChatOptions {
  /** System prompt for the conversation */
  system?: string;
  /** Tools available to the model */
  tools?: ToolSet;
  /** Maximum tokens to generate per response */
  maxTokens?: number;
  /** Temperature for generation (0-1) */
  temperature?: number;
  /** Pre-existing message history */
  history?: CoreMessage[];
}

/**
 * Options for sending a message
 */
export interface SendOptions {
  /** Prefill the assistant's response (Anthropic only) */
  prefill?: string;
  /** Force a specific tool to be called */
  toolChoice?: 'auto' | 'required' | 'none' | { type: 'tool'; toolName: string };
}

/**
 * Options for tool loop execution
 */
export interface ToolLoopOptions extends SendOptions {
  /** Maximum number of tool execution steps */
  maxSteps?: number;
  /** Callback for each step completion */
  onStep?: (step: StepInfo) => void;
}

/**
 * Information about a completed step in a tool loop
 */
export interface StepInfo {
  stepNumber: number;
  text?: string;
  toolCalls?: Array<{
    toolName: string;
    args: unknown;
  }>;
  toolResults?: Array<{
    toolName: string;
    result: unknown;
  }>;
}

/**
 * Options for streaming
 */
export interface StreamOptions extends SendOptions {
  /** Callback for each text chunk */
  onChunk?: (chunk: string) => void;
}

/**
 * Supported model provider prefixes
 */
export type ModelProvider = 'anthropic' | 'openai' | 'google';

/**
 * Result from a chat message
 */
export interface ChatResult {
  text: string;
  usage: Usage;
  finishReason: string;
}
