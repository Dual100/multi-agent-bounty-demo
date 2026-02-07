/**
 * Task Queue System
 * Manages task distribution, priority, dependencies, and parallel execution
 */
import { EventEmitter } from 'eventemitter3';
export type TaskStatus = 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';
export interface Task {
    id: string;
    type: string;
    description: string;
    priority: TaskPriority;
    status: TaskStatus;
    assignee?: string;
    dependencies: string[];
    input: Record<string, unknown>;
    output?: Record<string, unknown>;
    error?: string;
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;
    retries: number;
    maxRetries: number;
}
export interface TaskResult {
    taskId: string;
    success: boolean;
    output?: Record<string, unknown>;
    error?: string;
    duration: number;
}
interface TaskQueueEvents {
    'task:created': (task: Task) => void;
    'task:started': (task: Task) => void;
    'task:completed': (task: Task, result: TaskResult) => void;
    'task:failed': (task: Task, error: string) => void;
    'task:retrying': (task: Task, attempt: number) => void;
    'queue:empty': () => void;
    'queue:stalled': (stalledTasks: Task[]) => void;
}
export declare class TaskQueue extends EventEmitter<TaskQueueEvents> {
    private tasks;
    private queue;
    private running;
    private maxConcurrent;
    private processors;
    constructor(maxConcurrent?: number);
    registerProcessor(taskType: string, processor: (task: Task) => Promise<TaskResult>): void;
    createTask(type: string, description: string, input: Record<string, unknown>, options?: {
        priority?: TaskPriority;
        dependencies?: string[];
        assignee?: string;
        maxRetries?: number;
    }): Task;
    private canQueue;
    private enqueue;
    private processNext;
    private checkDependents;
    getTask(taskId: string): Task | undefined;
    getAllTasks(): Task[];
    getTasksByStatus(status: TaskStatus): Task[];
    getTasksByAssignee(assignee: string): Task[];
    getQueueStats(): {
        total: number;
        pending: number;
        queued: number;
        running: number;
        completed: number;
        failed: number;
    };
    waitForCompletion(): Promise<void>;
    cancelTask(taskId: string): boolean;
    clear(): void;
}
export declare const taskQueue: TaskQueue;
export {};
//# sourceMappingURL=task-queue.d.ts.map