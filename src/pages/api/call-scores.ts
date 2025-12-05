import type { APIRoute } from 'astro';
import { cacheHeaders } from '../../utils';
import { callScoringDataset, type CallRecord, type CallScoringSummary } from '../../data/call-scoring';

export const prerender = false;

const average = (values: number[]) => {
    if (!values.length) return 0;
    const sum = values.reduce((acc, curr) => acc + curr, 0);
    return sum / values.length;
};

const buildSummary = (calls: CallRecord[]): CallScoringSummary => {
    const flaggedCalls = calls.filter((call) => call.flaggedReasons.length > 0);

    const totals = {
        calls: calls.length,
        flagged: flaggedCalls.length,
        avgQaScore: Number(average(calls.map((call) => call.qaScore)).toFixed(1)),
        avgCsat: Number(average(calls.map((call) => call.csat)).toFixed(2)),
        avgTalkRatio: Number(average(calls.map((call) => call.talkRatio)).toFixed(2)),
        realtimeCoverage: Number(average(calls.map((call) => call.transcriptCoverage)).toFixed(2))
    };

    const teams = Array.from(
        calls.reduce<Map<string, CallRecord[]>>((acc, call) => {
            const entries = acc.get(call.team) ?? [];
            entries.push(call);
            acc.set(call.team, entries);
            return acc;
        }, new Map())
    ).map(([name, rows]) => ({
        name,
        calls: rows.length,
        avgScore: Number(average(rows.map((row) => row.qaScore)).toFixed(1)),
        flaggedRate: Number(
            (rows.filter((row) => row.flaggedReasons.length > 0).length / rows.length).toFixed(2)
        )
    }));

    const triggerCounts = flaggedCalls
        .flatMap((call) => call.flaggedReasons)
        .reduce<Record<string, number>>((acc, trigger) => {
            acc[trigger] = (acc[trigger] ?? 0) + 1;
            return acc;
        }, {});

    const topTriggers = Object.entries(triggerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([label, count]) => ({ label, count }));

    const coachingMoments = [...calls]
        .filter((call) => call.coachingFocus)
        .sort((a, b) => a.qaScore - b.qaScore)
        .slice(0, 3)
        .map((call) => ({
            id: call.id,
            agent: call.agent,
            team: call.team,
            qaScore: call.qaScore,
            focus: call.coachingFocus
        }));

    return {
        totals,
        teams,
        topTriggers,
        coachingMoments
    };
};

export const GET: APIRoute = async () => {
    const summary = buildSummary(callScoringDataset.calls);
    const payload = {
        ...callScoringDataset,
        summary
    };

    const headers = {
        ...cacheHeaders(0.25, ['call-scoring', 'qa-dashboard']),
        'Content-Type': 'application/json'
    };

    return new Response(JSON.stringify(payload), {
        headers
    });
};
