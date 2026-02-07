/**
 * Orchestrator Agent
 * Main coordinator that claims bounties, delegates subtasks, and aggregates results
 */
import { EventEmitter } from 'eventemitter3';
import { BaseAgent } from './agents/base-agent.js';
import { TaskQueue, TaskResult } from './lib/task-queue.js';
import { Bounty } from './lib/bounty-api.js';
export interface Subtask {
    id: string;
    type: 'research' | 'code' | 'review' | 'documentation';
    description: string;
    assignee: string;
    dependencies: string[];
    status: 'pending' | 'in_progress' | 'completed' | 'failed';
    result?: Record<string, unknown>;
}
export interface WorkPlan {
    bountyId: string;
    subtasks: Subtask[];
    estimatedDuration: number;
    parallelizableGroups: string[][];
}
interface OrchestratorEvents {
    'bounty:claimed': (bounty: Bounty) => void;
    'plan:created': (plan: WorkPlan) => void;
    'subtask:delegated': (subtask: Subtask, agent: string) => void;
    'subtask:completed': (subtask: Subtask, result: TaskResult) => void;
    'work:aggregated': (results: Record<string, unknown>) => void;
    'bounty:submitted': (bounty: Bounty, submission: unknown) => void;
    'message:broadcast': (message: string) => void;
    'agent:communication': (from: string, to: string, message: string) => void;
    'status:update': (status: string) => void;
    'error': (error: Error) => void;
}
export declare class Orchestrator extends EventEmitter<OrchestratorEvents> {
    private config;
    private agents;
    private taskQueue;
    private bountyApi;
    private llm;
    private currentBounty;
    private workPlan;
    private subtaskResults;
    constructor();
    private registerAgent;
    private setupTaskProcessors;
    private setupEventHandlers;
    private findSubtaskByTaskId;
    private handleAgentMessage;
    claimBounty(bountyId: string): Promise<boolean>;
    analyzeBounty(): Promise<WorkPlan>;
    private identifyParallelGroups;
    delegateTasks(): Promise<void>;
    private buildTaskInput;
    private getPreviousCode;
    executeWorkPlan(): Promise<void>;
    aggregateResults(): Promise<Record<string, unknown>>;
    private generateSummary;
    private collectArtifacts;
    submitWork(): Promise<void>;
    completeBounty(bountyId: string): Promise<void>;
    getAgents(): Map<string, BaseAgent>;
    getCurrentBounty(): Bounty | null;
    getWorkPlan(): WorkPlan | null;
    getTaskQueue(): TaskQueue;
}
export declare const orchestrator: Orchestrator;
export {};
//# sourceMappingURL=orchestrator.d.ts.map