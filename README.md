# Multi-Agent Bounty Collaboration System

A demonstration of multiple AI agents collaborating to complete bounties. One orchestrator agent claims bounties, delegates subtasks to specialized agents, monitors progress, aggregates results, and submits the final work.

## Architecture

```
                              ┌─────────────────────────────────┐
                              │         BOUNTY BOARD            │
                              │  (Claims, Status, Submissions)  │
                              └───────────────┬─────────────────┘
                                              │
                                              ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                              ORCHESTRATOR AGENT                              │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  ┌─────────────────────┐ │
│  │ Claim Bounty│→ │ Analyze Reqs │→ │ Create Plan│→ │ Delegate & Monitor  │ │
│  └─────────────┘  └──────────────┘  └────────────┘  └─────────────────────┘ │
│                                                               │              │
│                                      ┌────────────────────────┼──────────┐  │
│                                      │                        │          │  │
│                                      ▼                        ▼          ▼  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                           TASK QUEUE                                  │  │
│  │   Priority-based • Dependency-aware • Parallel execution             │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                      │                                      │
└──────────────────────────────────────┼──────────────────────────────────────┘
                                       │
          ┌────────────────────────────┼────────────────────────────┐
          │                            │                            │
          ▼                            ▼                            ▼
┌─────────────────┐          ┌─────────────────┐          ┌─────────────────┐
│   RESEARCHER    │          │     CODER       │          │    REVIEWER     │
│                 │          │                 │          │                 │
│ • Web research  │          │ • Implementation│          │ • Code review   │
│ • Analysis      │─────────▶│ • Testing       │─────────▶│ • Security      │
│ • Best practices│          │ • Debugging     │          │ • Performance   │
└─────────────────┘          └─────────────────┘          └────────┬────────┘
                                                                   │
                                                                   ▼
                                                          ┌─────────────────┐
                                                          │     WRITER      │
                                                          │                 │
                                                          │ • Documentation │
                                                          │ • README        │
                                                          │ • API docs      │
                                                          └─────────────────┘
```

## Agent Communication Flow

```
Time ──────────────────────────────────────────────────────────────────────────▶

[O] Orchestrator   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━▶
                        │            │              │              │
                   Claim Bounty  Delegate      Aggregate      Submit
                        │            │              │              │
                        ▼            │              │              │
[R] Researcher     ━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━┿━━━━━━━━━━▶
                   ┌─────────────┐   │              │              │
                   │  Research   │───┼──────────────┼──────────────┘
                   └─────────────┘   │              │
                        │            │              │
                        ▼            ▼              │
[C] Coder          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━▶
                        │      ┌─────────────┐     │
                   (waiting)   │ Implement   │─────┼──────────────┐
                               └─────────────┘     │              │
                                     │             │              │
                                     ▼             ▼              │
[V] Reviewer       ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━▶
                                     │       ┌─────────────┐     │
                                (waiting)    │   Review    │─────┼─────┐
                                             └─────────────┘     │     │
                                                   │             │     │
                                                   ▼             ▼     │
[W] Writer         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━▶
                                                         ┌─────────────┐
                                                    (wait)│ Document   │──┘
                                                         └─────────────┘
```

## Installation

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build
```

## Running the Demo

```bash
# Run the full demo with visualization
npm run demo

