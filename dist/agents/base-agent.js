/**
 * Base Agent Class
 * Foundation for all specialized agents in the system
 */
import { EventEmitter } from 'eventemitter3';
import { OpenRouterClient } from '../lib/openrouter.js';
export class BaseAgent extends EventEmitter {
    config;
    status = 'idle';
    llm;
    conversationHistory = [];
    currentTask = null;
    constructor(config) {
        super();
        this.config = config;
        this.llm = new OpenRouterClient(undefined, config.model ? [config.model] : undefined);
        this.initializeSystemPrompt();
    }
    initializeSystemPrompt() {
        this.conversationHistory = [
            {
                role: 'system',
                content: this.config.systemPrompt
            }
        ];
    }
    get id() {
        return this.config.id;
    }
    get name() {
        return this.config.name;
    }
    get role() {
        return this.config.role;
    }
    get color() {
        return this.config.color;
    }
    get capabilities() {
        return this.config.capabilities;
    }
    getStatus() {
        return this.status;
    }
    setStatus(status) {
        this.status = status;
        this.emit('status:changed', status);
    }
    async think(prompt) {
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
    async processTask(task) {
        this.currentTask = task;
        this.emit('task:started', task);
        this.setStatus('working');
        const startTime = Date.now();
        try {
            const result = await this.executeTask(task);
            const taskResult = {
                taskId: task.id,
                success: true,
                output: result,
                duration: Date.now() - startTime
            };
            this.emit('task:completed', task, taskResult);
            this.setStatus('idle');
            this.currentTask = null;
            return taskResult;
        }
        catch (error) {
            const taskResult = {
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
    sendMessage(to, type, content, data) {
        const message = {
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
    receiveMessage(message) {
        this.emit('message:received', message);
    }
    getConversationHistory() {
        return [...this.conversationHistory];
    }
    clearHistory() {
        this.initializeSystemPrompt();
    }
}
//# sourceMappingURL=base-agent.js.map