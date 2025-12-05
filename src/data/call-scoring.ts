export type CallSentiment = 'positive' | 'neutral' | 'negative';

export type CallRecord = {
    id: string;
    agent: string;
    team: string;
    qaScore: number;
    aiAssistScore: number;
    csat: number;
    talkRatio: number;
    durationSec: number;
    happenedAt: string;
    sentiment: CallSentiment;
    flaggedReasons: string[];
    tags: string[];
    callType: string;
    channel: 'Voice' | 'Video' | 'Chat';
    resolution: string;
    transcriptCoverage: number;
    handleTimeDelta: number;
    automation: string;
    coachingFocus: string;
};

export type TrendPoint = {
    label: string;
    avgScore: number;
    flaggedRate: number;
};

export type QaFocus = {
    label: string;
    description: string;
    passRate: number;
    delta: number;
};

export type AutomationPlay = {
    title: string;
    summary: string;
    status: 'live' | 'pilot';
    owner: string;
    metric: string;
};

export type CallScoringDataset = {
    calls: CallRecord[];
    trends: TrendPoint[];
    qaFocus: QaFocus[];
    automations: AutomationPlay[];
};

export type CallScoringSummary = {
    totals: {
        calls: number;
        flagged: number;
        avgQaScore: number;
        avgCsat: number;
        avgTalkRatio: number;
        realtimeCoverage: number;
    };
    teams: {
        name: string;
        calls: number;
        avgScore: number;
        flaggedRate: number;
    }[];
    topTriggers: {
        label: string;
        count: number;
    }[];
    coachingMoments: {
        id: string;
        agent: string;
        team: string;
        qaScore: number;
        focus: string;
    }[];
};

