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
export declare abstract class BaseAgent extends EventEmitter<AgentEvents> {
    protected config: AgentConfig;
    protected status: AgentStatus;
    protected llm: OpenRouterClient;
    protected conversationHistory: Message[];
    protected currentTask: Task | null;
    constructor(config: AgentConfig);
    protected initializeSystemPrompt(): void;
    get id(): string;
    get name(): string;
    get role(): string;
    get color(): string;
    get capabilities(): string[];
    getStatus(): AgentStatus;
    protected setStatus(status: AgentStatus): void;
    protected think(prompt: string): Promise<string>;
    processTask(task: Task): Promise<TaskResult>;
    protected abstract executeTask(task: Task): Promise<Record<string, unknown>>;
    sendMessage(to: string, type: AgentMessage['type'], content: string, data?: Record<string, unknown>): AgentMessage;
    receiveMessage(message: AgentMessage): void;
    getConversationHistory(): Message[];
    clearHistory(): void;
}
export {};
//# sourceMappingURL=base-agent.d.ts.map