/**
 * Researcher Agent
 * Specializes in research, analysis, and information gathering
 */
import { BaseAgent } from './base-agent.js';
import { Task } from '../lib/task-queue.js';
export declare class ResearcherAgent extends BaseAgent {
    constructor();
    protected executeTask(task: Task): Promise<Record<string, unknown>>;
    private buildResearchPrompt;
    private parseFindings;
    researchTopic(topic: string, options?: {
        scope?: string;
        depth?: 'shallow' | 'medium' | 'deep';
    }): Promise<Record<string, unknown>>;
}
export declare const researcherAgent: ResearcherAgent;
//# sourceMappingURL=researcher.d.ts.map