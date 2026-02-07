/**
 * Terminal Visualizer
 * Beautiful terminal visualization of multi-agent collaboration
 */
import { Orchestrator, Subtask, WorkPlan } from './orchestrator.js';
import { Bounty } from './lib/bounty-api.js';
import { TaskResult } from './lib/task-queue.js';
export declare class Visualizer {
    private orchestrator;
    private spinner;
    private startTime;
    private messageCount;
    constructor(orchestrator: Orchestrator);
    private setupEventListeners;
    displayHeader(): void;
    displayAgentRoster(): void;
    startTimer(): void;
    private getElapsedTime;
    private logStatus;
    displayBountyClaimed(bounty: Bounty): void;
    displayWorkPlan(plan: WorkPlan): void;
    displayDelegation(subtask: Subtask, agent: string): void;
    displayAgentMessage(from: string, to: string, message: string): void;
    displaySubtaskComplete(subtask: Subtask, result: TaskResult): void;
    displayAggregatedResults(results: Record<string, unknown>): void;
    displaySubmission(bounty: Bounty, submission: unknown): void;
    displayError(error: Error): void;
    displaySummary(): void;
    displayProgressBar(current: number, total: number, label: string): void;
    startSpinner(text: string): void;
    stopSpinner(text?: string, success?: boolean): void;
    displayFooter(): void;
}
export declare function createVisualizer(orchestrator: Orchestrator): Visualizer;
//# sourceMappingURL=visualizer.d.ts.map