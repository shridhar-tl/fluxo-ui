import type React from 'react';

import type { RadarChartDatum, RadarChartSeries } from '../../../components';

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

export const skillSeries: RadarChartSeries[] = [
    { key: 'alex', label: 'Alex' },
    { key: 'sam', label: 'Sam' },
];

export const skillData: RadarChartDatum[] = [
    { key: 'frontend', label: 'Frontend', values: { alex: 88, sam: 62 } },
    { key: 'backend', label: 'Backend', values: { alex: 54, sam: 91 } },
    { key: 'design', label: 'Design', values: { alex: 76, sam: 40 } },
    { key: 'testing', label: 'Testing', values: { alex: 65, sam: 78 } },
    { key: 'devops', label: 'DevOps', values: { alex: 38, sam: 84 } },
    { key: 'communication', label: 'Communication', values: { alex: 82, sam: 70 } },
];

export const productSeries: RadarChartSeries[] = [
    { key: 'ours', label: 'Our product', color: 'primary' },
    { key: 'rivalA', label: 'Competitor A', color: '#d97706' },
    { key: 'rivalB', label: 'Competitor B', color: '#0d9488' },
];

export const productData: RadarChartDatum[] = [
    { key: 'price', label: 'Price', values: { ours: 7, rivalA: 9, rivalB: 5 }, description: 'Higher means cheaper for the same plan' },
    { key: 'speed', label: 'Speed', values: { ours: 9, rivalA: 6, rivalB: 7 } },
    { key: 'features', label: 'Features', values: { ours: 8, rivalA: 7, rivalB: 9 } },
    { key: 'support', label: 'Support', values: { ours: 9, rivalA: 5, rivalB: 6 } },
    { key: 'security', label: 'Security', values: { ours: 8, rivalA: 7, rivalB: 8 } },
    { key: 'usability', label: 'Ease of use', values: { ours: 9, rivalA: 8, rivalB: 6 } },
    { key: 'integrations', label: 'Integrations', values: { ours: 6, rivalA: 8, rivalB: 9 } },
];

export const carSeries: RadarChartSeries[] = [
    { key: 'hatch', label: 'City hatchback' },
    { key: 'suv', label: 'Family SUV' },
];

export const carData: RadarChartDatum[] = [
    { key: 'power', label: 'Power (hp)', values: { hatch: 110, suv: 245 }, max: 300 },
    { key: 'economy', label: 'Economy (mpg)', values: { hatch: 52, suv: 31 }, max: 60 },
    { key: 'seats', label: 'Seats', values: { hatch: 4, suv: 7 }, max: 8 },
    { key: 'boot', label: 'Boot (litres)', values: { hatch: 290, suv: 640 }, max: 800 },
    { key: 'safety', label: 'Safety (stars)', values: { hatch: 4, suv: 5 }, min: 0, max: 5 },
    { key: 'price', label: 'Price ($k)', values: { hatch: 21, suv: 46 }, max: 60 },
];

export const weatherSeries: RadarChartSeries[] = [
    { key: 'seattle', label: 'Seattle', color: '#0284c7' },
    { key: 'phoenix', label: 'Phoenix', color: '#dc2626' },
];

export const weatherData: RadarChartDatum[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => ({
    key: month.toLowerCase(),
    label: month,
    values: {
        seattle: [5.3, 6.1, 8.1, 10.5, 13.9, 16.6, 19.6, 19.8, 16.9, 11.9, 7.8, 5.2][i],
        phoenix: [13.6, 15.4, 18.6, 22.6, 27.6, 32.8, 35.2, 34.6, 31.6, 25.3, 18.3, 13.1][i],
    },
}));

export const createRandom = (seed: number) => {
    let state = seed >>> 0 || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
};

export const randomizeSkills = (seed: number): RadarChartDatum[] => {
    const random = createRandom(seed);
    return skillData.map((datum) => ({ ...datum, values: { alex: Math.round(20 + random() * 80), sam: Math.round(20 + random() * 80) } }));
};
