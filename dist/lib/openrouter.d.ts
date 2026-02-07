/**
 * OpenRouter API Integration
 * Handles AI model calls with fallbacks and rate limiting
 */
export interface Message {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
export interface CompletionOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
}
export interface CompletionResponse {
    content: string;
    model: string;
    usage: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}
export declare class OpenRouterClient {
    private apiKey;
    private baseUrl;
    private models;
    constructor(apiKey?: string, models?: string[]);
    complete(messages: Message[], options?: CompletionOptions): Promise<CompletionResponse>;
    completeWithFallback(messages: Message[], options?: CompletionOptions): Promise<CompletionResponse>;
    private simulateDelay;
    private generateMockResponse;
    private generateResearchResponse;
    private generateCodeResponse;
    private generateReviewResponse;
    private generateDocResponse;
    private generateGenericResponse;
}
export declare const openrouter: OpenRouterClient;
//# sourceMappingURL=openrouter.d.ts.map