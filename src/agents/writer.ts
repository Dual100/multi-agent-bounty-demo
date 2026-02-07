/**
 * Writer Agent
 * Specializes in documentation, technical writing, and content creation
 */

import { BaseAgent, AgentConfig } from './base-agent.js';
import { Task } from '../lib/task-queue.js';

const WRITER_CONFIG: AgentConfig = {
  id: 'writer',
  name: 'Writer Agent',
  role: 'technical-writer',
  color: '#FF69B4', // Hot Pink
  capabilities: [
    'documentation',
    'api-docs',
    'tutorials',
    'readme-creation',
    'technical-articles',
    'changelog-generation'
  ],
  systemPrompt: `You are a Writer Agent specialized in technical documentation.

Your responsibilities:
1. Write clear, comprehensive documentation
2. Create API documentation and references
3. Write tutorials and guides
4. Generate READMEs and project documentation
5. Create changelog entries
6. Write technical articles and explanations

Writing Standards:
- Use clear, concise language
- Structure content with proper headings
- Include code examples where relevant
- Target appropriate technical audience
- Use consistent formatting (Markdown)
- Include practical examples

Output Format:
For documentation, provide:
- Well-structured Markdown content
- Clear headings and sections
- Code examples in proper blocks
- Links and references where appropriate
- Tables for structured data
- Clear instructions and explanations`
};

export interface DocumentationOutput {
  title: string;
  content: string;
  sections: string[];
  format: 'markdown' | 'rst' | 'html';
  metadata: {
    author: string;
    createdAt: string;
    wordCount: number;
    readingTime: string;
  };
  [key: string]: unknown;
}

export class WriterAgent extends BaseAgent {
  constructor() {
    super(WRITER_CONFIG);
  }

  protected async executeTask(task: Task): Promise<Record<string, unknown>> {
    const { topic, type, context, audience, codeExamples } = task.input as {
      topic: string;
      type: 'readme' | 'api-doc' | 'tutorial' | 'article' | 'changelog';
      context?: string;
      audience?: 'beginner' | 'intermediate' | 'advanced';
      codeExamples?: string[];
    };

    this.emit('action', `Writing ${type}: ${topic}`);

    // Build writing prompt
    const writingPrompt = this.buildWritingPrompt(topic, type, context, audience, codeExamples);

    // Generate documentation
    const docResponse = await this.think(writingPrompt);

    // Structure the output
    const documentation = this.structureDocumentation(topic, docResponse, type);

    this.sendMessage('orchestrator', 'response', `Documentation completed: ${topic}`, documentation);

    return documentation;
  }

  private buildWritingPrompt(
    topic: string,
    type: string,
    context?: string,
    audience?: string,
    codeExamples?: string[]
  ): string {
    const audienceGuidance = {
      beginner: 'Assume no prior knowledge, explain concepts thoroughly',
      intermediate: 'Assume basic understanding, focus on implementation details',
      advanced: 'Focus on advanced patterns, optimizations, and edge cases'
    };

    return `Documentation Task:
Topic: ${topic}
Type: ${type}
${context ? `Context: ${context}` : ''}
Target Audience: ${audienceGuidance[audience as keyof typeof audienceGuidance] || audienceGuidance.intermediate}

${codeExamples?.length ? `Related Code Examples:\n${codeExamples.map(c => '```\n' + c + '\n```').join('\n')}` : ''}

Write comprehensive ${type} documentation for this topic:
1. Use clear, well-structured Markdown
2. Include relevant code examples
3. Add practical usage instructions
4. Cover common use cases and edge cases
5. Be thorough but concise

Generate the complete documentation.`;
  }

  private structureDocumentation(
    topic: string,
    content: string,
    type: string
  ): DocumentationOutput {
    // Extract sections from the content
    const sectionRegex = /^#{1,3}\s+(.+)$/gm;
    const sections: string[] = [];
    let match;

    while ((match = sectionRegex.exec(content)) !== null) {
      sections.push(match[1]);
    }

    // Calculate word count and reading time
    const wordCount = content.split(/\s+/).length;
    const readingTime = `${Math.ceil(wordCount / 200)} min read`;

    return {
      title: topic,
      content,
      sections,
      format: 'markdown',
      metadata: {
        author: 'Writer Agent',
        createdAt: new Date().toISOString(),
        wordCount,
        readingTime
      }
    };
  }

  async writeDocumentation(
    topic: string,
    options: {
      type?: 'readme' | 'api-doc' | 'tutorial' | 'article' | 'changelog';
      context?: string;
      audience?: 'beginner' | 'intermediate' | 'advanced';
      codeExamples?: string[];
    } = {}
  ): Promise<DocumentationOutput> {
    const mockTask: Task = {
      id: `doc-${Date.now()}`,
      type: 'documentation',
      description: `Write documentation: ${topic}`,
      priority: 'normal',
      status: 'running',
      dependencies: [],
      input: { topic, type: options.type || 'readme', ...options },
      createdAt: new Date(),
      retries: 0,
      maxRetries: 3
    };

    const result = await this.processTask(mockTask);
    return result.output as unknown as DocumentationOutput;
  }

  async generateChangelog(
    changes: Array<{ type: string; description: string }>,
    version: string
  ): Promise<string> {
    const changesByType = changes.reduce((acc, change) => {
      if (!acc[change.type]) acc[change.type] = [];
      acc[change.type].push(change.description);
      return acc;
    }, {} as Record<string, string[]>);

    const sections = Object.entries(changesByType)
      .map(([type, items]) => `### ${type}\n${items.map(i => `- ${i}`).join('\n')}`)
      .join('\n\n');

    return `## [${version}] - ${new Date().toISOString().split('T')[0]}\n\n${sections}`;
  }
}

export const writerAgent = new WriterAgent();
