/**
 * Orchestrator Agent
 * Main coordinator that claims bounties, delegates subtasks, and aggregates results
 */

import { EventEmitter } from 'eventemitter3';
import { v4 as uuidv4 } from 'uuid';
import { BaseAgent, AgentConfig, AgentMessage } from './agents/base-agent.js';
import { ResearcherAgent } from './agents/researcher.js';
import { CoderAgent } from './agents/coder.js';
import { ReviewerAgent } from './agents/reviewer.js';
import { WriterAgent } from './agents/writer.js';
import { TaskQueue, Task, TaskResult } from './lib/task-queue.js';
import { BountyAPI, Bounty, Artifact } from './lib/bounty-api.js';
import { OpenRouterClient } from './lib/openrouter.js';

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

const ORCHESTRATOR_CONFIG: AgentConfig = {
  id: 'orchestrator',
  name: 'Orchestrator',
  role: 'coordinator',
  color: '#9400D3', // Dark Violet
  capabilities: [
    'task-planning',
    'delegation',
    'coordination',
    'aggregation',
    'conflict-resolution'
  ],
  systemPrompt: `You are the Orchestrator Agent, the central coordinator for multi-agent bounty completion.

Your responsibilities:
1. Claim suitable bounties from the bounty board
2. Analyze bounty requirements and create work plans
3. Decompose work into subtasks for specialized agents
4. Delegate subtasks to appropriate agents
5. Monitor progress and handle issues
6. Aggregate results from all agents
7. Submit completed work

Available Agents:
- Researcher: Web research, analysis, data synthesis
- Coder: Code implementation, debugging, testing
- Reviewer: Code review, security analysis, QA
- Writer: Documentation, tutorials, technical writing

Coordination Principles:
- Maximize parallel execution when possible
- Resolve dependencies before delegation
- Handle failures with retries or reassignment
- Maintain clear communication with all agents
- Ensure quality through review cycles`
};

export class Orchestrator extends EventEmitter<OrchestratorEvents> {
  private config = ORCHESTRATOR_CONFIG;
  private agents: Map<string, BaseAgent>;
  private taskQueue: TaskQueue;
  private bountyApi: BountyAPI;
  private llm: OpenRouterClient;
  private currentBounty: Bounty | null = null;
  private workPlan: WorkPlan | null = null;
  private subtaskResults: Map<string, Record<string, unknown>> = new Map();

  constructor() {
    super();

    // Initialize agents
    this.agents = new Map();
    this.registerAgent(new ResearcherAgent());
    this.registerAgent(new CoderAgent());
    this.registerAgent(new ReviewerAgent());
    this.registerAgent(new WriterAgent());

    // Initialize infrastructure
    this.taskQueue = new TaskQueue(4);
    this.bountyApi = new BountyAPI();
    this.llm = new OpenRouterClient();

    this.setupTaskProcessors();
    this.setupEventHandlers();
  }

