# lisette-js

Ergonomic LLM wrapper for TypeScript — [Lisette](https://github.com/AnswerDotAI/lisette)/[Claudette](https://github.com/AnswerDotAI/claudette)-style API built on top of [AI SDK](https://ai-sdk.dev).

## Why?

AI SDK is powerful but verbose. Lisette-js gives you the same capabilities with a simpler, stateful API:

```typescript
// AI SDK (manual history management)
const messages = [];
messages.push({ role: 'user', content: 'Hello!' });
const r1 = await generateText({ model: anthropic('claude-sonnet-4'), messages });
messages.push({ role: 'assistant', content: r1.text });
messages.push({ role: 'user', content: 'What did I say?' });
const r2 = await generateText({ model: anthropic('claude-sonnet-4'), messages });
// ... keep tracking

// lisette-js (automatic)
const chat = new Chat('claude-sonnet-4-20250514');
await chat.send("Hello!");
await chat.send("What did I say?"); // Just works
```

## Install

```bash
npm install lisette-js
```

## Quick Start

```typescript
import { Chat } from 'lisette-js';

// Simple chat
const chat = new Chat('claude-sonnet-4-20250514');
await chat.send("Hello!");
await chat.send("What's my name?"); // Remembers context

// Check usage
console.log(chat.use); // { input: 150, output: 45, total: 195 }
```

## Features

### Multi-Provider Support

Just change the model string:

```typescript
const claude = new Chat('claude-sonnet-4-20250514');
const gpt = new Chat('gpt-4o');
const gemini = new Chat('gemini-2.5-flash');
```

### Streaming

```typescript
for await (const chunk of chat.stream("Tell me a story")) {
  process.stdout.write(chunk);
}
```

### Tools

```typescript
import { Chat, quickTool, z } from 'lisette-js';

const chat = new Chat('claude-sonnet-4-20250514', {
  tools: {
    add: quickTool(
      'Add two numbers',
      z.object({ a: z.number(), b: z.number() }),
      ({ a, b }) => a + b
    ),
  },
});

// Automatically loops until done
await chat.toolloop("What's 42 + 58?");
```

### System Prompts

```typescript
const chat = new Chat('gpt-4o', {
  system: 'You are a helpful assistant. Be concise.',
});
```

### Prefill (Anthropic)

```typescript
await chat.send("What's the meaning of life?", {
  prefill: "According to Douglas Adams, "
});
// Response: "According to Douglas Adams, it's 42..."
```

## API Reference

### `new Chat(model, options?)`

Create a new chat instance.

- `model`: Model string (e.g., `'claude-sonnet-4-20250514'`, `'gpt-4o'`, `'gemini-2.5-flash'`)
- `options`:
  - `system`: System prompt
  - `tools`: Tool definitions
  - `maxTokens`: Max tokens per response
  - `temperature`: Generation temperature
  - `history`: Pre-existing message history

### `chat.send(content, options?)`

Send a message and get a response.

- `content`: String or message array
- `options`:
  - `prefill`: Start the assistant's response (Anthropic only)
  - `toolChoice`: Force tool usage

### `chat.stream(content, options?)`

Stream a response as an async generator.

### `chat.toolloop(content, options?)`

Execute a multi-step tool loop.

- `options`:
  - `maxSteps`: Maximum tool execution steps (default: 10)
  - `onStep`: Callback for each step

### `chat.use`

Get cumulative token usage: `{ input, output, total }`

### `chat.history`

Get conversation history as `CoreMessage[]`

### `chat.clear()`

Clear conversation history.

## Helper Functions

### `quickTool(description, schema, execute)`

Define a tool with minimal boilerplate:

```typescript
const weather = quickTool(
  'Get weather for a location',
  z.object({ location: z.string() }),
  async ({ location }) => fetchWeather(location)
);
```

### `models`

Common model name constants:

```typescript
import { models } from 'lisette-js';

models.claude4Sonnet  // 'claude-sonnet-4-20250514'
models.gpt4o          // 'gpt-4o'
models.gemini25Flash  // 'gemini-2.5-flash'
```

## Environment Variables

Set the appropriate API key for your provider:

```bash
ANTHROPIC_API_KEY=sk-...
OPENAI_API_KEY=sk-...
GOOGLE_GENERATIVE_AI_API_KEY=...
```

## License

MIT