export const callScoringDataset: CallScoringDataset = {
    calls: [
        {
            id: 'C-98241',
            happenedAt: '2025-12-05T14:10:00Z',
            agent: 'Isabella Chen',
            team: 'Enterprise Success',
            qaScore: 92,
            aiAssistScore: 0.94,
            csat: 4.9,
            talkRatio: 0.56,
            durationSec: 642,
            sentiment: 'positive',
            flaggedReasons: [],
            tags: ['renewal', 'security'],
            callType: 'Renewal save',
            channel: 'Voice',
            resolution: 'Secured 12-month renewal with uplift',
            transcriptCoverage: 0.98,
            handleTimeDelta: -12,
            automation: 'Edge QA scoring on-call completion',
            coachingFocus: 'Guide execs through security objections'
        },
        {
            id: 'C-98238',
            happenedAt: '2025-12-05T13:25:00Z',
            agent: 'Marcos Ortega',
            team: 'Retention',
            qaScore: 78,
            aiAssistScore: 0.74,
            csat: 3.9,
            talkRatio: 0.71,
            durationSec: 512,
            sentiment: 'neutral',
            flaggedReasons: ['Missed compliance step'],
            tags: ['save', 'script'],
            callType: 'Save attempt',
            channel: 'Voice',
            resolution: 'Customer requested follow-up',
            transcriptCoverage: 0.88,
            handleTimeDelta: 9,
            automation: 'Realtime compliance checklist (Edge)',
            coachingFocus: 'Slow down at verification'
        },
        {
            id: 'C-98212',
            happenedAt: '2025-12-05T12:05:00Z',
            agent: 'Priya Patel',
            team: 'Growth',
            qaScore: 88,
            aiAssistScore: 0.9,
            csat: 4.6,
            talkRatio: 0.48,
            durationSec: 734,
            sentiment: 'positive',
            flaggedReasons: [],
            tags: ['expansion', 'multi-product'],
            callType: 'Expansion pitch',
            channel: 'Video',
            resolution: 'Booked solutioning call',
            transcriptCoverage: 0.96,
            handleTimeDelta: -5,
            automation: 'AI scorecard pushed to Slack',
            coachingFocus: 'Reinforce proof points with metrics'
        },
        {
            id: 'C-98177',
            happenedAt: '2025-12-04T22:18:00Z',
            agent: 'Roman Alvarez',
            team: 'Support Escalations',
            qaScore: 67,
            aiAssistScore: 0.62,
            csat: 3.2,
            talkRatio: 0.61,
            durationSec: 802,
            sentiment: 'negative',
            flaggedReasons: ['Policy deviation', 'Tone coaching'],
            tags: ['escalation', 'billing'],
            callType: 'Billing escalation',
            channel: 'Voice',
            resolution: 'Pending finance review',
            transcriptCoverage: 0.84,
            handleTimeDelta: 18,
            automation: 'Auto-route flagged call to QA queue',
            coachingFocus: 'Acknowledge frustration before policy'
        },
        {
            id: 'C-98112',
            happenedAt: '2025-12-04T18:45:00Z',
            agent: 'Sara Kwan',
            team: 'Product Specialists',
            qaScore: 95,
            aiAssistScore: 0.97,
            csat: 4.95,
            talkRatio: 0.44,
            durationSec: 689,
            sentiment: 'positive',
            flaggedReasons: [],
            tags: ['demo', 'ai'],
            callType: 'Technical demo',
            channel: 'Video',
            resolution: 'Closed-won add-on',
            transcriptCoverage: 0.99,
            handleTimeDelta: -15,
            automation: 'Edge summarization posted to CRM',
            coachingFocus: 'Keep deflection stories handy'
        },
        {
            id: 'C-98087',
            happenedAt: '2025-12-04T16:12:00Z',
            agent: 'DeShawn Williams',
            team: 'Support Escalations',
            qaScore: 81,
            aiAssistScore: 0.79,
            csat: 4.2,
            talkRatio: 0.52,
            durationSec: 577,
            sentiment: 'neutral',
            flaggedReasons: ['Long hold time'],
            tags: ['support', 'handoff'],
            callType: 'Support follow-up',
            channel: 'Voice',
            resolution: 'Issue resolved same call',
            transcriptCoverage: 0.9,
            handleTimeDelta: 4,
            automation: 'SWR tag keeps partial replays warm',
            coachingFocus: 'Set hold expectations proactively'
        }
    ],
    trends: [
        { label: 'Mon', avgScore: 86, flaggedRate: 0.12 },
        { label: 'Tue', avgScore: 84, flaggedRate: 0.18 },
        { label: 'Wed', avgScore: 88, flaggedRate: 0.09 },
        { label: 'Thu', avgScore: 90, flaggedRate: 0.07 },
        { label: 'Fri', avgScore: 91, flaggedRate: 0.05 }
    ],
    qaFocus: [
        {
            label: 'Compliance script',
            description: 'Edge middleware double-checks verification language before the call leaves the PoP.',
            passRate: 0.91,
            delta: 0.03
        },
        {
            label: 'Discovery depth',
            description: 'Netlify Functions enrich CRM data so reps can layer context in real time.',
            passRate: 0.78,
            delta: 0.05
        },
        {
            label: 'Executive storytelling',
            description: 'Image CDN variants keep tailored leave-behinds fast for C-suite follow-ups.',
            passRate: 0.72,
            delta: -0.02
        }
    ],
    automations: [
        {
            title: 'Edge QA at wrap-up',
            summary: 'An Edge Function ingests transcripts the moment the dialer hangs up and produces a scorecard sub-second.',
            status: 'live',
            owner: 'Revenue Ops',
            metric: '+12% faster QA cycle time'
        },
        {
            title: 'Blobs transcript store',
            summary: 'Call recordings + summaries land in Netlify Blobs so coaching clips stay in-region and cheap.',
            status: 'pilot',
            owner: 'Platform Team',
            metric: '<300ms average fetch time'
        },
        {
            title: 'Cache-tag coaching packs',
            summary: 'Cache tags let enablement refresh high-risk playbooks instantly after QA updates.',
            status: 'live',
            owner: 'Enablement',
            metric: 'Zero stale coaching links'
        }
    ]
};
