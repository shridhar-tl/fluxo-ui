import type React from 'react';

import type { BarChartBarInfo, BarChartColor, BarChartDatum, BarChartSeries } from '../../../charts';

export const captionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.75rem', marginTop: '0.5rem', lineHeight: 1.4 };

export const chartFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 720 };

export const revenueSeries: BarChartSeries[] = [{ key: 'revenue', label: 'Revenue' }];

export const revenueData: BarChartDatum[] = [
    { label: 'Jan', values: { revenue: 42 } },
    { label: 'Feb', values: { revenue: 48 } },
    { label: 'Mar', values: { revenue: 45 } },
    { label: 'Apr', values: { revenue: 52 } },
    { label: 'May', values: { revenue: 58 } },
    { label: 'Jun', values: { revenue: 55 } },
    { label: 'Jul', values: { revenue: 63 } },
    { label: 'Aug', values: { revenue: 61 } },
    { label: 'Sep', values: { revenue: 70 } },
    { label: 'Oct', values: { revenue: 74 } },
    { label: 'Nov', values: { revenue: 72 } },
    { label: 'Dec', values: { revenue: 81 } },
];

export const returnSeries: BarChartSeries[] = [{ key: 'return', label: 'Annual return' }];

export const benchmarkRate = 7;

export const returnData: BarChartDatum[] = [
    { key: 'nova', label: 'Nova Systems', values: { return: 18.4 } },
    { key: 'orbit', label: 'Orbit Labs', values: { return: 4.2 } },
    { key: 'zephyr', label: 'Zephyr Energy', values: { return: 9.75 } },
    { key: 'lumen', label: 'Lumen Health', values: { return: 12.1 } },
    { key: 'krato', label: 'Krato Mining', values: { return: -6.3 } },
    { key: 'aster', label: 'Aster Retail', values: { return: 6.8 } },
    { key: 'helio', label: 'Helio Logistics', values: { return: -2.45 } },
];

export const colorByBenchmark = (info: BarChartBarInfo): BarChartColor => (info.value < 0 ? 'danger' : info.value >= benchmarkRate ? 'success' : 'warning');

export const formatPercent = (value: number): string => `${value.toFixed(2).replace(/\.?0+$/, '')}%`;

export const channelSeries: BarChartSeries[] = [
    { key: 'organic', label: 'Organic' },
    { key: 'paid', label: 'Paid' },
    { key: 'referral', label: 'Referral' },
];

export const channelData: BarChartDatum[] = [
    { label: 'Q1', values: { organic: 320, paid: 180, referral: 90 } },
    { label: 'Q2', values: { organic: 360, paid: 210, referral: 110 } },
    { label: 'Q3', values: { organic: 410, paid: 190, referral: 140 } },
    { label: 'Q4', values: { organic: 450, paid: 240, referral: 160 } },
];

export const cashFlowSeries: BarChartSeries[] = [
    { key: 'inflow', label: 'Inflow', color: 'success' },
    { key: 'outflow', label: 'Outflow', color: 'danger' },
];

export const cashFlowData: BarChartDatum[] = [
    { label: 'Jan', values: { inflow: 42, outflow: -30 } },
    { label: 'Feb', values: { inflow: 38, outflow: -41 } },
    { label: 'Mar', values: { inflow: 51, outflow: -35 } },
    { label: 'Apr', values: { inflow: 47, outflow: -52 } },
    { label: 'May', values: { inflow: 60, outflow: -38 } },
    { label: 'Jun', values: { inflow: 55, outflow: -44 } },
];

export const profitSeries: BarChartSeries[] = [{ key: 'profit', label: 'Net profit' }];

export const profitData: BarChartDatum[] = [
    { label: 'Jan', values: { profit: 4.2 } },
    { label: 'Feb', values: { profit: -2.1 } },
    { label: 'Mar', values: { profit: 6 } },
    { label: 'Apr', values: { profit: 3.4 } },
    { label: 'May', values: { profit: -5.25 } },
    { label: 'Jun', values: { profit: 8.1 } },
    { label: 'Jul', values: { profit: 2.6 } },
    { label: 'Aug', values: { profit: -1.4 } },
];

export const colorBySign = (info: BarChartBarInfo): BarChartColor => (info.value < 0 ? 'danger' : 'success');

export const salesSeries: BarChartSeries[] = [
    { key: 'online', label: 'Online', color: 'primary' },
    { key: 'store', label: 'In store', color: '#0d9488' },
];

export const salesData: BarChartDatum[] = [
    { key: 'north', label: 'North', values: { online: 128400, store: 96200 } },
    { key: 'south', label: 'South', values: { online: 94300, store: 118750 } },
    { key: 'east', label: 'East', values: { online: 152900, store: 87400 } },
    { key: 'west', label: 'West', values: { online: 110250, store: 131600 } },
];

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const formatCurrency = (value: number): string => currencyFormatter.format(value);
export const formatCompactCurrency = (value: number): string => `$${compactFormatter.format(value)}`;

