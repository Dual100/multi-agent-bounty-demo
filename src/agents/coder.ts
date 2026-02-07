/**
 * Coder Agent
 * Specializes in code implementation and technical solutions
 */

import { BaseAgent, AgentConfig } from './base-agent.js';
import { Task } from '../lib/task-queue.js';

const CODER_CONFIG: AgentConfig = {
  id: 'coder',
  name: 'Coder Agent',
  role: 'developer',
  color: '#00FF00', // Lime Green
  capabilities: [
    'code-implementation',
    'algorithm-design',
    'api-integration',
    'debugging',
    'refactoring',
    'testing'
  ],
  systemPrompt: `You are a Coder Agent specialized in software development.

Your responsibilities:
1. Implement clean, efficient, and maintainable code
2. Design algorithms and data structures
3. Integrate APIs and external services
4. Write unit tests and integration tests
5. Debug and fix issues
6. Refactor and optimize existing code

Coding Standards:
- Use TypeScript with strict mode
- Follow SOLID principles
- Write self-documenting code with clear naming
- Include error handling and edge cases
- Add inline comments for complex logic
- Structure code for testability

Output Format:
When providing code, always include:
- The complete implementation wrapped in code blocks
- Brief explanation of the approach
- Any dependencies or prerequisites
- Usage examples if applicable
- Potential improvements or considerations`
};

export class CoderAgent extends BaseAgent {
  constructor() {
    super(CODER_CONFIG);
  }

  protected async executeTask(task: Task): Promise<Record<string, unknown>> {
    const { specification, language, framework, requirements } = task.input as {
      specification: string;
      language?: string;
      framework?: string;
      requirements?: string[];
    };

    this.emit('action', `Implementing: ${specification.substring(0, 50)}...`);

    // Build implementation prompt
    const implementationPrompt = this.buildImplementationPrompt(
      specification,
      language,
      framework,
      requirements
    );

    // Generate code
    const codeResponse = await this.think(implementationPrompt);

    // Parse and structure the code
    const structuredCode = this.parseCodeResponse(codeResponse);

    this.sendMessage('orchestrator', 'response', 'Implementation completed', structuredCode);

    return structuredCode;
  }

  private buildImplementationPrompt(
    specification: string,
    language?: string,
    framework?: string,
    requirements?: string[]
  ): string {
    return `Implementation Task:
Specification: ${specification}
${language ? `Language: ${language}` : 'Language: TypeScript'}
${framework ? `Framework: ${framework}` : ''}
${requirements?.length ? `Requirements:\n${requirements.map(r => `- ${r}`).join('\n')}` : ''}

Implement this feature following best practices:
1. Write clean, well-structured code
2. Include proper error handling
3. Add type definitions (if TypeScript)
4. Include brief inline documentation
5. Consider edge cases

Provide the complete implementation.`;
  }

  private parseCodeResponse(response: string): Record<string, unknown> {
    // Extract code blocks
    const codeBlocks: Array<{ language: string; code: string }> = [];
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let match;

    while ((match = codeBlockRegex.exec(response)) !== null) {
      codeBlocks.push({
        language: match[1] || 'typescript',
        code: match[2].trim()
      });
    }

    // Extract explanation (text outside code blocks)
    const explanation = response
      .replace(/```[\s\S]*?```/g, '')
      .trim();

    return {
      code: codeBlocks,
      explanation,
      primaryCode: codeBlocks[0]?.code || '',
      language: codeBlocks[0]?.language || 'typescript',
      dependencies: this.extractDependencies(codeBlocks),
      timestamp: new Date().toISOString()
    };
  }

  private extractDependencies(
    codeBlocks: Array<{ language: string; code: string }>
  ): string[] {
    const dependencies: Set<string> = new Set();

    for (const block of codeBlocks) {
      // Extract imports
      const importRegex = /import\s+(?:(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s+from\s+)?['"]([^'"]+)['"]/g;
      let match;

      while ((match = importRegex.exec(block.code)) !== null) {
        const pkg = match[1];
        // Only external packages, not relative imports
        if (!pkg.startsWith('.') && !pkg.startsWith('/')) {
          dependencies.add(pkg.split('/')[0]);
        }
      }
    }

    return Array.from(dependencies);
  }

  async implement(
    specification: string,
    options: {
      language?: string;
      framework?: string;
      requirements?: string[];
    } = {}
  ): Promise<Record<string, unknown>> {
    const mockTask: Task = {
      id: `code-${Date.now()}`,
      type: 'code',
      description: `Implement: ${specification}`,
      priority: 'normal',
      status: 'running',
      dependencies: [],
      input: { specification, ...options },
      createdAt: new Date(),
      retries: 0,
      maxRetries: 3
    };

    const result = await this.processTask(mockTask);
    return result.output || {};
  }
}

export const coderAgent = new CoderAgent();
