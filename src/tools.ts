import { tool } from 'ai';
import { z } from 'zod';
import type { ToolSet, Tool } from 'ai';

/**
 * Helper to define a tool with less boilerplate
 * 
 * @example
 * const addTool = defineTool({
 *   name: 'add',
 *   description: 'Add two numbers',
 *   schema: z.object({
 *     a: z.number().describe('First number'),
 *     b: z.number().describe('Second number'),
 *   }),
 *   execute: async ({ a, b }) => a + b,
 * });
 */
export function defineTool<TSchema extends z.ZodType, TOutput>(config: {
  name: string;
  description: string;
  schema: TSchema;
  execute: (input: z.infer<TSchema>) => Promise<TOutput> | TOutput;
}) {
  return {
    name: config.name,
    tool: tool({
      description: config.description,
      inputSchema: config.schema,
      execute: async (input: any) => config.execute(input as z.infer<TSchema>),
    } as unknown as Tool<z.infer<TSchema>, TOutput>),
  };
}

/**
 * Convert an array of tool definitions to a ToolSet
 * 
 * @example
 * const tools = createToolSet([
 *   defineTool({ name: 'add', ... }),
 *   defineTool({ name: 'multiply', ... }),
 * ]);
 */
export function createToolSet(
  tools: Array<{ name: string; tool: ReturnType<typeof tool> }>
): ToolSet {
  const toolSet: ToolSet = {};
  for (const { name, tool: t } of tools) {
    toolSet[name] = t;
  }
  return toolSet;
}

/**
 * Quick tool definition for simple cases
 * 
 * @example
 * const tools = {
 *   add: quickTool(
 *     'Add two numbers',
 *     z.object({ a: z.number(), b: z.number() }),
 *     ({ a, b }) => a + b
 *   ),
 * };
 */
export function quickTool<TSchema extends z.ZodType, TOutput>(
  description: string,
  schema: TSchema,
  execute: (input: z.infer<TSchema>) => Promise<TOutput> | TOutput
) {
  return tool({
    description,
    inputSchema: schema,
    execute: async (input: any) => execute(input as z.infer<TSchema>),
  } as unknown as Tool<z.infer<TSchema>, TOutput>);
}

// Re-export zod for convenience
export { z };