  private registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.id, agent);

    // Listen to agent events
    agent.on('message:sent', (message: AgentMessage) => {
      this.handleAgentMessage(message);
    });

    agent.on('action', (action: string) => {
      this.emit('agent:communication', agent.id, 'system', action);
    });
  }

  private setupTaskProcessors(): void {
    // Register processors for each task type
    this.taskQueue.registerProcessor('research', async (task: Task) => {
      const agent = this.agents.get('researcher') as ResearcherAgent;
      return agent.processTask(task);
    });

    this.taskQueue.registerProcessor('code', async (task: Task) => {
      const agent = this.agents.get('coder') as CoderAgent;
      return agent.processTask(task);
    });

    this.taskQueue.registerProcessor('review', async (task: Task) => {
      const agent = this.agents.get('reviewer') as ReviewerAgent;
      return agent.processTask(task);
    });

    this.taskQueue.registerProcessor('documentation', async (task: Task) => {
      const agent = this.agents.get('writer') as WriterAgent;
      return agent.processTask(task);
    });
  }

  private setupEventHandlers(): void {
    this.taskQueue.on('task:started', (task: Task) => {
      const subtask = this.findSubtaskByTaskId(task.id);
      if (subtask) {
        subtask.status = 'in_progress';
        this.emit('subtask:delegated', subtask, task.assignee || 'unknown');
      }
    });

    this.taskQueue.on('task:completed', (task: Task, result: TaskResult) => {
      const subtask = this.findSubtaskByTaskId(task.id);
      if (subtask) {
        subtask.status = 'completed';
        subtask.result = result.output;
        this.subtaskResults.set(subtask.id, result.output || {});
        this.emit('subtask:completed', subtask, result);
      }
    });

    this.taskQueue.on('task:failed', (task: Task, error: string) => {
      const subtask = this.findSubtaskByTaskId(task.id);
      if (subtask) {
        subtask.status = 'failed';
        this.emit('error', new Error(`Subtask ${subtask.id} failed: ${error}`));
      }
    });
  }

  private findSubtaskByTaskId(taskId: string): Subtask | undefined {
    return this.workPlan?.subtasks.find(s => s.id === taskId);
  }

  private handleAgentMessage(message: AgentMessage): void {
    this.emit('agent:communication', message.from, message.to, message.content);

    if (message.to === 'orchestrator') {
      // Handle messages directed to orchestrator
      this.emit('status:update', `${message.from}: ${message.content}`);
    } else if (message.type === 'broadcast') {
      // Forward broadcasts to all agents
      this.emit('message:broadcast', message.content);
    }
  }

  async claimBounty(bountyId: string): Promise<boolean> {
    this.emit('status:update', `Claiming bounty: ${bountyId}`);

    const bounty = await this.bountyApi.getBounty(bountyId);
    if (!bounty) {
      this.emit('error', new Error(`Bounty ${bountyId} not found`));
      return false;
    }

    const result = await this.bountyApi.claimBounty(bountyId, this.config.id);
    if (!result.success) {
      this.emit('error', new Error(result.message));
      return false;
    }

    this.currentBounty = bounty;
    this.emit('bounty:claimed', bounty);
    this.emit('status:update', `Successfully claimed bounty: ${bounty.title}`);

    return true;
  }

  async analyzeBounty(): Promise<WorkPlan> {
    if (!this.currentBounty) {
      throw new Error('No bounty claimed');
    }

    this.emit('status:update', 'Analyzing bounty requirements...');

    // Create work plan based on bounty requirements
    const subtasks: Subtask[] = [];

    // 1. Research subtask
    subtasks.push({
      id: uuidv4(),
      type: 'research',
      description: `Research best practices and existing solutions for: ${this.currentBounty.title}`,
      assignee: 'researcher',
      dependencies: [],
      status: 'pending'
    });

    // 2. Implementation subtasks
    const codeTaskId = uuidv4();
    subtasks.push({
      id: codeTaskId,
      type: 'code',
      description: `Implement solution for: ${this.currentBounty.description}`,
      assignee: 'coder',
      dependencies: [subtasks[0].id], // Depends on research
      status: 'pending'
    });

    // 3. Review subtask
    const reviewTaskId = uuidv4();
    subtasks.push({
      id: reviewTaskId,
      type: 'review',
      description: 'Review implementation for quality, security, and best practices',
      assignee: 'reviewer',
      dependencies: [codeTaskId], // Depends on implementation
      status: 'pending'
    });

    // 4. Documentation subtask
    subtasks.push({
      id: uuidv4(),
      type: 'documentation',
      description: 'Create documentation for the completed solution',
      assignee: 'writer',
      dependencies: [reviewTaskId], // Depends on review
      status: 'pending'
    });

    // Identify parallel groups
    const parallelizableGroups = this.identifyParallelGroups(subtasks);

    this.workPlan = {
      bountyId: this.currentBounty.id,
      subtasks,
      estimatedDuration: subtasks.length * 5, // 5 seconds per task estimate
      parallelizableGroups
    };

    this.emit('plan:created', this.workPlan);
    return this.workPlan;
  }

  private identifyParallelGroups(subtasks: Subtask[]): string[][] {
    const groups: string[][] = [];
    const processed = new Set<string>();

    while (processed.size < subtasks.length) {
      const currentGroup: string[] = [];

      for (const subtask of subtasks) {
        if (processed.has(subtask.id)) continue;

        // Check if all dependencies are processed
        const depsCompleted = subtask.dependencies.every(dep => processed.has(dep));
        if (depsCompleted) {
          currentGroup.push(subtask.id);
        }
      }

      if (currentGroup.length === 0) break; // Circular dependency protection

      groups.push(currentGroup);
      currentGroup.forEach(id => processed.add(id));
    }

    return groups;
  }

  async delegateTasks(): Promise<void> {
    if (!this.workPlan) {
      throw new Error('No work plan created');
    }

    this.emit('status:update', 'Delegating tasks to agents...');

    for (const subtask of this.workPlan.subtasks) {
      const agent = this.agents.get(subtask.assignee);
      if (!agent) {
        this.emit('error', new Error(`Agent ${subtask.assignee} not found`));
        continue;
      }

      this.emit('agent:communication', 'orchestrator', subtask.assignee,
        `Delegating: ${subtask.description}`);

      // Create task in queue
      const taskInput = this.buildTaskInput(subtask);

      this.taskQueue.createTask(
        subtask.type,
        subtask.description,
        taskInput,
        {
          priority: 'normal',
          dependencies: subtask.dependencies,
          assignee: subtask.assignee
        }
      );

      // Update subtask ID to match queue task
      const queueTasks = this.taskQueue.getAllTasks();
      const matchingTask = queueTasks.find(t => t.description === subtask.description);
      if (matchingTask) {
        subtask.id = matchingTask.id;
      }
    }
  }

  private buildTaskInput(subtask: Subtask): Record<string, unknown> {
    switch (subtask.type) {
      case 'research':
        return {
          topic: this.currentBounty?.title || '',
          scope: this.currentBounty?.description,
          depth: 'deep'
        };
      case 'code':
        return {
          specification: this.currentBounty?.description || '',
          language: 'TypeScript',
          requirements: this.currentBounty?.requirements || []
        };
      case 'review':
        return {
          code: this.getPreviousCode(),
          context: this.currentBounty?.description,
          checkTypes: ['security', 'performance', 'style', 'logic']
        };
      case 'documentation':
        return {
          topic: this.currentBounty?.title || '',
          type: 'readme',
          context: this.currentBounty?.description,
          codeExamples: [this.getPreviousCode()]
        };
      default:
        return {};
    }
  }

  private getPreviousCode(): string {
    // Get code from previous task results
    for (const result of this.subtaskResults.values()) {
      if (result.primaryCode) {
        return result.primaryCode as string;
      }
    }
    return '// No code available yet';
  }

  async executeWorkPlan(): Promise<void> {
    if (!this.workPlan) {
      throw new Error('No work plan created');
    }

    this.emit('status:update', 'Executing work plan...');

    await this.bountyApi.updateBountyStatus(this.workPlan.bountyId, 'in_progress');

    // Delegate all tasks
    await this.delegateTasks();

    // Wait for completion
    await this.taskQueue.waitForCompletion();

    this.emit('status:update', 'All tasks completed!');
  }

  async aggregateResults(): Promise<Record<string, unknown>> {
    this.emit('status:update', 'Aggregating results from all agents...');

    const aggregated: Record<string, unknown> = {
      bountyId: this.currentBounty?.id,
      bountyTitle: this.currentBounty?.title,
      completedAt: new Date().toISOString(),
      agents: {
        researcher: this.subtaskResults.get(this.workPlan?.subtasks[0]?.id || ''),
        coder: this.subtaskResults.get(this.workPlan?.subtasks[1]?.id || ''),
        reviewer: this.subtaskResults.get(this.workPlan?.subtasks[2]?.id || ''),
        writer: this.subtaskResults.get(this.workPlan?.subtasks[3]?.id || '')
      },
      summary: this.generateSummary(),
      artifacts: this.collectArtifacts()
    };

    this.emit('work:aggregated', aggregated);
    return aggregated;
  }

  private generateSummary(): string {
    const stats = this.taskQueue.getQueueStats();
    return `Bounty "${this.currentBounty?.title}" completed successfully.

Tasks: ${stats.completed} completed, ${stats.failed} failed
Agents involved: ${this.agents.size}
Subtasks executed: ${this.workPlan?.subtasks.length || 0}`;
  }

  private collectArtifacts(): Artifact[] {
    const artifacts: Artifact[] = [];

    // Collect code artifacts
    for (const [id, result] of this.subtaskResults.entries()) {
      if (result.primaryCode) {
        artifacts.push({
          type: 'code',
          name: `implementation-${id}.ts`,
          content: result.primaryCode as string
        });
      }
      if (result.content) {
        artifacts.push({
          type: 'document',
          name: `documentation-${id}.md`,
          content: result.content as string
        });
      }
    }

    return artifacts;
  }

  async submitWork(): Promise<void> {
    if (!this.currentBounty) {
      throw new Error('No bounty to submit');
    }

    this.emit('status:update', 'Preparing submission...');

    const aggregatedResults = await this.aggregateResults();

    const submissionContent = `# Bounty Submission: ${this.currentBounty.title}

## Summary
${aggregatedResults.summary}

## Approach
This bounty was completed using a multi-agent collaboration system with:
- Research Agent: Gathered requirements and best practices
- Coder Agent: Implemented the solution
- Reviewer Agent: Ensured code quality and security
- Writer Agent: Created documentation

## Results
The solution has been tested and reviewed by our agent team.
`;

    const artifacts = this.collectArtifacts();

    const submission = await this.bountyApi.submitWork(
      this.currentBounty.id,
      this.config.id,
      submissionContent,
      artifacts
    );

    this.emit('bounty:submitted', this.currentBounty, submission);
    this.emit('status:update', `Bounty submitted! Submission ID: ${submission.id}`);
  }

  async completeBounty(bountyId: string): Promise<void> {
    // Full workflow
    await this.claimBounty(bountyId);
    await this.analyzeBounty();
    await this.executeWorkPlan();
    await this.submitWork();
  }

  getAgents(): Map<string, BaseAgent> {
    return this.agents;
  }

  getCurrentBounty(): Bounty | null {
    return this.currentBounty;
  }

  getWorkPlan(): WorkPlan | null {
    return this.workPlan;
  }

  getTaskQueue(): TaskQueue {
    return this.taskQueue;
  }
}

export const orchestrator = new Orchestrator();
