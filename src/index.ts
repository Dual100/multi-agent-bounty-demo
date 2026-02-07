/**
 * Multi-Agent Bounty Collaboration System
 * Main entry point and exports
 */

// Core orchestrator
export { Orchestrator, orchestrator } from './orchestrator.js';
export type { Subtask, WorkPlan } from './orchestrator.js';

// Agents
export { BaseAgent } from './agents/base-agent.js';
export type { AgentConfig, AgentMessage, AgentStatus } from './agents/base-agent.js';

export { ResearcherAgent, researcherAgent } from './agents/researcher.js';
export { CoderAgent, coderAgent } from './agents/coder.js';
export { ReviewerAgent, reviewerAgent } from './agents/reviewer.js';
export type { ReviewComment, ReviewResult } from './agents/reviewer.js';
export { WriterAgent, writerAgent } from './agents/writer.js';
export type { DocumentationOutput } from './agents/writer.js';

// Libraries
export { OpenRouterClient, openrouter } from './lib/openrouter.js';
export type { Message, CompletionOptions, CompletionResponse } from './lib/openrouter.js';

export { BountyAPI, bountyApi } from './lib/bounty-api.js';
export type { Bounty, BountyStatus, Submission, Artifact, BountyFilter } from './lib/bounty-api.js';

export { TaskQueue, taskQueue } from './lib/task-queue.js';
export type { Task, TaskStatus, TaskPriority, TaskResult } from './lib/task-queue.js';

// Visualization
export { Visualizer, createVisualizer } from './visualizer.js';