export const taskSeries: BarChartSeries[] = [{ key: 'tasks', label: 'Open tasks', color: 'info' }];

export const taskData: BarChartDatum[] = [
    { key: 'design', label: 'Design', values: { tasks: 12 } },
    { key: 'frontend', label: 'Frontend', values: { tasks: 27 } },
    { key: 'backend', label: 'Backend', values: { tasks: 19 } },
    { key: 'qa', label: 'QA', values: { tasks: 8 } },
    { key: 'ops', label: 'Ops', values: { tasks: 5 } },
];

export const singleSeries: BarChartSeries[] = [{ key: 'value', label: 'Value' }];

const pick = (values: (number | null | undefined)[], labels: string[]): BarChartDatum[] => labels.map((label, i) => ({ label, values: { value: values[i] } }));

export const emptyData: BarChartDatum[] = [];
export const nullData = pick([null, undefined, null], ['A', 'B', 'C']);
export const invalidData = pick([12, Number.NaN, Number.POSITIVE_INFINITY, 7, Number.NEGATIVE_INFINITY], ['Valid', 'NaN', 'Infinity', 'Valid', '-Infinity']);
export const zeroData = pick([0, 0, 0, 0], ['North', 'South', 'East', 'West']);
export const singleDatum = pick([42], ['Only category']);
export const negativeData = pick([-12, -4.5, -20, -8], ['Q1', 'Q2', 'Q3', 'Q4']);
export const mixedData = pick([14, -6, 0, 9, -11, 3], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
export const zeroGapData = pick([8, 0, 5, 0, 11], ['A', 'B (zero)', 'C', 'D (zero)', 'E']);
export const clippedData = pick([35, 120, 60, -40, 85, 150], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);

export const longLabelData = pick(
    [64, 41, 28, 17],
    [
        'Enterprise customers in the Asia Pacific region',
        'Small and medium businesses across Europe and Africa',
        'Public sector and education',
        'Individual developers and hobbyists',
    ],
);

export const manyCategoryData: BarChartDatum[] = Array.from({ length: 60 }, (_, i) => ({
    label: `Day ${i + 1}`,
    values: { value: Math.round(40 + 25 * Math.sin(i / 4) + (i % 7) * 3) },
}));

export const manyRowsData: BarChartDatum[] = Array.from({ length: 18 }, (_, i) => ({
    label: `Store ${String.fromCharCode(65 + i)}`,
    values: { value: Math.round(30 + 50 * Math.abs(Math.cos(i / 3))) },
}));

export const stackedMixedSeries: BarChartSeries[] = [
    { key: 'gain', label: 'Gains', color: 'success' },
    { key: 'fees', label: 'Fees', color: 'warning' },
    { key: 'loss', label: 'Losses', color: 'danger' },
];

export const stackedMixedData: BarChartDatum[] = [
    { label: 'Jan', values: { gain: 12, fees: -2, loss: -5 } },
    { label: 'Feb', values: { gain: 8, fees: -1.5, loss: -9 } },
    { label: 'Mar', values: { gain: 15, fees: 1, loss: -3 } },
    { label: 'Apr', values: { gain: 6, fees: -2.5, loss: -12 } },
];

export const budgetSeries: BarChartSeries[] = [
    { key: 'planHardware', label: 'Planned hardware', color: '#93c5fd', stack: 'plan' },
    { key: 'planServices', label: 'Planned services', color: '#c4b5fd', stack: 'plan' },
    { key: 'actualHardware', label: 'Actual hardware', color: 'primary', stack: 'actual' },
    { key: 'actualServices', label: 'Actual services', color: '#7c3aed', stack: 'actual' },
];

export const budgetData: BarChartDatum[] = [
    { label: 'Q1', values: { planHardware: 120, planServices: 80, actualHardware: 110, actualServices: 95 } },
    { label: 'Q2', values: { planHardware: 140, planServices: 90, actualHardware: 150, actualServices: 85 } },
    { label: 'Q3', values: { planHardware: 130, planServices: 100, actualHardware: 120, actualServices: 120 } },
    { label: 'Q4', values: { planHardware: 160, planServices: 110, actualHardware: 170, actualServices: 105 } },
];

export const countrySeries: BarChartSeries[] = [{ key: 'users', label: 'Active users', color: 'info' }];

const countryUsers: [string, number][] = [
    ['United States', 8200],
    ['United Kingdom', 4100],
    ['Germany', 3900],
    ['India', 6100],
    ['Brazil', 2800],
    ['Japan', 3300],
    ['South Africa', 1200],
    ['Australia', 1900],
    ['Canada', 2600],
    ['Netherlands', 1500],
    ['Singapore', 1100],
    ['Mexico', 1700],
    ['Indonesia', 2100],
    ['New Zealand', 600],
];

export const countryData: BarChartDatum[] = countryUsers.map(([label, users]) => ({ key: label, label, values: { users } }));

export const comboSeries: BarChartSeries[] = [
    { key: 'revenue', label: 'Revenue', color: 'primary' },
    { key: 'cost', label: 'Cost', color: '#94a3b8' },
    { key: 'margin', label: 'Margin', type: 'line', axis: 'secondary', curve: 'smooth', color: '#d97706', marker: 'circle' },
];

export const comboData: BarChartDatum[] = [
    { label: 'Jan', values: { revenue: 42, cost: 30, margin: 28.6 } },
    { label: 'Feb', values: { revenue: 48, cost: 33, margin: 31.3 } },
    { label: 'Mar', values: { revenue: 45, cost: 34, margin: 24.4 } },
    { label: 'Apr', values: { revenue: 52, cost: 35, margin: 32.7 } },
    { label: 'May', values: { revenue: 58, cost: 37, margin: 36.2 } },
    { label: 'Jun', values: { revenue: 55, cost: 38, margin: 30.9 } },
    { label: 'Jul', values: { revenue: 63, cost: 40, margin: 36.5 } },
    { label: 'Aug', values: { revenue: 61, cost: 41, margin: 32.8 } },
];

export const trafficSeries: BarChartSeries[] = [
    { key: 'visits', label: 'Visits', color: 'info' },
    { key: 'target', label: 'Target', type: 'line', curve: 'step', dashed: true, marker: 'none', color: 'danger' },
    { key: 'trend', label: 'Trend', type: 'line', curve: 'smooth', area: true, marker: 'diamond', color: '#7c3aed', connectNulls: true },
];

export const trafficData: BarChartDatum[] = [
    { label: 'Mon', values: { visits: 320, target: 300, trend: 310 } },
    { label: 'Tue', values: { visits: 410, target: 300, trend: 350 } },
    { label: 'Wed', values: { visits: 280, target: 350, trend: null } },
    { label: 'Thu', values: { visits: 460, target: 350, trend: 390 } },
    { label: 'Fri', values: { visits: 520, target: 400, trend: 440 } },
    { label: 'Sat', values: { visits: 240, target: 400, trend: 400 } },
    { label: 'Sun', values: { visits: 210, target: 400, trend: 360 } },
];

export const goalSeries: BarChartSeries[] = [{ key: 'progress', label: 'Progress' }];

export const goalData: BarChartDatum[] = [
    { label: 'Design', values: { progress: 92 } },
    { label: 'Backend', values: { progress: 68 } },
    { label: 'Frontend', values: { progress: 74 } },
    { label: 'QA', values: { progress: 41 } },
    { label: 'Docs', values: { progress: 23 } },
];

export const patternSeries: BarChartSeries[] = [
    { key: 'solar', label: 'Solar', color: '#d97706', pattern: 'dots' },
    { key: 'wind', label: 'Wind', color: '#0284c7', pattern: 'stripes' },
    { key: 'hydro', label: 'Hydro', color: '#0d9488', pattern: 'crosshatch' },
];

export const patternData: BarChartDatum[] = [
    { label: '2021', values: { solar: 18, wind: 26, hydro: 31 } },
    { label: '2022', values: { solar: 24, wind: 29, hydro: 30 } },
    { label: '2023', values: { solar: 31, wind: 33, hydro: 28 } },
    { label: '2024', values: { solar: 39, wind: 36, hydro: 29 } },
];

export const highlightData: BarChartDatum[] = [
    { label: 'Chrome', values: { share: 64.7 } },
    { label: 'Safari', values: { share: 18.6 } },
    { label: 'Edge', values: { share: 5.3 } },
    { label: 'Firefox', values: { share: 2.7 } },
    { label: 'Opera', values: { share: 2.2 } },
    { label: 'Other', values: { share: 6.5 }, color: 'secondary' },
];

export const shareSeries: BarChartSeries[] = [{ key: 'share', label: 'Market share' }];

export const formatWholePercent = (value: number): string => `${Math.round(value)}%`;

export const authorSeries: BarChartSeries[] = [
    { key: 'merged', label: 'Merged', color: 'success', stack: 'prs' },
    { key: 'open', label: 'Open', color: 'warning', stack: 'prs' },
    { key: 'declined', label: 'Declined', color: 'danger', stack: 'prs' },
    { key: 'age', label: 'Avg. age (days)', type: 'line', axis: 'secondary', color: 'info', curve: 'smooth' },
];

const authorRow = (key: string, label: string, image: BarChartDatum['image'], merged: number, open: number, declined: number, age: number): BarChartDatum => ({
    key,
    label,
    image,
    values: { merged, open, declined, age },
});

export const authorData: BarChartDatum[] = [
    authorRow('jane', 'Jane Cooper', 'https://i.pravatar.cc/96?u=jane-cooper', 24, 4, 2, 3.2),
    authorRow('wade', 'Wade Warren', 'https://i.pravatar.cc/96?u=wade-warren', 19, 6, 1, 4.8),
    authorRow('esther', 'Esther Howard', 'https://i.pravatar.cc/96?u=esther-howard', 17, 2, 3, 2.1),
    authorRow('cameron', 'Cameron Williamson', 'https://example.invalid/avatars/cameron.png', 15, 5, 0, 6.4),
    authorRow('brooklyn', 'Brooklyn Simmons', 'https://i.pravatar.cc/96?u=brooklyn-simmons', 12, 3, 2, 3.9),
    authorRow('leslie', 'Leslie Alexander', { name: 'Leslie Alexander' }, 9, 1, 1, 1.7),
    authorRow('guy', 'Guy Hawkins', 'https://i.pravatar.cc/96?u=guy-hawkins', 7, 4, 0, 7.5),
    authorRow('kristin', 'Kristin Watson', 'https://i.pravatar.cc/96?u=kristin-watson', 5, 2, 1, 5.3),
];

export const reviewerSeries: BarChartSeries[] = [
    { key: 'approved', label: 'Approved', color: 'success', stack: 'reviews' },
    { key: 'changes', label: 'Changes requested', color: 'warning', stack: 'reviews' },
];

export interface ReviewerRow {
    key: string;
    name: string;
    team: string;
    avatar: string;
    trend: number;
}

export const reviewerRows: ReviewerRow[] = [
    { key: 'jane', name: 'Jane Cooper', team: 'Platform', avatar: 'https://i.pravatar.cc/96?u=jane-cooper', trend: 12 },
    { key: 'esther', name: 'Esther Howard', team: 'Mobile', avatar: 'https://i.pravatar.cc/96?u=esther-howard', trend: -8 },
    { key: 'wade', name: 'Wade Warren', team: 'Payments', avatar: 'https://i.pravatar.cc/96?u=wade-warren', trend: 4 },
    { key: 'guy', name: 'Guy Hawkins', team: 'Platform', avatar: 'https://i.pravatar.cc/96?u=guy-hawkins', trend: 0 },
    { key: 'kristin', name: 'Kristin Watson', team: 'Web', avatar: 'https://i.pravatar.cc/96?u=kristin-watson', trend: -3 },
];

const reviewCounts: Record<string, [number, number]> = { jane: [31, 6], esther: [26, 9], wade: [22, 4], guy: [15, 7], kristin: [11, 2] };

export const reviewerData: BarChartDatum[] = reviewerRows.map((row) => ({
    key: row.key,
    label: row.name,
    image: row.avatar,
    values: { approved: reviewCounts[row.key][0], changes: reviewCounts[row.key][1] },
}));

export interface ResolutionBucket {
    fromHours: number;
    toHours: number;
    merged: number;
    declined: number;
}

const bucketEdges = [0, 4, 8, 16, 24, 48, 72, 120, 168, 336];
const mergedCounts = [6, 14, 21, 18, 15, 9, 6, 3, 2];
const declinedCounts = [1, 2, 3, 2, 4, 3, 2, 1, 1];

export const resolutionBuckets: ResolutionBucket[] = mergedCounts.map((merged, i) => ({ fromHours: bucketEdges[i], toHours: bucketEdges[i + 1], merged, declined: declinedCounts[i] }));

export const formatHours = (hours: number): string => (hours < 24 ? `${hours}h` : `${Math.round((hours / 24) * 10) / 10}d`);

export const resolutionSeries: BarChartSeries[] = [
    { key: 'merged', label: 'Merged', color: 'success', stack: 'prs' },
    { key: 'declined', label: 'Declined', color: 'danger', stack: 'prs' },
];

export const resolutionData: BarChartDatum[] = resolutionBuckets.map((bucket) => ({
    key: `${bucket.fromHours}`,
    label: `Resolved in ${formatHours(bucket.fromHours)} to ${formatHours(bucket.toHours)}`,
    values: { merged: bucket.merged, declined: bucket.declined },
}));

export const hoursToCategory = (hours: number): number => {
    const index = resolutionBuckets.findIndex((bucket) => hours <= bucket.toHours);
    if (index < 0) return resolutionBuckets.length - 0.5;
    const bucket = resolutionBuckets[index];
    return index - 0.5 + (hours - bucket.fromHours) / (bucket.toHours - bucket.fromHours);
};
