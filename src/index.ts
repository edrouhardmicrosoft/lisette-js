/**
 * Lisette.js - Ergonomic LLM wrapper for TypeScript
 * 
 * A Lisette/Claudette-style API built on top of AI SDK
 * 
 * @example
 * import { Chat } from 'lisette-js';
 * 
 * const chat = new Chat('claude-sonnet-4-20250514');
 * await chat.send("Hello!");
 * await chat.send("What did I just say?");
 * console.log(chat.use); // { input: 150, output: 45, total: 195 }
 * 
 * @example
 * // With tools
 * import { Chat, quickTool, z } from 'lisette-js';
 * 
 * const chat = new Chat('gpt-4o', {
 *   tools: {
 *     add: quickTool(
 *       'Add two numbers',
 *       z.object({ a: z.number(), b: z.number() }),
 *       ({ a, b }) => a + b
 *     ),
 *   },
 * });
 * 
 * await chat.toolloop("What's 42 + 58?");
 */

// Main exports
export { Chat } from './chat.js';
export { getModel, detectProvider, models } from './providers.js';
export { defineTool, createToolSet, quickTool, z } from './tools.js';

// Type exports
export type {
  ChatOptions,
  ChatResult,
  SendOptions,
  StreamOptions,
  ToolLoopOptions,
  StepInfo,
  Usage,
  ModelProvider,
} from './types.js';

// Re-export useful AI SDK types
export type { CoreMessage, ToolSet } from 'ai';
export type { LanguageModelV1 } from '@ai-sdk/provider';
