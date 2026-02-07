/**
 * Task Queue System
 * Manages task distribution, priority, dependencies, and parallel execution
 */

import { EventEmitter } from 'eventemitter3';
import { v4 as uuidv4 } from 'uuid';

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

const PRIORITY_WEIGHTS: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1
};

export class TaskQueue extends EventEmitter<TaskQueueEvents> {
  private tasks: Map<string, Task> = new Map();
  private queue: string[] = [];
  private running: Set<string> = new Set();
  private maxConcurrent: number;
  private processors: Map<string, (task: Task) => Promise<TaskResult>>;

  constructor(maxConcurrent: number = 4) {
    super();
    this.maxConcurrent = maxConcurrent;
    this.processors = new Map();
  }

  registerProcessor(
    taskType: string,
    processor: (task: Task) => Promise<TaskResult>
  ): void {
    this.processors.set(taskType, processor);
  }

  createTask(
    type: string,
    description: string,
    input: Record<string, unknown>,
    options: {
      priority?: TaskPriority;
      dependencies?: string[];
      assignee?: string;
      maxRetries?: number;
    } = {}
  ): Task {
    const task: Task = {
      id: uuidv4(),
      type,
      description,
      priority: options.priority || 'normal',
      status: 'pending',
      assignee: options.assignee,
      dependencies: options.dependencies || [],
      input,
      createdAt: new Date(),
      retries: 0,
      maxRetries: options.maxRetries ?? 3
    };

    this.tasks.set(task.id, task);
    this.emit('task:created', task);

    // Check if task can be queued immediately
    if (this.canQueue(task)) {
      this.enqueue(task.id);
    }

    return task;
  }

  private canQueue(task: Task): boolean {
    if (task.dependencies.length === 0) return true;

    return task.dependencies.every(depId => {
      const depTask = this.tasks.get(depId);
      return depTask?.status === 'completed';
    });
  }

  private enqueue(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.status = 'queued';

    // Insert based on priority
    const insertIndex = this.queue.findIndex(id => {
      const queuedTask = this.tasks.get(id);
      if (!queuedTask) return false;
      return PRIORITY_WEIGHTS[task.priority] > PRIORITY_WEIGHTS[queuedTask.priority];
    });

    if (insertIndex === -1) {
      this.queue.push(taskId);
    } else {
      this.queue.splice(insertIndex, 0, taskId);
    }

    this.processNext();
  }

  private async processNext(): Promise<void> {
    if (this.running.size >= this.maxConcurrent) return;
    if (this.queue.length === 0) {
      if (this.running.size === 0) {
        this.emit('queue:empty');
      }
      return;
    }

    const taskId = this.queue.shift()!;
    const task = this.tasks.get(taskId);
    if (!task) return;

    const processor = this.processors.get(task.type);
    if (!processor) {
      task.status = 'failed';
      task.error = `No processor registered for task type: ${task.type}`;
      this.emit('task:failed', task, task.error);
      this.checkDependents(taskId);
      return;
    }

    this.running.add(taskId);
    task.status = 'running';
    task.startedAt = new Date();
    this.emit('task:started', task);

    try {
      const result = await processor(task);

      if (result.success) {
        task.status = 'completed';
        task.output = result.output;
        task.completedAt = new Date();
        this.emit('task:completed', task, result);
      } else {
        throw new Error(result.error || 'Task failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      if (task.retries < task.maxRetries) {
        task.retries++;
        task.status = 'pending';
        this.emit('task:retrying', task, task.retries);
        this.enqueue(taskId);
      } else {
        task.status = 'failed';
        task.error = errorMessage;
        task.completedAt = new Date();
        this.emit('task:failed', task, errorMessage);
      }
    } finally {
      this.running.delete(taskId);
      this.checkDependents(taskId);
      this.processNext();
    }
  }

  private checkDependents(completedTaskId: string): void {
    for (const task of this.tasks.values()) {
      if (
        task.status === 'pending' &&
        task.dependencies.includes(completedTaskId) &&
        this.canQueue(task)
      ) {
        this.enqueue(task.id);
      }
    }
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return Array.from(this.tasks.values()).filter(t => t.status === status);
  }

  getTasksByAssignee(assignee: string): Task[] {
    return Array.from(this.tasks.values()).filter(t => t.assignee === assignee);
  }

  getQueueStats(): {
    total: number;
    pending: number;
    queued: number;
    running: number;
    completed: number;
    failed: number;
  } {
    const tasks = Array.from(this.tasks.values());
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      queued: tasks.filter(t => t.status === 'queued').length,
      running: tasks.filter(t => t.status === 'running').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length
    };
  }

  async waitForCompletion(): Promise<void> {
    return new Promise(resolve => {
      const check = () => {
        const stats = this.getQueueStats();
        if (stats.pending === 0 && stats.queued === 0 && stats.running === 0) {
          resolve();
        } else {
          setTimeout(check, 100);
        }
      };
      check();
    });
  }

  cancelTask(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task || task.status === 'completed' || task.status === 'failed') {
      return false;
    }

    if (task.status === 'queued') {
      const index = this.queue.indexOf(taskId);
      if (index !== -1) {
        this.queue.splice(index, 1);
      }
    }

    task.status = 'cancelled';
    return true;
  }

  clear(): void {
    this.tasks.clear();
    this.queue = [];
    this.running.clear();
  }
}

export const taskQueue = new TaskQueue();
