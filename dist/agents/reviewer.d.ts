/**
 * Reviewer Agent
 * Specializes in code review, quality assurance, and security analysis
 */
import { BaseAgent } from './base-agent.js';
import { Task } from '../lib/task-queue.js';
export interface ReviewComment {
    line?: number;
    type: 'error' | 'warning' | 'suggestion' | 'praise' | 'question';
    text: string;
    category?: string;
}
export interface ReviewResult {
    status: 'approved' | 'changes_requested' | 'needs_discussion';
    score: number;
    comments: ReviewComment[];
    securityIssues: string[];
    performanceNotes: string[];
    suggestions: string[];
    approved: boolean;
    [key: string]: unknown;
}
export declare class ReviewerAgent extends BaseAgent {
    constructor();
    protected executeTask(task: Task): Promise<Record<string, unknown>>;
    private buildReviewPrompt;
    private parseReviewResponse;
    reviewCode(code: string, options?: {
        context?: string;
        checkTypes?: ('security' | 'performance' | 'style' | 'logic')[];
    }): Promise<ReviewResult>;
}
export declare const reviewerAgent: ReviewerAgent;
//# sourceMappingURL=reviewer.d.ts.map