#!/usr/bin/env node
/**
 * Multi-Agent Bounty Collaboration Demo
 * Demonstrates the full workflow of agents collaborating on a bounty
 */
import chalk from 'chalk';
import { Orchestrator } from './orchestrator.js';
import { createVisualizer } from './visualizer.js';
const DEMO_BOUNTY_ID = 'bounty-41';
async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
async function runDemo() {
    // Initialize system
    const orchestrator = new Orchestrator();
    const visualizer = createVisualizer(orchestrator);
    // Display header
    visualizer.displayHeader();
    visualizer.displayAgentRoster();
    console.log(chalk.bold.white('\n  Starting Multi-Agent Bounty Collaboration Demo...\n'));
    await sleep(1000);
    // Start timer
    visualizer.startTimer();
    try {
        // Phase 1: Claim bounty
        console.log(chalk.bold.cyan('\n  PHASE 1: Claiming Bounty\n'));
        console.log(chalk.dim('  ─────────────────────────────────────────────────────────────'));
        const claimed = await orchestrator.claimBounty(DEMO_BOUNTY_ID);
        if (!claimed) {
            throw new Error('Failed to claim bounty');
        }
        await sleep(500);
        // Phase 2: Analyze and plan
        console.log(chalk.bold.cyan('\n  PHASE 2: Analyzing Requirements & Creating Work Plan\n'));
        console.log(chalk.dim('  ─────────────────────────────────────────────────────────────'));
        await orchestrator.analyzeBounty();
        await sleep(500);
        // Phase 3: Execute
        console.log(chalk.bold.cyan('\n  PHASE 3: Executing Work Plan (Parallel Agent Collaboration)\n'));
        console.log(chalk.dim('  ─────────────────────────────────────────────────────────────'));
        await orchestrator.executeWorkPlan();
        await sleep(500);
        // Phase 4: Submit
        console.log(chalk.bold.cyan('\n  PHASE 4: Aggregating Results & Submitting\n'));
        console.log(chalk.dim('  ─────────────────────────────────────────────────────────────'));
        await orchestrator.submitWork();
        // Show summary
        visualizer.displaySummary();
        visualizer.displayFooter();
        // Show coordination pattern
        displayCoordinationPattern();
    }
    catch (error) {
        console.error(chalk.red('\nDemo failed:'), error);
        process.exit(1);
    }
}
function displayCoordinationPattern() {
    console.log(chalk.bold.yellow('\n  COORDINATION PATTERN DOCUMENTATION\n'));
    console.log(chalk.dim('  ─────────────────────────────────────────────────────────────\n'));
    const pattern = `
  The Multi-Agent Bounty Collaboration follows this pattern:

  ${chalk.cyan('1. ORCHESTRATOR CLAIMS BOUNTY')}
     - Scans available bounties
     - Evaluates match with agent capabilities
     - Claims suitable bounty

  ${chalk.cyan('2. REQUIREMENT ANALYSIS')}
     - Orchestrator parses bounty requirements
     - Identifies required skills
     - Creates dependency graph

  ${chalk.cyan('3. WORK PLAN CREATION')}
     - Decomposes into subtasks
     - Assigns to specialized agents
     - Identifies parallelizable work

  ${chalk.cyan('4. PARALLEL EXECUTION')}
     ${chalk.blue('Research')} ────┐
                   ├──> ${chalk.green('Implementation')} ──> ${chalk.yellow('Review')} ──> ${chalk.magenta('Documentation')}
     ${chalk.blue('(Async)')}  ────┘

  ${chalk.cyan('5. RESULT AGGREGATION')}
     - Collects all agent outputs
     - Merges code, docs, and findings
     - Creates unified submission

  ${chalk.cyan('6. SUBMISSION')}
     - Packages final deliverable
     - Submits to bounty board
     - Awaits review

  ${chalk.bold('Key Benefits:')}
  - ${chalk.green('Parallel processing')} reduces completion time
  - ${chalk.green('Specialized agents')} improve output quality
  - ${chalk.green('Automatic coordination')} minimizes overhead
  - ${chalk.green('Fail-safe retries')} ensure reliability
  `;
    console.log(pattern);
}
// Run the demo
console.log(chalk.dim('\n  Initializing Multi-Agent System...'));
runDemo().then(() => {
    console.log(chalk.green('\n  Demo completed successfully!\n'));
}).catch(error => {
    console.error(chalk.red('\n  Demo error:'), error);
    process.exit(1);
});
//# sourceMappingURL=demo.js.map