import type React from 'react';

import type { PolarAreaChartDatum, PolarAreaChartSeries } from '../../../components';

export const chartFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 640 };
export const cardGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', width: '100%' };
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

export const channelData: PolarAreaChartDatum[] = [
    { key: 'search', label: 'Organic search', value: 4200 },
    { key: 'direct', label: 'Direct', value: 2900 },
    { key: 'social', label: 'Social', value: 1850 },
    { key: 'email', label: 'Email', value: 1400 },
    { key: 'referral', label: 'Referral', value: 960 },
    { key: 'ads', label: 'Paid ads', value: 2350, description: 'Search and display campaigns' },
];

export const windData: PolarAreaChartDatum[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((label, i) => ({
    key: label.toLowerCase(),
    label,
    values: {
        calm: [6, 4, 3, 5, 7, 9, 8, 5][i],
        breeze: [8, 5, 4, 6, 10, 14, 12, 7][i],
        strong: [3, 2, 1, 2, 4, 8, 6, 3][i],
    },
}));

export const windSeries: PolarAreaChartSeries[] = [
    { key: 'calm', label: '0 – 10 km/h', color: '#7dd3fc' },
    { key: 'breeze', label: '10 – 25 km/h', color: '#0284c7' },
    { key: 'strong', label: 'Over 25 km/h', color: '#1e3a8a' },
];

export const monthData: PolarAreaChartDatum[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((label, i) => ({
    key: label.toLowerCase(),
    label,
    value: [42, 38, 55, 61, 74, 88, 96, 91, 70, 58, 47, 51][i],
}));

export const skillData: PolarAreaChartDatum[] = [
    { key: 'speed', label: 'Speed', value: 8, color: 'primary' },
    { key: 'quality', label: 'Quality', value: 9, color: 'success' },
    { key: 'cost', label: 'Cost', value: 5, color: 'warning' },
    { key: 'risk', label: 'Risk', value: 3, color: 'danger' },
    { key: 'scope', label: 'Scope', value: 7, color: 'info' },
];

export const createRandom = (seed: number) => {
    let state = seed >>> 0 || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
};

export const randomizeChannels = (seed: number): PolarAreaChartDatum[] => {
    const random = createRandom(seed);
    return channelData.map((datum) => ({ ...datum, value: Math.round(500 + random() * 4500) }));
};
