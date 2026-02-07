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
export declare class BountyAPI {
    private baseUrl;
    private apiKey;
    private bounties;
    constructor(baseUrl?: string, apiKey?: string);
    listBounties(filter?: BountyFilter): Promise<Bounty[]>;
    getBounty(id: string): Promise<Bounty | null>;
    claimBounty(id: string, claimerId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    updateBountyStatus(id: string, status: BountyStatus): Promise<boolean>;
    submitWork(bountyId: string, submitter: string, content: string, artifacts: Artifact[]): Promise<Submission>;
    getSubmissions(bountyId: string): Promise<Submission[]>;
    private simulateNetworkDelay;
}
export declare const bountyApi: BountyAPI;
//# sourceMappingURL=bounty-api.d.ts.map