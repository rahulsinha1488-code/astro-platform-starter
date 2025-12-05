import { useEffect, useMemo, useState } from 'react';
import type {
    CallRecord,
    CallScoringDataset,
    CallScoringSummary
} from '../../../data/call-scoring';

type DashboardPayload = CallScoringDataset & { summary: CallScoringSummary };
type CallFilter = 'all' | 'flagged' | 'coaching';

const TEAM_ALL = 'All teams';
const filterOptions: { id: CallFilter; label: string }[] = [
    { id: 'all', label: 'All calls' },
    { id: 'flagged', label: 'Flagged' },
    { id: 'coaching', label: 'Coaching focus' }
];

const formatPercent = (value: number, digits = 0) => `${(value * 100).toFixed(digits)}%`;
const formatScore = (value: number, digits = 0) => `${value.toFixed(digits)}%`;
const formatCsat = (value: number) => `${value.toFixed(1)} / 5`;
const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}m ${String(remainder).padStart(2, '0')}s`;
};
const formatDelta = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)} pts`;
const dayTimeFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit'
});
const formatDate = (value: string) => dayTimeFormatter.format(new Date(value));

const sentimentStyles: Record<
    NonNullable<CallRecord['sentiment']>,
    { label: string; className: string }
> = {
    positive: { label: 'Positive', className: 'text-emerald-300 bg-emerald-400/10' },
    neutral: { label: 'Neutral', className: 'text-amber-200 bg-amber-400/10' },
    negative: { label: 'Negative', className: 'text-rose-300 bg-rose-400/10' }
};

const SummaryCard = ({
    label,
    value,
    helper,
    footer
}: {
    label: string;
    value: string;
    helper?: string;
    footer?: string;
}) => (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20">
        <p className="text-sm text-gray-300">{label}</p>
        <p className="mt-2 text-3xl font-semibold">{value}</p>
        {helper && <p className="mt-1 text-sm text-primary">{helper}</p>}
        {footer && <p className="mt-3 text-xs text-gray-400">{footer}</p>}
    </div>
);

