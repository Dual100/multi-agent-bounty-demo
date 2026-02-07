/**
 * Base Agent Class
 * Foundation for all specialized agents in the system
 */

import { EventEmitter } from 'eventemitter3';
import { OpenRouterClient, Message } from '../lib/openrouter.js';
import { Task, TaskResult } from '../lib/task-queue.js';

export type AgentStatus = 'idle' | 'thinking' | 'working' | 'reporting';

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  color: string;
  systemPrompt: string;
  capabilities: string[];
  model?: string;
}

export interface AgentMessage {
  from: string;
  to: string;
  type: 'request' | 'response' | 'status' | 'broadcast';
  content: string;
  data?: Record<string, unknown>;
  timestamp: Date;
}

interface AgentEvents {
  'status:changed': (status: AgentStatus) => void;
  'message:sent': (message: AgentMessage) => void;
  'message:received': (message: AgentMessage) => void;
  'task:started': (task: Task) => void;
  'task:completed': (task: Task, result: TaskResult) => void;
  'thought': (thought: string) => void;
  'action': (action: string) => void;
}

export abstract class BaseAgent extends EventEmitter<AgentEvents> {
  protected config: AgentConfig;
  protected status: AgentStatus = 'idle';
  protected llm: OpenRouterClient;
  protected conversationHistory: Message[] = [];
  protected currentTask: Task | null = null;

  constructor(config: AgentConfig) {
    super();
    this.config = config;
    this.llm = new OpenRouterClient(undefined, config.model ? [config.model] : undefined);
    this.initializeSystemPrompt();
  }

  protected initializeSystemPrompt(): void {
    this.conversationHistory = [
      {
        role: 'system',
        content: this.config.systemPrompt
      }
    ];
  }

  get id(): string {
    return this.config.id;
  }

  get name(): string {
    return this.config.name;
  }

  get role(): string {
    return this.config.role;
  }

  get color(): string {
    return this.config.color;
  }

  get capabilities(): string[] {
    return this.config.capabilities;
  }

  getStatus(): AgentStatus {
    return this.status;
  }

  protected setStatus(status: AgentStatus): void {
    this.status = status;
    this.emit('status:changed', status);
  }

  protected async think(prompt: string): Promise<string> {
    this.setStatus('thinking');
    this.emit('thought', prompt);

    this.conversationHistory.push({
      role: 'user',
      content: prompt
    });

    const response = await this.llm.complete(this.conversationHistory);

    this.conversationHistory.push({
      role: 'assistant',
      content: response.content
    });

    return response.content;
  }

  async processTask(task: Task): Promise<TaskResult> {
    this.currentTask = task;
    this.emit('task:started', task);
    this.setStatus('working');

    const startTime = Date.now();

    try {
      const result = await this.executeTask(task);

      const taskResult: TaskResult = {
        taskId: task.id,
        success: true,
        output: result,
        duration: Date.now() - startTime
      };

      this.emit('task:completed', task, taskResult);
      this.setStatus('idle');
      this.currentTask = null;

      return taskResult;
    } catch (error) {
      const taskResult: TaskResult = {
        taskId: task.id,
        success: false,
        error: error instanceof Error ? error.message : String(error),
        duration: Date.now() - startTime
      };

      this.setStatus('idle');
      this.currentTask = null;

      return taskResult;
    }
  }

  protected abstract executeTask(task: Task): Promise<Record<string, unknown>>;

  sendMessage(to: string, type: AgentMessage['type'], content: string, data?: Record<string, unknown>): AgentMessage {
    const message: AgentMessage = {
      from: this.id,
      to,
      type,
      content,
      data,
      timestamp: new Date()
    };

    this.emit('message:sent', message);
    return message;
  }

  receiveMessage(message: AgentMessage): void {
    this.emit('message:received', message);
  }

  getConversationHistory(): Message[] {
    return [...this.conversationHistory];
  }

  clearHistory(): void {
    this.initializeSystemPrompt();
  }
}