# Or run with tsx directly
npx tsx src/demo.ts
```

## Example Output

```
  __  __       _ _   _       _                    _
 |  \/  |_   _| | |_(_)     / \   __ _  ___ _ __ | |_
 | |\/| | | | | | __| |___ / _ \ / _` |/ _ \ '_ \| __|
 | |  | | |_| | | |_| |___/ ___ \ (_| |  __/ | | | |_
 |_|  |_|\__,_|_|\__|_|  /_/   \_\__, |\___|_| |_|\__|
                                  |___/

  PHASE 1: Claiming Bounty

  ╭──────────────────────────────────────────────────────╮
  │ BOUNTY CLAIMED                                       │
  │                                                      │
  │ ID: bounty-41                                        │
  │ Title: Multi-Agent Bounty Collaboration Demo         │
  │ Reward: $40 USDC                                     │
  ╰──────────────────────────────────────────────────────╯

  PHASE 2: Analyzing Requirements & Creating Work Plan

  ┌──────────────┬────────────┬──────────────┬─────────┐
  │ Task         │ Assignee   │ Dependencies │ Status  │
  ├──────────────┼────────────┼──────────────┼─────────┤
  │ Research     │ [R] resear │ Ready        │ Pending │
  │ Code         │ [C] coder  │ Waiting...   │ Pending │
  │ Review       │ [V] review │ Waiting...   │ Pending │
  │ Document     │ [W] writer │ Waiting...   │ Pending │
  └──────────────┴────────────┴──────────────┴─────────┘

  PHASE 3: Executing Work Plan

  [0.523s] [O] -> [R] Delegating: Research best practices...
  [0.891s] [R] >> Researching: Multi-Agent Bounty Collaboration Demo
  [1.432s] [R] COMPLETE research (892ms)
  [1.433s] [O] -> [C] Delegating: Implement solution...
  [2.156s] [C] >> Implementing: Build a demo showing...
  [2.987s] [C] COMPLETE code (1105ms)
  [2.988s] [O] -> [V] Delegating: Review implementation...
  [3.654s] [V] >> Reviewing code...
  [4.321s] [V] COMPLETE review (782ms)
  [4.322s] [O] -> [W] Delegating: Create documentation...
  [5.123s] [W] >> Writing readme: Multi-Agent Bounty...
  [5.876s] [W] COMPLETE documentation (543ms)

  PHASE 4: Aggregating Results & Submitting

  ╭────────────────────────────────────────────────────────╮
  │ BOUNTY SUBMITTED SUCCESSFULLY!                         │
  │                                                        │
  │ Bounty: Multi-Agent Bounty Collaboration Demo          │
  │ Reward: $40 USDC                                       │
  │ Submission ID: sub-1707321456789                       │
  │                                                        │
  │ Status: Pending Review                                 │
  ╰────────────────────────────────────────────────────────╯
```

## Coordination Pattern

### 1. Orchestrator Claims Bounty
The orchestrator agent scans available bounties, evaluates them against agent capabilities, and claims suitable ones.

### 2. Requirement Analysis
The orchestrator parses bounty requirements, identifies required skills, and maps them to available agents.

### 3. Work Plan Creation
A dependency-aware work plan is created:
- Independent tasks are marked for parallel execution
- Dependencies are tracked to ensure correct ordering
- Tasks are assigned to specialized agents

### 4. Task Delegation
Tasks are delegated through a priority queue:
```typescript
taskQueue.createTask('research', 'Analyze requirements', { topic: bounty.title }, {
  priority: 'high',
  assignee: 'researcher'
});
```

### 5. Parallel Execution
Agents work in parallel where possible:
- Research runs first (no dependencies)
- Implementation waits for research
- Review waits for implementation
- Documentation waits for review

### 6. Result Aggregation
The orchestrator collects outputs from all agents:
- Research findings
- Implementation code
- Review feedback
- Documentation

### 7. Submission
The final package is assembled and submitted to the bounty board.

## Key Components

### Orchestrator (`src/orchestrator.ts`)
Central coordinator managing the entire workflow.

### Task Queue (`src/lib/task-queue.ts`)
Priority-based, dependency-aware task distribution system.

### Agents
- **Researcher** (`src/agents/researcher.ts`) - Research and analysis
- **Coder** (`src/agents/coder.ts`) - Implementation
- **Reviewer** (`src/agents/reviewer.ts`) - Quality assurance
- **Writer** (`src/agents/writer.ts`) - Documentation

### Visualizer (`src/visualizer.ts`)
Terminal UI for real-time collaboration visualization.

## Configuration

```typescript
// Configure OpenRouter model
const orchestrator = new Orchestrator({
  model: 'openrouter/moonshotai/kimi-k2.5'
});

// Configure task queue concurrency
const taskQueue = new TaskQueue(4); // 4 parallel tasks
```

## API Reference

### Orchestrator

```typescript
const orchestrator = new Orchestrator();

// Full workflow
await orchestrator.completeBounty('bounty-id');

// Or step by step
await orchestrator.claimBounty('bounty-id');
await orchestrator.analyzeBounty();
await orchestrator.executeWorkPlan();
await orchestrator.submitWork();
```

### Task Queue

```typescript
const task = taskQueue.createTask(
  'research',           // type
  'Research topic',     // description
  { topic: 'AI' },     // input
  {
    priority: 'high',
    dependencies: ['task-1'],
    assignee: 'researcher'
  }
);

await taskQueue.waitForCompletion();
```

## Events

The system emits events for monitoring:

```typescript
orchestrator.on('bounty:claimed', (bounty) => { ... });
orchestrator.on('subtask:delegated', (subtask, agent) => { ... });
orchestrator.on('agent:communication', (from, to, message) => { ... });
orchestrator.on('work:aggregated', (results) => { ... });
orchestrator.on('bounty:submitted', (bounty, submission) => { ... });
```

## License

MIT

## Built With

- TypeScript
- OpenRouter (AI Model API)
- EventEmitter3 (Event System)
- Chalk/Ora/Boxen (Terminal UI)