const PillButton = ({
    label,
    active,
    onClick
}: {
    label: string;
    active: boolean;
    onClick: () => void;
}) => (
    <button
        type="button"
        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            active ? 'bg-primary text-primary-content shadow-lg shadow-primary/30' : 'bg-white/5 text-gray-200 hover:bg-white/10'
        }`}
        onClick={onClick}
    >
        {label}
    </button>
);

const useDashboardData = () => {
    const [data, setData] = useState<DashboardPayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        const loadData = async () => {
            try {
                const response = await fetch('/api/call-scores', { signal: controller.signal });
                if (!response.ok) throw new Error('Failed to load dashboard data');
                const payload = (await response.json()) as DashboardPayload;
                setData(payload);
            } catch (err) {
                if ((err as Error).name === 'AbortError') return;
                setError('Unable to reach Netlify Function');
            } finally {
                setLoading(false);
            }
        };

        loadData();
        return () => controller.abort();
    }, []);

    return { data, loading, error };
};

const CallScoringDashboard = () => {
    const { data, loading, error } = useDashboardData();
    const [activeTeam, setActiveTeam] = useState<string>(TEAM_ALL);
    const [callFilter, setCallFilter] = useState<CallFilter>('all');

    const teams = useMemo(() => {
        if (!data?.summary?.teams?.length) return [TEAM_ALL];
        const names = data.summary.teams.map((team) => team.name);
        return [TEAM_ALL, ...names];
    }, [data?.summary?.teams]);

    const filteredCalls = useMemo(() => {
        if (!data) return [];
        return data.calls.filter((call) => {
            if (activeTeam !== TEAM_ALL && call.team !== activeTeam) return false;
            if (callFilter === 'flagged') return call.flaggedReasons.length > 0;
            if (callFilter === 'coaching') return call.coachingFocus.length > 0;
            return true;
        });
    }, [data, activeTeam, callFilter]);

    if (loading) {
        return (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-gray-400">
                Streaming call telemetry from Netlify Functions…
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-100">
                {error ?? 'Dashboard data is unavailable right now.'}
            </div>
        );
    }

    const flaggedRate =
        data.summary.totals.calls === 0
            ? 0
            : data.summary.totals.flagged / data.summary.totals.calls;
    const trendFirst = data.trends[0];
    const trendLast = data.trends[data.trends.length - 1];
    const qaDelta = trendLast && trendFirst ? trendLast.avgScore - trendFirst.avgScore : 0;

    return (
        <section className="space-y-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <SummaryCard
                    label="Calls scored (24h)"
                    value={data.summary.totals.calls.toString()}
                    helper={`${formatPercent(flaggedRate, 1)} flagged`}
                    footer="Powered by Netlify Edge scoring"
                />
                <SummaryCard
                    label="Avg QA score"
                    value={formatScore(data.summary.totals.avgQaScore)}
                    helper={`${formatDelta(qaDelta)} vs Monday`}
                    footer="Edge functions write cache tags per review"
                />
                <SummaryCard
                    label="Avg CSAT"
                    value={formatCsat(data.summary.totals.avgCsat)}
                    helper={`Talk ratio · ${formatPercent(data.summary.totals.avgTalkRatio, 0)}`}
                    footer="Talk-listen mix pulled from transcript metadata"
                />
                <SummaryCard
                    label="Realtime coverage"
                    value={formatPercent(data.summary.totals.realtimeCoverage, 0)}
                    helper="Transcripts ready sub-second"
                    footer="Backed by Netlify Blobs"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
                <div className="space-y-6">
                    <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/10 to-white/0 p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-sm text-gray-300">Edge QA trend</p>
                                <p className="text-xl font-semibold">Week-to-date</p>
                            </div>
                            <div className="text-right text-sm text-gray-300">
                                <p>Latest</p>
                                <p className="text-2xl font-semibold">{trendLast?.avgScore ?? 0}%</p>
                            </div>
                        </div>
                        <ul className="mt-5 space-y-3">
                            {data.trends.map((point) => (
                                <li key={point.label}>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-300">{point.label}</span>
                                        <span className="font-semibold">{point.avgScore}%</span>
                                    </div>
                                    <div className="mt-2 h-2 rounded-full bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{ width: `${point.avgScore}%` }}
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-400">
                                        {formatPercent(point.flaggedRate, 1)} flagged
                                    </p>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                            <p className="text-sm font-semibold">Top triggers</p>
                            <ul className="mt-3 space-y-2 text-sm">
                                {data.summary.topTriggers.length > 0 ? (
                                    data.summary.topTriggers.map((trigger) => (
                                        <li
                                            key={trigger.label}
                                            className="flex items-center justify-between"
                                        >
                                            <span>{trigger.label}</span>
                                            <span className="text-gray-300">
                                                {trigger.count} call
                                                {trigger.count > 1 ? 's' : ''}
                                            </span>
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-gray-400">No triggers flagged</li>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-sm text-gray-300">Live calls from Netlify Functions</p>
                                <p className="text-xl font-semibold">Coaching queue</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <select
                                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none"
                                    value={activeTeam}
                                    onChange={(event) => setActiveTeam(event.target.value)}
                                >
                                    {teams.map((team) => (
                                        <option key={team} value={team}>
                                            {team}
                                        </option>
                                    ))}
                                </select>
                                <div className="flex flex-wrap gap-2">
                                    {filterOptions.map((option) => (
                                        <PillButton
                                            key={option.id}
                                            label={option.label}
                                            active={callFilter === option.id}
                                            onClick={() => setCallFilter(option.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs uppercase tracking-wide text-gray-400">
                                        <th className="py-2 pr-4">Call</th>
                                        <th className="py-2 pr-4">Agent</th>
                                        <th className="py-2 pr-4">QA</th>
                                        <th className="py-2 pr-4">Talk</th>
                                        <th className="py-2 pr-4">Flags / focus</th>
                                        <th className="py-2">Automation</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCalls.length > 0 ? (
                                        filteredCalls.map((call) => {
                                            const sentiment = sentimentStyles[call.sentiment];
                                            return (
                                                <tr
                                                    key={call.id}
                                                    className="border-t border-white/5 last:border-b"
                                                >
                                                    <td className="py-4 pr-4 align-top">
                                                        <p className="font-semibold">{call.id}</p>
                                                        <p className="text-xs text-gray-400">
                                                            {formatDate(call.happenedAt)} · {call.callType}
                                                        </p>
                                                        <p className="mt-1 text-xs text-gray-400">
                                                            {formatDuration(call.durationSec)} •{' '}
                                                            {call.channel}
                                                        </p>
                                                    </td>
                                                    <td className="py-4 pr-4 align-top">
                                                        <p className="font-semibold">{call.agent}</p>
                                                        <p className="text-xs text-gray-400">{call.team}</p>
                                                        <span
                                                            className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${sentiment.className}`}
                                                        >
                                                            {sentiment.label}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 pr-4 align-top">
                                                        <p className="font-semibold">
                                                            {formatScore(call.qaScore)}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            AI assist {formatPercent(call.aiAssistScore, 0)}
                                                        </p>
                                                    </td>
                                                    <td className="py-4 pr-4 align-top">
                                                        <p className="font-semibold">
                                                            {formatPercent(call.talkRatio, 0)}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            HΔ {call.handleTimeDelta > 0 ? '+' : ''}
                                                            {call.handleTimeDelta} min
                                                        </p>
                                                    </td>
                                                    <td className="py-4 pr-4 align-top">
                                                        {call.flaggedReasons.length > 0 ? (
                                                            <ul className="space-y-1 text-xs text-rose-200">
                                                                {call.flaggedReasons.map((reason) => (
                                                                    <li key={reason}>• {reason}</li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <p className="text-xs text-emerald-200">
                                                                No flags
                                                            </p>
                                                        )}
                                                        <p className="mt-2 text-xs text-gray-300">
                                                            Focus: {call.coachingFocus}
                                                        </p>
                                                    </td>
                                                    <td className="py-4 align-top">
                                                        <p className="text-sm text-gray-200">
                                                            {call.automation}
                                                        </p>
                                                        <div className="mt-2 flex flex-wrap gap-1">
                                                            {call.tags.map((tag) => (
                                                                <span
                                                                    key={tag}
                                                                    className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-gray-300"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="py-8 text-center text-sm text-gray-400"
                                            >
                                                No calls match the current filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <aside className="space-y-6">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                        <p className="text-sm text-gray-300">QA focus signals</p>
                        <ul className="mt-4 space-y-4">
                            {data.qaFocus.map((focus) => (
                                <li key={focus.label}>
                                    <div className="flex items-center justify-between text-sm">
                                        <p className="font-semibold">{focus.label}</p>
                                        <p className="text-gray-300">
                                            {formatPercent(focus.passRate, 0)}
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-400">{focus.description}</p>
                                    <div className="mt-2 h-1.5 rounded-full bg-white/10">
                                        <div
                                            className={`h-full rounded-full ${
                                                focus.delta >= 0 ? 'bg-emerald-400' : 'bg-rose-400'
                                            }`}
                                            style={{ width: `${focus.passRate * 100}%` }}
                                        />
                                    </div>
                                    <p
                                        className={`mt-1 text-xs ${
                                            focus.delta >= 0 ? 'text-emerald-200' : 'text-rose-200'
                                        }`}
                                    >
                                        {focus.delta >= 0 ? '+' : ''}
                                        {(focus.delta * 100).toFixed(1)} pts this week
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                        <p className="text-sm text-gray-300">Coaching moments</p>
                        <ul className="mt-4 space-y-4 text-sm">
                            {data.summary.coachingMoments.map((moment) => (
                                <li key={moment.id} className="rounded-xl bg-black/20 p-3">
                                    <div className="flex items-center justify-between">
                                        <p className="font-semibold">{moment.agent}</p>
                                        <span className="text-xs text-gray-400">{moment.team}</span>
                                    </div>
                                    <p className="text-xs text-gray-400">
                                        {moment.id} · {formatScore(moment.qaScore)}
                                    </p>
                                    <p className="mt-2 text-sm text-gray-100">{moment.focus}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-primary/20 to-primary/0 p-6">
                        <p className="text-sm text-gray-300">Netlify automations</p>
                        <ul className="mt-4 space-y-4 text-sm">
                            {data.automations.map((automation) => (
                                <li key={automation.title} className="rounded-xl bg-black/30 p-4">
                                    <div className="flex items-center justify-between text-xs uppercase tracking-wide text-gray-300">
                                        <span>{automation.owner}</span>
                                        <span
                                            className={`rounded-full px-2 py-0.5 ${
                                                automation.status === 'live'
                                                    ? 'bg-emerald-400/20 text-emerald-200'
                                                    : 'bg-amber-400/20 text-amber-200'
                                            }`}
                                        >
                                            {automation.status}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-base font-semibold text-white">
                                        {automation.title}
                                    </p>
                                    <p className="text-sm text-gray-200">{automation.summary}</p>
                                    <p className="mt-2 text-xs text-primary">{automation.metric}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default CallScoringDashboard;
