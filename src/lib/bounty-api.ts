/**
 * Bounty Board API Integration
 * Connects to bounty platforms to claim, work on, and submit bounties
 */

export interface Bounty {
  id: string;
  title: string;
  description: string;
  reward: {
    amount: number;
    token: string;
  };
  requirements: string[];
  deadline: Date;
  status: BountyStatus;
  claimer?: string;
  submissions: Submission[];
}

export type BountyStatus = 'open' | 'claimed' | 'in_progress' | 'submitted' | 'completed' | 'expired';

export interface Submission {
  id: string;
  bountyId: string;
  submitter: string;
  content: string;
  artifacts: Artifact[];
  timestamp: Date;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Artifact {
  type: 'code' | 'document' | 'data' | 'other';
  name: string;
  content: string;
  url?: string;
}

export interface BountyFilter {
  status?: BountyStatus;
  minReward?: number;
  maxReward?: number;
  tags?: string[];
}

// Mock bounty data for demo
const MOCK_BOUNTIES: Bounty[] = [
  {
    id: 'bounty-41',
    title: 'Multi-Agent Bounty Collaboration Demo',
    description: 'Build a demo showing two or more AI agents collaborating on a bounty. One agent claims, delegates subtasks to others, aggregates results, and submits.',
    reward: { amount: 40, token: 'USDC' },
    requirements: [
      'Demo showing 2+ agents collaborating',
      'Orchestrator agent that claims and delegates',
      'Subtask delegation and result aggregation',
      'Document the coordination pattern',
      'Working demo with visualization'
    ],
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    status: 'open',
    submissions: []
  },
  {
    id: 'bounty-42',
    title: 'Agent Memory System',
    description: 'Implement a memory system for AI agents with short-term and long-term storage.',
    reward: { amount: 60, token: 'USDC' },
    requirements: [
      'Short-term memory (conversation context)',
      'Long-term memory (persistent storage)',
      'Memory retrieval and search',
      'Memory consolidation strategy'
    ],
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    status: 'open',
    submissions: []
  }
];

export class BountyAPI {
  private baseUrl: string;
  private apiKey: string;
  private bounties: Map<string, Bounty>;

  constructor(baseUrl?: string, apiKey?: string) {
    this.baseUrl = baseUrl || process.env.BOUNTY_API_URL || 'https://api.bounty.example.com';
    this.apiKey = apiKey || process.env.BOUNTY_API_KEY || '';
    this.bounties = new Map(MOCK_BOUNTIES.map(b => [b.id, { ...b }]));
  }

  async listBounties(filter?: BountyFilter): Promise<Bounty[]> {
    await this.simulateNetworkDelay();

    let bounties = Array.from(this.bounties.values());

    if (filter?.status) {
      bounties = bounties.filter(b => b.status === filter.status);
    }
    if (filter?.minReward) {
      bounties = bounties.filter(b => b.reward.amount >= filter.minReward!);
    }
    if (filter?.maxReward) {
      bounties = bounties.filter(b => b.reward.amount <= filter.maxReward!);
    }

    return bounties;
  }

  async getBounty(id: string): Promise<Bounty | null> {
    await this.simulateNetworkDelay();
    return this.bounties.get(id) || null;
  }

  async claimBounty(id: string, claimerId: string): Promise<{ success: boolean; message: string }> {
    await this.simulateNetworkDelay();

    const bounty = this.bounties.get(id);
    if (!bounty) {
      return { success: false, message: 'Bounty not found' };
    }
    if (bounty.status !== 'open') {
      return { success: false, message: 'Bounty is not available for claiming' };
    }

    bounty.status = 'claimed';
    bounty.claimer = claimerId;

    return { success: true, message: `Bounty ${id} claimed successfully` };
  }

  async updateBountyStatus(id: string, status: BountyStatus): Promise<boolean> {
    await this.simulateNetworkDelay();

    const bounty = this.bounties.get(id);
    if (!bounty) return false;

    bounty.status = status;
    return true;
  }

  async submitWork(
    bountyId: string,
    submitter: string,
    content: string,
    artifacts: Artifact[]
  ): Promise<Submission> {
    await this.simulateNetworkDelay();

    const bounty = this.bounties.get(bountyId);
    if (!bounty) {
      throw new Error('Bounty not found');
    }

    const submission: Submission = {
      id: `sub-${Date.now()}`,
      bountyId,
      submitter,
      content,
      artifacts,
      timestamp: new Date(),
      status: 'pending'
    };

    bounty.submissions.push(submission);
    bounty.status = 'submitted';

    return submission;
  }

  async getSubmissions(bountyId: string): Promise<Submission[]> {
    await this.simulateNetworkDelay();

    const bounty = this.bounties.get(bountyId);
    return bounty?.submissions || [];
  }

  private async simulateNetworkDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * 300) + 100;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
}

export const bountyApi = new BountyAPI();
