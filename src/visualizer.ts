/**
 * Terminal Visualizer
 * Beautiful terminal visualization of multi-agent collaboration
 */

import chalk, { ChalkInstance } from 'chalk';
import ora, { Ora } from 'ora';
import boxen from 'boxen';
// @ts-ignore - no types available
import gradient from 'gradient-string';
import Table from 'cli-table3';
import { Orchestrator, Subtask, WorkPlan } from './orchestrator.js';
import { Bounty } from './lib/bounty-api.js';
import { TaskResult } from './lib/task-queue.js';

interface AgentColors {
  [key: string]: ChalkInstance;
}

const AGENT_COLORS: AgentColors = {
  orchestrator: chalk.hex('#9400D3'),
  researcher: chalk.hex('#00BFFF'),
  coder: chalk.hex('#00FF00'),
  reviewer: chalk.hex('#FFD700'),
  writer: chalk.hex('#FF69B4'),
  system: chalk.gray
};

const AGENT_ICONS: Record<string, string> = {
  orchestrator: '[O]',
  researcher: '[R]',
  coder: '[C]',
  reviewer: '[V]',
  writer: '[W]',
  system: '[S]'
};

export class Visualizer {
  private orchestrator: Orchestrator;
  private spinner: Ora | null = null;
  private startTime: number = 0;
  private messageCount = 0;

  constructor(orchestrator: Orchestrator) {
    this.orchestrator = orchestrator;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    const orch = this.orchestrator;

    orch.on('status:update', (status) => {
      this.logStatus(status);
    });

    orch.on('bounty:claimed', (bounty) => {
      this.displayBountyClaimed(bounty);
    });

    orch.on('plan:created', (plan) => {
      this.displayWorkPlan(plan);
    });

    orch.on('subtask:delegated', (subtask, agent) => {
      this.displayDelegation(subtask, agent);
    });

    orch.on('subtask:completed', (subtask, result) => {
      this.displaySubtaskComplete(subtask, result);
    });

    orch.on('agent:communication', (from, to, message) => {
      this.displayAgentMessage(from, to, message);
    });

    orch.on('work:aggregated', (results) => {
      this.displayAggregatedResults(results);
    });

    orch.on('bounty:submitted', (bounty, submission) => {
      this.displaySubmission(bounty, submission);
    });

    orch.on('error', (error) => {
      this.displayError(error);
    });
  }

  displayHeader(): void {
    console.clear();

    const title = gradient.rainbow.multiline(`
  __  __       _ _   _       _                    _
 |  \\/  |_   _| | |_(_)     / \\   __ _  ___ _ __ | |_
 | |\\/| | | | | | __| |___ / _ \\ / _\` |/ _ \\ '_ \\| __|
 | |  | | |_| | | |_| |___/ ___ \\ (_| |  __/ | | | |_
 |_|  |_|\\__,_|_|\\__|_|  /_/   \\_\\__, |\\___|_| |_|\\__|
                                  |___/
    `);

    console.log(title);
    console.log(chalk.dim('  Bounty Collaboration System v1.0.0'));
    console.log(chalk.dim('  ═══════════════════════════════════════════════════════════\n'));
  }

  displayAgentRoster(): void {
    console.log(boxen(
      chalk.bold('Available Agents\n\n') +
      `${AGENT_COLORS.orchestrator(AGENT_ICONS.orchestrator + ' Orchestrator')} - Coordinator & Task Manager\n` +
      `${AGENT_COLORS.researcher(AGENT_ICONS.researcher + ' Researcher')}   - Research & Analysis\n` +
      `${AGENT_COLORS.coder(AGENT_ICONS.coder + ' Coder')}        - Implementation & Code\n` +
      `${AGENT_COLORS.reviewer(AGENT_ICONS.reviewer + ' Reviewer')}     - Quality Assurance\n` +
      `${AGENT_COLORS.writer(AGENT_ICONS.writer + ' Writer')}       - Documentation`,
      {
        padding: 1,
        margin: { top: 0, bottom: 1, left: 2, right: 2 },
        borderStyle: 'round',
        borderColor: 'cyan'
      }
    ));
  }

  startTimer(): void {
    this.startTime = Date.now();
  }

