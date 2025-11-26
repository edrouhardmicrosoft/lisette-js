/**
 * Basic usage examples for lisette-js
 * 
 * Run with: npm run example
 * 
 * Make sure to set your API keys:
 * - ANTHROPIC_API_KEY
 * - OPENAI_API_KEY
 * - GOOGLE_GENERATIVE_AI_API_KEY
 */

import { Chat, quickTool, z, models } from '../src/index.js';

async function basicChat() {
  console.log('\n=== Basic Chat ===\n');
  
  const chat = new Chat(models.claude4Sonnet, {
    system: 'You are a helpful assistant. Be concise.',
  });

  const r1 = await chat.send("Hi! My name is Erik.");
  console.log('Assistant:', r1);

  const r2 = await chat.send("What's my name?");
  console.log('Assistant:', r2);

  console.log('\nUsage:', chat.use);
}

async function streamingChat() {
  console.log('\n=== Streaming ===\n');
  
  const chat = new Chat('gpt-4o');
  
  process.stdout.write('Assistant: ');
  for await (const chunk of chat.stream("Count from 1 to 5, one number per line")) {
    process.stdout.write(chunk);
  }
  console.log('\n');
}

async function toolUsage() {
  console.log('\n=== Tool Usage ===\n');
  
  const chat = new Chat(models.claude4Sonnet, {
    system: 'You are a helpful math assistant. Always use tools for calculations.',
    tools: {
      add: quickTool(
        'Add two numbers',
        z.object({
          a: z.number().describe('First number'),
          b: z.number().describe('Second number'),
        }),
        ({ a, b }) => {
          console.log(`  [Tool] add(${a}, ${b}) = ${a + b}`);
          return a + b;
        }
      ),
      multiply: quickTool(
        'Multiply two numbers',
        z.object({
          a: z.number().describe('First number'),
          b: z.number().describe('Second number'),
        }),
        ({ a, b }) => {
          console.log(`  [Tool] multiply(${a}, ${b}) = ${a * b}`);
          return a * b;
        }
      ),
    },
  });

  const result = await chat.toolloop("What is (15 + 27) * 3?");
  console.log('\nResult:', result);
  console.log('Usage:', chat.use);
}

async function multiProvider() {
  console.log('\n=== Multi-Provider ===\n');
  
  const providers = [
    'claude-sonnet-4-20250514',
    'gpt-4o',
    'gemini-2.5-flash',
  ];

  for (const model of providers) {
    const chat = new Chat(model);
    try {
      const response = await chat.send("Say hello in exactly 5 words.");
      console.log(`${model}:`, response);
    } catch (error) {
      console.log(`${model}: (API key not set or error)`);
    }
  }
}

async function prefillExample() {
  console.log('\n=== Prefill (Anthropic) ===\n');
  
  const chat = new Chat(models.claude4Sonnet);
  
  const response = await chat.send(
    "What's the meaning of life?",
    { prefill: "According to Douglas Adams, " }
  );
  console.log('Response:', response);
}

// Run examples
async function main() {
  try {
    await basicChat();
    // await streamingChat();
    // await toolUsage();
    // await multiProvider();
    // await prefillExample();
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
