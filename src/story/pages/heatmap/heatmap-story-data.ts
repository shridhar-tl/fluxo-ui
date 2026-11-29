import type { CalendarHeatmapDatum, HeatmapCellDatum, HeatmapScheme } from '../../../components';

const createRandom = (seed: number) => {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const pad = (n: number) => String(n).padStart(2, '0');
const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const hours = Array.from({ length: 24 }, (_, h) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'a' : 'p'}`);

const activityRandom = createRandom(7);
export const weeklyActivity: number[][] = weekdays.map((_, day) =>
    hours.map((__, hour) => {
        const workday = day < 5;
        const peak = Math.exp(-((hour - (workday ? 14 : 19)) ** 2) / (workday ? 18 : 10));
        const base = workday ? 80 : 45;
        return Math.round(base * peak + activityRandom() * 12 + (hour > 8 && hour < 18 && workday ? 10 : 0));
    }),
);

const contributionRandom = createRandom(42);
const today = new Date();
today.setHours(0, 0, 0, 0);

export const contributions: CalendarHeatmapDatum[] = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 364 + i);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const roll = contributionRandom();
    const burst = Math.sin(i / 23) > 0.6 ? 2.2 : 1;
    const value = roll < (weekend ? 0.55 : 0.18) ? 0 : Math.round(contributionRandom() * (weekend ? 4 : 11) * burst);
    return { date: toDateKey(date), value };
});

export const contributionTotal = contributions.reduce((sum, d) => sum + (d.value ?? 0), 0);

const quarterRandom = createRandom(99);
export const quarterStart = toDateKey(new Date(today.getFullYear(), today.getMonth() - 2, 1));
export const quarterEnd = toDateKey(new Date(today.getFullYear(), today.getMonth() + 1, 0));
export const workouts: Record<string, number> = {};
for (let i = 0; i < 92; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() - 2, 1 + i);
    if (quarterRandom() > 0.35) workouts[toDateKey(date)] = Math.round(20 + quarterRandom() * 70);
}

export const metrics = ['Revenue', 'Sessions', 'Bounce', 'Conversion', 'Latency', 'Errors', 'NPS'];
export const correlation: number[][] = [
    [1, 0.82, -0.41, 0.77, -0.35, -0.28, 0.52],
    [0.82, 1, -0.22, 0.48, 0.12, 0.09, 0.31],
    [-0.41, -0.22, 1, -0.68, 0.57, 0.44, -0.49],
    [0.77, 0.48, -0.68, 1, -0.46, -0.39, 0.61],
    [-0.35, 0.12, 0.57, -0.46, 1, 0.73, -0.58],
    [-0.28, 0.09, 0.44, -0.39, 0.73, 1, -0.64],
    [0.52, 0.31, -0.49, 0.61, -0.58, -0.64, 1],
];

export const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East', 'Africa'];
export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const salesRandom = createRandom(2024);
const regionWeights = [1, 0.85, 0.95, 0.4, 0.3, 0.18];
export const sales: number[][] = regions.map((_, r) =>
    months.map((__, m) => Math.round((120 + m * 9 + Math.sin(m / 1.8) * 25 + salesRandom() * 40) * regionWeights[r])),
);

export const services = ['auth', 'search', 'checkout', 'catalog', 'payments', 'images', 'reviews', 'emails'];
export const latencyHours = ['00', '03', '06', '09', '12', '15', '18', '21'];
const latencyRandom = createRandom(5);
export const latency: number[][] = services.map((_, s) =>
    latencyHours.map(() => {
        const spike = latencyRandom() > 0.9 ? 18 : 1;
        return Math.round((20 + -Math.log(1 - latencyRandom()) * 60 * (s === 2 || s === 4 ? 3 : 1)) * spike);
    }),
);

export const quarterlyCells: HeatmapCellDatum[] = [
    { x: 'Q1', y: 'North', value: 42 },
    { x: 'Q2', y: 'North', value: 58 },
    { x: 'Q3', y: 'North', value: 61 },
    { x: 'Q4', y: 'North', value: 70 },
    { x: 'Q1', y: 'South', value: 21 },
    { x: 'Q2', y: 'South', value: 18 },
    { x: 'Q2', y: 'South', value: 12 },
    { x: 'Q4', y: 'South', value: 39 },
    { x: 'Q1', y: 'East', value: null },
    { x: 'Q3', y: 'East', value: 33 },
    { x: 'Q4', y: 'East', value: 47 },
    { x: 'Q1', y: 'West', value: 64 },
    { x: 'Q2', y: 'West', value: 72 },
    { x: 'Q3', y: 'West', value: 80 },
    { x: 'Q4', y: 'West', value: 91 },
];

export const raggedRows: (number | null)[][] = [[4, 8, 15, 16, 23, 42], [7, null, 3], [], [12, 5, Number.NaN, 9, Number.POSITIVE_INFINITY, 1]];
export const constantRows: number[][] = [
    [5, 5, 5, 5, 5],
    [5, 5, 5, 5, 5],
];
export const hugeRows: number[][] = [
    [1200, 45000, 980000, 12500000],
    [3_400_000, 760, 89000, 2_100_000_000],
];
export const negativeRows: number[][] = [
    [-12, -8, -30, -4],
    [-22, -15, -2, -40],
];

export const schemeGallery: { scheme: HeatmapScheme; title: string }[] = [
    { scheme: 'primary', title: 'Primary' },
    { scheme: 'success', title: 'Success' },
    { scheme: 'warning', title: 'Warning' },
    { scheme: 'danger', title: 'Danger' },
    { scheme: 'info', title: 'Info' },
    { scheme: 'github', title: 'GitHub' },
    { scheme: 'heat', title: 'Heat' },
    { scheme: 'ocean', title: 'Ocean' },
    { scheme: 'viridis', title: 'Viridis' },
    { scheme: 'magma', title: 'Magma' },
    { scheme: 'diverging', title: 'Diverging' },
    { scheme: 'spectral', title: 'Spectral' },
];

export const galleryRows: number[][] = Array.from({ length: 5 }, (_, r) => Array.from({ length: 14 }, (__, c) => (r * 14 + c) % 23 + Math.round(Math.sin(c + r) * 4)));