  private getElapsedTime(): string {
    const elapsed = Date.now() - this.startTime;
    const seconds = Math.floor(elapsed / 1000);
    const ms = elapsed % 1000;
    return `${seconds}.${ms.toString().padStart(3, '0')}s`;
  }

  private logStatus(status: string): void {
    if (this.spinner) {
      this.spinner.text = status;
    } else {
      console.log(chalk.dim(`  [${this.getElapsedTime()}] `) + chalk.white(status));
    }
  }

  displayBountyClaimed(bounty: Bounty): void {
    console.log('\n' + boxen(
      chalk.bold.green('BOUNTY CLAIMED\n\n') +
      chalk.white(`ID: ${bounty.id}\n`) +
      chalk.white(`Title: ${bounty.title}\n`) +
      chalk.white(`Reward: ${chalk.yellow('$' + bounty.reward.amount + ' ' + bounty.reward.token)}\n\n`) +
      chalk.dim('Requirements:\n') +
      bounty.requirements.map(r => chalk.dim('  - ' + r)).join('\n'),
      {
        padding: 1,
        margin: { top: 1, bottom: 1, left: 2, right: 2 },
        borderStyle: 'round',
        borderColor: 'green'
      }
    ));
  }

  displayWorkPlan(plan: WorkPlan): void {
    const table = new Table({
      head: [
        chalk.cyan('Task'),
        chalk.cyan('Assignee'),
        chalk.cyan('Dependencies'),
        chalk.cyan('Status')
      ],
      style: {
        head: [],
        border: ['gray']
      }
    });

    for (const subtask of plan.subtasks) {
      const agentColor = AGENT_COLORS[subtask.assignee] || chalk.white;
      table.push([
        subtask.type.charAt(0).toUpperCase() + subtask.type.slice(1),
        agentColor(AGENT_ICONS[subtask.assignee] + ' ' + subtask.assignee),
        subtask.dependencies.length > 0 ? chalk.dim('Waiting...') : chalk.green('Ready'),
        chalk.yellow('Pending')
      ]);
    }

    console.log('\n' + boxen(
      chalk.bold('WORK PLAN\n\n') +
      table.toString() + '\n\n' +
      chalk.dim(`Parallel Groups: ${plan.parallelizableGroups.length}\n`) +
      chalk.dim(`Estimated Duration: ~${plan.estimatedDuration}s`),
      {
        padding: 1,
        margin: { top: 0, bottom: 1, left: 2, right: 2 },
        borderStyle: 'round',
        borderColor: 'blue'
      }
    ));
  }

  displayDelegation(subtask: Subtask, agent: string): void {
    const agentColor = AGENT_COLORS[subtask.assignee] || chalk.white;
    const icon = AGENT_ICONS[subtask.assignee] || '[?]';

    console.log(
      chalk.dim(`  [${this.getElapsedTime()}] `) +
      AGENT_COLORS.orchestrator(AGENT_ICONS.orchestrator) +
      chalk.white(' -> ') +
      agentColor(icon) +
      chalk.white(` Delegating: ${chalk.italic(subtask.description.substring(0, 60))}...`)
    );
  }

  displayAgentMessage(from: string, to: string, message: string): void {
    this.messageCount++;
    const fromColor = AGENT_COLORS[from] || chalk.white;
    const toColor = AGENT_COLORS[to] || chalk.white;
    const fromIcon = AGENT_ICONS[from] || '[?]';
    const toIcon = AGENT_ICONS[to] || '[?]';

    const arrow = to === 'system' ? chalk.dim(' >> ') : chalk.white(' -> ');

    console.log(
      chalk.dim(`  [${this.getElapsedTime()}] `) +
      fromColor(fromIcon) +
      arrow +
      (to !== 'system' ? toColor(toIcon) + ' ' : '') +
      chalk.gray(message.substring(0, 70) + (message.length > 70 ? '...' : ''))
    );
  }

