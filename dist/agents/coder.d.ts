/**
 * Coder Agent
 * Specializes in code implementation and technical solutions
 */
import { BaseAgent } from './base-agent.js';
import { Task } from '../lib/task-queue.js';
export declare class CoderAgent extends BaseAgent {
    constructor();
    protected executeTask(task: Task): Promise<Record<string, unknown>>;
    private buildImplementationPrompt;
    private parseCodeResponse;
    private extractDependencies;
    implement(specification: string, options?: {
        language?: string;
        framework?: string;
        requirements?: string[];
    }): Promise<Record<string, unknown>>;
}
export declare const coderAgent: CoderAgent;
//# sourceMappingURL=coder.d.ts.map