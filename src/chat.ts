import { generateText, streamText, type CoreMessage, type ToolSet } from 'ai';
import type { LanguageModelV1 } from '@ai-sdk/provider';
import { getModel } from './providers.js';
import type {
  ChatOptions,
  ChatResult,
  SendOptions,
  StreamOptions,
  ToolLoopOptions,
  Usage,
  StepInfo,
} from './types.js';

/**
 * Ergonomic chat interface for LLMs
 * 
 * @example
 * const chat = new Chat('claude-sonnet-4-20250514');
 * await chat.send("Hello!");
 * await chat.send("What did I just say?"); // Remembers context
 * console.log(chat.use); // { input: 150, output: 45, total: 195 }
 */
export class Chat {
  private _model: LanguageModelV1 | null = null;
  private _modelString: string;
  private _messages: CoreMessage[] = [];
  private _usage: Usage = { input: 0, output: 0, total: 0 };
  private _system?: string;
  private _tools?: ToolSet;
  private _maxTokens?: number;
  private _temperature?: number;

  constructor(model: string, options: ChatOptions = {}) {
    this._modelString = model;
    this._system = options.system;
    this._tools = options.tools;
    this._maxTokens = options.maxTokens;
    this._temperature = options.temperature;
    
    if (options.history) {
      this._messages = [...options.history];
    }
  }

  /**
   * Get or initialize the model
   */
  private async model(): Promise<LanguageModelV1> {
    if (!this._model) {
      this._model = await getModel(this._modelString);
    }
    return this._model;
  }

  /**
   * Send a message and get a response
   * 
   * @example
   * const response = await chat.send("Hello!");
   * console.log(response); // "Hello! How can I help you?"
   */
  async send(content: string | CoreMessage[], options: SendOptions = {}): Promise<string> {
    const model = await this.model();
    
    // Handle string or message array
    const userMessages: CoreMessage[] = typeof content === 'string' 
      ? [{ role: 'user', content }]
      : content;
    
    // Add to history
    this._messages.push(...userMessages);
    
    // Build messages with optional prefill
    const messages = [...this._messages];
    if (options.prefill) {
      messages.push({ role: 'assistant', content: options.prefill });
    }

    const result = await generateText({
      model: model as any,
      system: this._system,
      messages,
      tools: this._tools,
      maxOutputTokens: this._maxTokens,
      temperature: this._temperature,
      toolChoice: options.toolChoice,
    });

    // Update history
    const responseText = options.prefill 
      ? options.prefill + result.text 
      : result.text;
    this._messages.push({ role: 'assistant', content: responseText });

    // Track usage
    this._usage.input += result.usage.inputTokens ?? 0;
    this._usage.output += result.usage.outputTokens ?? 0;
    this._usage.total = this._usage.input + this._usage.output;

    return responseText;
  }

  /**
   * Send a message and stream the response
   * 
   * @example
   * for await (const chunk of chat.stream("Tell me a story")) {
   *   process.stdout.write(chunk);
   * }
   */
  async *stream(content: string, options: StreamOptions = {}): AsyncGenerator<string, string> {
    const model = await this.model();
    
    this._messages.push({ role: 'user', content });
    
    const messages = [...this._messages];
    if (options.prefill) {
      messages.push({ role: 'assistant', content: options.prefill });
    }

    const result = streamText({
      model: model as any,
      system: this._system,
      messages,
      tools: this._tools,
      maxOutputTokens: this._maxTokens,
      temperature: this._temperature,
      toolChoice: options.toolChoice,
    });

    let fullText = options.prefill ?? '';
    
    for await (const chunk of result.textStream) {
      fullText += chunk;
      if (options.onChunk) {
        options.onChunk(chunk);
      }
      yield chunk;
    }

    // Wait for completion and update usage
    const finalResult = await result;
    this._messages.push({ role: 'assistant', content: fullText });
    
    const usage = await finalResult.usage;
    this._usage.input += usage.inputTokens ?? 0;
    this._usage.output += usage.outputTokens ?? 0;
    this._usage.total = this._usage.input + this._usage.output;

    return fullText;
  }

  /**
   * Execute a multi-step tool loop
   * 
   * @example
   * const chat = new Chat('claude-sonnet-4-20250514', { tools });
   * const result = await chat.toolloop("Calculate 42 + 58, then get the weather");
   */
  async toolloop(content: string, options: ToolLoopOptions = {}): Promise<string> {
    const model = await this.model();
    
    this._messages.push({ role: 'user', content });

    // Tool loop: keep calling until no more tool calls or max steps reached
    const maxSteps = options.maxSteps ?? 10;
    let stepCount = 0;
    let lastResult: Awaited<ReturnType<typeof generateText>> | null = null;

    while (stepCount < maxSteps) {
      const result = await generateText({
        model: model as any,
        system: this._system,
        messages: this._messages,
        tools: this._tools,
        maxOutputTokens: this._maxTokens,
        temperature: this._temperature,
        toolChoice: options.toolChoice,
      });

      lastResult = result;
      stepCount++;

      // Track usage for this step
      this._usage.input += result.usage.inputTokens ?? 0;
      this._usage.output += result.usage.outputTokens ?? 0;
      this._usage.total = this._usage.input + this._usage.output;

      // Notify about step completion
      if (options.onStep) {
        const stepInfo: StepInfo = {
          stepNumber: stepCount,
          text: result.text,
          toolCalls: result.toolCalls?.map(tc => ({
            toolName: tc.toolName,
            args: 'args' in tc ? tc.args : undefined,
          })),
          toolResults: result.toolResults?.map(tr => ({
            toolName: tr.toolName,
            result: 'result' in tr ? tr.result : undefined,
          })),
        };
        options.onStep(stepInfo);
      }

      // If there are no tool calls, we're done
      if (!result.toolCalls || result.toolCalls.length === 0) {
        this._messages.push({ role: 'assistant', content: result.text });
        return result.text;
      }

      // Add assistant message with tool calls and tool results to history
      // The AI SDK handles tool execution automatically, so we just need to continue
      if (result.text) {
        this._messages.push({ role: 'assistant', content: result.text });
      }
    }

    // Max steps reached
    const finalText = lastResult?.text ?? '';
    if (finalText) {
      this._messages.push({ role: 'assistant', content: finalText });
    }
    return finalText;
  }

  /**
   * Get cumulative token usage
   */
  get use(): Usage {
    return { ...this._usage };
  }

  /**
   * Get conversation history
   */
  get history(): CoreMessage[] {
    return [...this._messages];
  }

  /**
   * Get the model string
   */
  get modelName(): string {
    return this._modelString;
  }

  /**
   * Clear conversation history
   */
  clear(): void {
    this._messages = [];
  }

  /**
   * Reset usage statistics
   */
  resetUsage(): void {
    this._usage = { input: 0, output: 0, total: 0 };
  }
}