  displaySubtaskComplete(subtask: Subtask, result: TaskResult): void {
    const agentColor = AGENT_COLORS[subtask.assignee] || chalk.white;
    const icon = AGENT_ICONS[subtask.assignee] || '[?]';

    console.log(
      chalk.dim(`  [${this.getElapsedTime()}] `) +
      agentColor(icon) +
      chalk.green(' COMPLETE ') +
      chalk.white(subtask.type) +
      chalk.dim(` (${result.duration}ms)`)
    );
  }

  displayAggregatedResults(results: Record<string, unknown>): void {
    console.log('\n' + boxen(
      chalk.bold.cyan('AGGREGATED RESULTS\n\n') +
      chalk.white(`Bounty: ${results.bountyTitle}\n`) +
      chalk.white(`Completed: ${results.completedAt}\n\n`) +
      chalk.dim('Agent Contributions:\n') +
      Object.entries(results.agents as Record<string, unknown>)
        .map(([agent, data]) => {
          const color = AGENT_COLORS[agent] || chalk.white;
          const hasData = data && Object.keys(data as object).length > 0;
          return color(`  ${AGENT_ICONS[agent]} ${agent}: `) +
            (hasData ? chalk.green('Contributed') : chalk.yellow('Processing...'));
        })
        .join('\n'),
      {
        padding: 1,
        margin: { top: 1, bottom: 1, left: 2, right: 2 },
        borderStyle: 'round',
        borderColor: 'cyan'
      }
    ));
  }

  displaySubmission(bounty: Bounty, submission: unknown): void {
    const sub = submission as { id: string };

    console.log('\n' + boxen(
      chalk.bold.green('BOUNTY SUBMITTED SUCCESSFULLY!\n\n') +
      chalk.white(`Bounty: ${bounty.title}\n`) +
      chalk.white(`Reward: ${chalk.yellow.bold('$' + bounty.reward.amount + ' ' + bounty.reward.token)}\n`) +
      chalk.white(`Submission ID: ${sub.id}\n\n`) +
      chalk.dim('Status: Pending Review'),
      {
        padding: 1,
        margin: { top: 1, bottom: 1, left: 2, right: 2 },
        borderStyle: 'double',
        borderColor: 'green'
      }
    ));
  }

  displayError(error: Error): void {
    console.log(
      chalk.dim(`  [${this.getElapsedTime()}] `) +
      chalk.red('ERROR: ') +
      chalk.white(error.message)
    );
  }

  displaySummary(): void {
    const elapsed = this.getElapsedTime();

    console.log('\n' + boxen(
      chalk.bold('EXECUTION SUMMARY\n\n') +
      chalk.white(`Total Time: ${elapsed}\n`) +
      chalk.white(`Messages Exchanged: ${this.messageCount}\n`) +
      chalk.white(`Agents Involved: 5\n`) +
      chalk.white(`Tasks Completed: 4`),
      {
        padding: 1,
        margin: { top: 0, bottom: 1, left: 2, right: 2 },
        borderStyle: 'round',
        borderColor: 'magenta'
      }
    ));
  }

  displayProgressBar(current: number, total: number, label: string): void {
    const width = 40;
    const filled = Math.floor((current / total) * width);
    const empty = width - filled;
    const percentage = Math.floor((current / total) * 100);

    const bar =
      chalk.green('[' + '='.repeat(filled)) +
      chalk.gray('-'.repeat(empty) + ']') +
      chalk.white(` ${percentage}%`);

    process.stdout.write(`\r  ${label} ${bar}`);

    if (current === total) {
      console.log();
    }
  }

  startSpinner(text: string): void {
    this.spinner = ora({
      text,
      color: 'cyan',
      spinner: 'dots12'
    }).start();
  }

  stopSpinner(text?: string, success = true): void {
    if (this.spinner) {
      if (success) {
        this.spinner.succeed(text);
      } else {
        this.spinner.fail(text);
      }
      this.spinner = null;
    }
  }

  displayFooter(): void {
    console.log(chalk.dim('\n  ═══════════════════════════════════════════════════════════'));
    console.log(chalk.dim('  Multi-Agent Bounty System | Built with OpenClaw + OpenRouter'));
    console.log(chalk.dim('  github.com/autonomous-agent-system\n'));
  }
}

export function createVisualizer(orchestrator: Orchestrator): Visualizer {
  return new Visualizer(orchestrator);
}
