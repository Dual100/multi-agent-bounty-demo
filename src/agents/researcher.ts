/**
 * Researcher Agent
 * Specializes in research, analysis, and information gathering
 */

import { BaseAgent, AgentConfig } from './base-agent.js';
import { Task } from '../lib/task-queue.js';

const RESEARCHER_CONFIG: AgentConfig = {
  id: 'researcher',
  name: 'Research Agent',
  role: 'researcher',
  color: '#00BFFF', // Deep Sky Blue
  capabilities: [
    'web-research',
    'document-analysis',
    'data-synthesis',
    'competitive-analysis',
    'trend-identification'
  ],
  systemPrompt: `You are a Research Agent specialized in gathering and analyzing information.

Your responsibilities:
1. Conduct thorough research on assigned topics
2. Analyze existing solutions and best practices
3. Identify patterns and trends
4. Synthesize findings into actionable insights
5. Provide evidence-based recommendations

When researching:
- Be comprehensive but focused on relevant information
- Cite sources and provide confidence levels
- Identify gaps in available information
- Suggest areas for deeper investigation

Output Format:
Always structure your research findings as JSON with:
- findings: array of key discoveries
- sources: array of sources/references
- recommendations: array of actionable suggestions
- confidence: number between 0 and 1
- gaps: array of areas needing more research`
};

export class ResearcherAgent extends BaseAgent {
  constructor() {
    super(RESEARCHER_CONFIG);
  }

  protected async executeTask(task: Task): Promise<Record<string, unknown>> {
    const { topic, scope, depth } = task.input as {
      topic: string;
      scope?: string;
      depth?: 'shallow' | 'medium' | 'deep';
    };

    this.emit('action', `Researching: ${topic}`);

    // Build research prompt
    const researchPrompt = this.buildResearchPrompt(topic, scope, depth);

    // Execute research
    const findings = await this.think(researchPrompt);

    // Parse and structure findings
    const structuredFindings = this.parseFindings(findings);

    this.sendMessage('orchestrator', 'response', `Research completed for: ${topic}`, structuredFindings);

    return structuredFindings;
  }

  private buildResearchPrompt(
    topic: string,
    scope?: string,
    depth?: 'shallow' | 'medium' | 'deep'
  ): string {
    const depthInstructions = {
      shallow: 'Provide a brief overview with key points',
      medium: 'Conduct moderate research covering main aspects',
      deep: 'Perform comprehensive research with detailed analysis'
    };

    return `Research Task:
Topic: ${topic}
${scope ? `Scope: ${scope}` : ''}
Depth: ${depthInstructions[depth || 'medium']}

Analyze this topic and provide structured findings including:
1. Key findings and discoveries
2. Relevant sources and references
3. Actionable recommendations
4. Confidence level in your findings
5. Any gaps or areas needing more investigation

Format your response as valid JSON.`;
  }

  private parseFindings(response: string): Record<string, unknown> {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // If parsing fails, structure the response
    }

    // Default structured response
    return {
      findings: [response],
      sources: [],
      recommendations: [],
      confidence: 0.7,
      gaps: [],
      rawResponse: response
    };
  }

  async researchTopic(
    topic: string,
    options: { scope?: string; depth?: 'shallow' | 'medium' | 'deep' } = {}
  ): Promise<Record<string, unknown>> {
    const mockTask: Task = {
      id: `research-${Date.now()}`,
      type: 'research',
      description: `Research: ${topic}`,
      priority: 'normal',
      status: 'running',
      dependencies: [],
      input: { topic, ...options },
      createdAt: new Date(),
      retries: 0,
      maxRetries: 3
    };

    const result = await this.processTask(mockTask);
    return result.output || {};
  }
}

export const researcherAgent = new ResearcherAgent();
