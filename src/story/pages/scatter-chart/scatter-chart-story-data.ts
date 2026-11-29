import type React from 'react';

import type { ScatterChartPoint, ScatterChartSeries } from '../../../components';

export const chartFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 720 };
export const cardGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', width: '100%' };
export const cardStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    padding: '0.75rem',
    borderRadius: '0.75rem',
    border: '1px solid var(--eui-border-subtle)',
    background: 'var(--eui-bg)',
    boxSizing: 'border-box',
};
export const cardTitleStyle: React.CSSProperties = { color: 'var(--eui-text)', fontSize: '0.8125rem', fontWeight: 600 };

export const createRandom = (seed: number) => {
    let state = seed >>> 0 || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
};

const round1 = (value: number) => Math.round(value * 10) / 10;

const normal = (random: () => number) => {
    const u = Math.max(1e-9, random());
    const v = random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const bodyPoints = (seed: number, count: number, height: number, spread: number, offset: number): ScatterChartPoint[] => {
    const random = createRandom(seed);
    return Array.from({ length: count }, (_, i) => {
        const h = height + normal(random) * spread;
        return { key: `p${i}`, x: round1(h), y: round1(h - offset + normal(random) * 6) };
    });
};

export const createBodySeries = (seed: number): ScatterChartSeries[] => [
    { key: 'female', label: 'Female', data: bodyPoints(seed, 60, 164, 7, 104) },
    { key: 'male', label: 'Male', marker: 'diamond', data: bodyPoints(seed + 101, 60, 177, 7, 99) },
];

export const bodySeries = createBodySeries(3);

export const countrySeries: ScatterChartSeries[] = [
    {
        key: 'asia',
        label: 'Asia',
        data: [
            { key: 'cn', label: 'China', x: 12600, y: 78.2, size: 1412 },
            { key: 'in', label: 'India', x: 2410, y: 70.2, size: 1408 },
            { key: 'jp', label: 'Japan', x: 33800, y: 84.5, size: 125 },
            { key: 'id', label: 'Indonesia', x: 4790, y: 67.6, size: 276 },
            { key: 'vn', label: 'Vietnam', x: 4160, y: 73.6, size: 98 },
        ],
    },
    {
        key: 'europe',
        label: 'Europe',
        data: [
            { key: 'de', label: 'Germany', x: 48400, y: 80.6, size: 84 },
            { key: 'fr', label: 'France', x: 40900, y: 82.3, size: 68 },
            { key: 'pl', label: 'Poland', x: 18700, y: 76.5, size: 37 },
            { key: 'es', label: 'Spain', x: 29400, y: 83.0, size: 48 },
        ],
    },
    {
        key: 'africa',
        label: 'Africa',
        data: [
            { key: 'ng', label: 'Nigeria', x: 2160, y: 52.7, size: 218 },
            { key: 'et', label: 'Ethiopia', x: 1030, y: 65.0, size: 123 },
            { key: 'eg', label: 'Egypt', x: 4300, y: 70.2, size: 111 },
            { key: 'za', label: 'South Africa', x: 6770, y: 62.3, size: 60 },
        ],
    },
    {
        key: 'americas',
        label: 'Americas',
        data: [
            { key: 'us', label: 'United States', x: 76300, y: 76.4, size: 333 },
            { key: 'br', label: 'Brazil', x: 8920, y: 72.8, size: 215 },
            { key: 'mx', label: 'Mexico', x: 11500, y: 70.2, size: 128 },
            { key: 'ca', label: 'Canada', x: 55500, y: 81.7, size: 39 },
        ],
    },
];

export const adSpendSeries: ScatterChartSeries[] = (() => {
    const random = createRandom(11);
    const make = (key: string, label: string, slope: number, base: number): ScatterChartSeries => ({
        key,
        label,
        data: Array.from({ length: 24 }, (_, i) => {
            const spend = 4 + i * 4 + random() * 3;
            return { key: `${key}${i}`, x: round1(spend), y: round1(base + spend * slope + normal(random) * 14) };
        }),
    });
    return [make('search', 'Search ads', 2.4, 20), make('social', 'Social ads', 1.3, 30)];
})();

export const phillipsSeries: ScatterChartSeries[] = [
    {
        key: 'curve',
        label: '2015 – 2024',
        showLine: true,
        valueLabels: true,
        data: [
            { label: '2015', x: 5.3, y: 0.1 },
            { label: '2016', x: 4.9, y: 1.3 },
            { label: '2017', x: 4.4, y: 2.1 },
            { label: '2018', x: 3.9, y: 2.4 },
            { label: '2019', x: 3.7, y: 1.8 },
            { label: '2020', x: 8.1, y: 1.2 },
            { label: '2021', x: 5.4, y: 4.7 },
            { label: '2022', x: 3.6, y: 8.0 },
            { label: '2023', x: 3.6, y: 4.1 },
            { label: '2024', x: 4.0, y: 2.9 },
        ],
    },
];

export const projectSeries: ScatterChartSeries[] = [
    {
        key: 'projects',
        label: 'Projects',
        data: [
            { key: 'a', label: 'Billing revamp', x: 8, y: 9, color: 'success', description: 'Quick win with large impact' },
            { key: 'b', label: 'Search index', x: 6, y: 7, color: 'success' },
            { key: 'c', label: 'Data warehouse', x: 2, y: 8.5, color: 'warning', description: 'Big bet, plan carefully' },
            { key: 'd', label: 'New onboarding', x: 3, y: 6.5, color: 'warning' },
            { key: 'e', label: 'Logo refresh', x: 9, y: 2.5, color: 'info' },
            { key: 'f', label: 'Dark mode', x: 7, y: 3.5, color: 'info' },
            { key: 'g', label: 'Legacy rewrite', x: 1.5, y: 2, color: 'danger', description: 'Avoid for now' },
            { key: 'h', label: 'Plugin API', x: 3.5, y: 3, color: 'danger' },
        ],
    },
];

export const createLargeSeries = (count: number): ScatterChartSeries[] => {
    const random = createRandom(29);
    const clusters = [
        { key: 'a', label: 'Cluster A', cx: 20, cy: 30, s: 6 },
        { key: 'b', label: 'Cluster B', cx: 55, cy: 65, s: 9 },
        { key: 'c', label: 'Cluster C', cx: 75, cy: 25, s: 5 },
    ];
    return clusters.map((c) => ({
        key: c.key,
        label: c.label,
        markerSize: 3,
        data: Array.from({ length: Math.round(count / clusters.length) }, (_, i) => ({
            key: `${c.key}${i}`,
            x: round1(c.cx + normal(random) * c.s),
            y: round1(c.cy + normal(random) * c.s),
        })),
    }));
};

export const randomizeBubbles = (seed: number): ScatterChartSeries[] => {
    const random = createRandom(seed);
    return countrySeries.map((s) => ({
        ...s,
        data: s.data.map((p) => ({
            ...p,
            x: Math.round((p.x ?? 1000) * (0.7 + random() * 0.6)),
            y: round1((p.y ?? 60) + (random() - 0.5) * 6),
            size: Math.round((p.size ?? 50) * (0.6 + random() * 0.8)),
        })),
    }));
};
