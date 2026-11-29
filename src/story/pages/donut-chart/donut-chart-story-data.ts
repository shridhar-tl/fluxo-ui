import type React from 'react';

import type { DonutChartDatum } from '../../../components';

export const chartFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 640 };
export const wideFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 860 };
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

export const trafficData: DonutChartDatum[] = [
    { key: 'direct', label: 'Direct', value: 4200 },
    { key: 'search', label: 'Search', value: 3100 },
    { key: 'social', label: 'Social', value: 1600 },
    { key: 'email', label: 'Email', value: 900 },
    { key: 'referral', label: 'Referral', value: 600 },
];

export const budgetData: DonutChartDatum[] = [
    { key: 'housing', label: 'Housing', value: 1650, color: '#4f46e5' },
    { key: 'food', label: 'Food', value: 620, color: '#0d9488' },
    { key: 'transport', label: 'Transport', value: 340, color: '#d97706' },
    { key: 'health', label: 'Health', value: 210, color: '#db2777' },
    { key: 'savings', label: 'Savings', value: 800, color: 'success' },
];

export const storageData: DonutChartDatum[] = [
    { key: 'used', label: 'Used', value: 68, color: 'primary' },
    { key: 'free', label: 'Free', value: 32, color: 'secondary' },
];

export const salesData: DonutChartDatum[] = [
    {
        key: 'hardware',
        label: 'Hardware',
        value: 540,
        description: 'Devices sold through retail and online stores',
        children: [
            { key: 'laptops', label: 'Laptops', value: 300 },
            { key: 'phones', label: 'Phones', value: 160 },
            { key: 'tablets', label: 'Tablets', value: 80 },
        ],
    },
    {
        key: 'software',
        label: 'Software',
        value: 320,
        children: [
            { key: 'licences', label: 'Licences', value: 200 },
            { key: 'subscriptions', label: 'Subscriptions', value: 120 },
        ],
    },
    {
        key: 'services',
        label: 'Services',
        value: 140,
        children: [
            { key: 'support', label: 'Support', value: 90 },
            { key: 'training', label: 'Training', value: 50 },
        ],
    },
];

export const browserData: DonutChartDatum[] = [
    { label: 'Chrome', value: 6420 },
    { label: 'Safari', value: 1880 },
    { label: 'Edge', value: 520 },
    { label: 'Firefox', value: 310 },
    { label: 'Samsung Internet', value: 240 },
    { label: 'Opera', value: 210 },
    { label: 'UC Browser', value: 90 },
    { label: 'Yandex', value: 60 },
    { label: 'Vivaldi', value: 40 },
    { label: 'Brave', value: 35 },
];

export const createRandom = (seed: number) => {
    let state = seed >>> 0 || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
};

export const randomizeTraffic = (seed: number): DonutChartDatum[] => {
    const random = createRandom(seed);
    return trafficData.map((datum) => ({ ...datum, value: Math.round(300 + random() * 4500) }));
};

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatCurrency = (value: number): string => currencyFormatter.format(value);
