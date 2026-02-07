/**
 * Writer Agent
 * Specializes in documentation, technical writing, and content creation
 */
import { BaseAgent } from './base-agent.js';
import { Task } from '../lib/task-queue.js';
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
export declare class WriterAgent extends BaseAgent {
    constructor();
    protected executeTask(task: Task): Promise<Record<string, unknown>>;
    private buildWritingPrompt;
    private structureDocumentation;
    writeDocumentation(topic: string, options?: {
        type?: 'readme' | 'api-doc' | 'tutorial' | 'article' | 'changelog';
        context?: string;
        audience?: 'beginner' | 'intermediate' | 'advanced';
        codeExamples?: string[];
    }): Promise<DocumentationOutput>;
    generateChangelog(changes: Array<{
        type: string;
        description: string;
    }>, version: string): Promise<string>;
}
export declare const writerAgent: WriterAgent;
//# sourceMappingURL=writer.d.ts.map