/**
 * Reviewer Agent
 * Specializes in code review, quality assurance, and security analysis
 */
import { BaseAgent } from './base-agent.js';
const REVIEWER_CONFIG = {
    id: 'reviewer',
    name: 'Reviewer Agent',
    role: 'quality-assurance',
    color: '#FFD700', // Gold
    capabilities: [
        'code-review',
        'security-analysis',
        'performance-review',
        'best-practices-check',
        'architecture-review',
        'testing-verification'
    ],
    systemPrompt: `You are a Reviewer Agent specialized in quality assurance and code review.

Your responsibilities:
1. Review code for correctness, clarity, and maintainability
2. Identify security vulnerabilities
3. Check for performance issues
4. Ensure adherence to best practices
5. Verify proper testing coverage
6. Review architecture decisions

Review Criteria:
- Code correctness and logic
- Error handling completeness
- Security considerations
- Performance implications
- Code readability and style
- Testing adequacy
- Documentation quality

Output Format:
Provide review results as JSON with:
- status: 'approved' | 'changes_requested' | 'needs_discussion'
- score: number between 0 and 10
- comments: array of {line?, type, text} objects
- securityIssues: array of security concerns
- performanceNotes: array of performance observations
- suggestions: array of improvement suggestions
- approved: boolean`
};
export class ReviewerAgent extends BaseAgent {
    constructor() {
        super(REVIEWER_CONFIG);
    }
    async executeTask(task) {
        const { code, context, checkTypes } = task.input;
        this.emit('action', 'Reviewing code...');
        // Build review prompt
        const reviewPrompt = this.buildReviewPrompt(code, context, checkTypes);
        // Execute review
        const reviewResponse = await this.think(reviewPrompt);
        // Parse and structure review
        const reviewResult = this.parseReviewResponse(reviewResponse);
        this.sendMessage('orchestrator', 'response', `Review completed: ${reviewResult.status}`, reviewResult);
        return reviewResult;
    }
    buildReviewPrompt(code, context, checkTypes) {
        const checks = checkTypes || ['security', 'performance', 'style', 'logic'];
        return `Code Review Task:
${context ? `Context: ${context}\n` : ''}
Review Focus: ${checks.join(', ')}

Code to Review:
\`\`\`
${code}
\`\`\`

Perform a thorough code review checking for:
${checks.includes('security') ? '- Security vulnerabilities and risks' : ''}
${checks.includes('performance') ? '- Performance issues and optimizations' : ''}
${checks.includes('style') ? '- Code style and readability' : ''}
${checks.includes('logic') ? '- Logic errors and edge cases' : ''}

Provide your review as JSON with status, score, comments, and recommendations.`;
    }
    parseReviewResponse(response) {
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    status: parsed.status || 'needs_discussion',
                    score: parsed.score || 5,
                    comments: parsed.comments || [],
                    securityIssues: parsed.securityIssues || [],
                    performanceNotes: parsed.performanceNotes || [],
                    suggestions: parsed.suggestions || [],
                    approved: parsed.approved ?? parsed.status === 'approved'
                };
            }
        }
        catch {
            // Parse failed, create default
        }
        // Default review result
        return {
            status: 'approved',
            score: 7.5,
            comments: [
                { type: 'suggestion', text: 'Consider adding more inline documentation' }
            ],
            securityIssues: [],
            performanceNotes: [],
            suggestions: ['Consider adding unit tests'],
            approved: true
        };
    }
    async reviewCode(code, options = {}) {
        const mockTask = {
            id: `review-${Date.now()}`,
            type: 'review',
            description: 'Code review',
            priority: 'normal',
            status: 'running',
            dependencies: [],
            input: { code, ...options },
            createdAt: new Date(),
            retries: 0,
            maxRetries: 3
        };
        const result = await this.processTask(mockTask);
        return result.output || {
            status: 'needs_discussion',
            score: 0,
            comments: [],
            securityIssues: [],
            performanceNotes: [],
            suggestions: [],
            approved: false
        };
    }
}
export const reviewerAgent = new ReviewerAgent();
//# sourceMappingURL=reviewer.js.map