import type React from 'react';

import type { LineChartColor, LineChartDatum, LineChartPointInfo, LineChartSeries } from '../../../charts';

export const captionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.75rem', marginTop: '0.5rem', lineHeight: 1.4 };
export const chartFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 760 };
export const wideFrameStyle: React.CSSProperties = { width: '100%', maxWidth: 960 };
export const cardGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', width: '100%' };

const dayMs = 24 * 60 * 60 * 1000;
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const createRandom = (seed: number) => {
    let state = seed >>> 0 || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
};

const round2 = (value: number) => Math.round(value * 100) / 100;

export const revenueSeries: LineChartSeries[] = [{ key: 'revenue', label: 'Revenue' }];

export const revenueData: LineChartDatum[] = [42, 48, 45, 52, 58, 55, 63, 61, 70, 74, 72, 81].map((revenue, index) => ({ x: months[index], values: { revenue } }));

export const trafficSeries: LineChartSeries[] = [
    { key: 'organic', label: 'Organic' },
    { key: 'paid', label: 'Paid' },
    { key: 'referral', label: 'Referral' },
];

export const trafficData: LineChartDatum[] = months.map((month, index) => ({
    x: month,
    values: {
        organic: Math.round(320 + index * 18 + Math.sin(index / 1.6) * 40),
        paid: Math.round(210 + Math.cos(index / 2) * 60 + index * 6),
        referral: Math.round(90 + index * 9 + Math.sin(index) * 18),
    },
}));

export const curveData: LineChartDatum[] = [12, 28, 22, 40, 34, 52, 30, 46, 60, 44].map((value, index) => ({ x: index + 1, values: { value } }));
export const curveSeries: LineChartSeries[] = [{ key: 'value', label: 'Value' }];

export const energySeries: LineChartSeries[] = [
    { key: 'solar', label: 'Solar', color: '#d97706' },
    { key: 'wind', label: 'Wind', color: '#0284c7' },
    { key: 'hydro', label: 'Hydro', color: '#0d9488' },
    { key: 'gas', label: 'Gas', color: '#7c3aed' },
];

export const energyData: LineChartDatum[] = Array.from({ length: 24 }, (_, hour) => {
    const sun = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
    return {
        x: `${String(hour).padStart(2, '0')}:00`,
        values: {
            solar: round2(sun * 48),
            wind: round2(22 + Math.sin(hour / 3) * 8),
            hydro: 18,
            gas: round2(30 + Math.cos((hour / 24) * Math.PI * 2) * 12),
        },
    };
});

export const startOfYear = Date.UTC(2026, 0, 1);

export const visitorSeries: LineChartSeries[] = [
    { key: 'visitors', label: 'Visitors', area: true },
    { key: 'signups', label: 'Sign-ups', axis: 'secondary', color: '#db2777', curve: 'smooth' },
];

export const visitorData: LineChartDatum[] = (() => {
    const random = createRandom(7);
    return Array.from({ length: 120 }, (_, day) => {
        const date = new Date(startOfYear + day * dayMs);
        const weekday = date.getUTCDay();
        const weekend = weekday === 0 || weekday === 6;
        const base = 1800 + day * 9 + (weekend ? -520 : 0);
        const visitors = Math.round(base + random() * 260);
        return { x: date, values: { visitors, signups: Math.round(visitors * (0.03 + random() * 0.012)) } };
    });
})();

export const weekendBands = (() => {
    const bands: { from: Date; to: Date }[] = [];
    for (let day = 0; day < 120; day++) {
        const date = new Date(startOfYear + day * dayMs);
        if (date.getUTCDay() === 6) bands.push({ from: date, to: new Date(date.getTime() + 2 * dayMs) });
    }
    return bands;
})();

export const releaseDate = new Date(Date.UTC(2026, 1, 16));
export const outageDate = new Date(Date.UTC(2026, 3, 2));

export const sensorSeries: LineChartSeries[] = [
    { key: 'temperature', label: 'Temperature' },
    { key: 'humidity', label: 'Humidity', axis: 'secondary', lineStyle: 'dashed' },
];

export const createSensorData = (count: number, seed = 11): LineChartDatum[] => {
    const random = createRandom(seed);
    const start = Date.UTC(2026, 0, 1);
    const step = 60 * 1000;
    let temperature = 21;
    let humidity = 48;
    const data: LineChartDatum[] = new Array(count);
    for (let i = 0; i < count; i++) {
        temperature += (random() - 0.5) * 0.4 + Math.sin(i / 720) * 0.02;
        humidity += (random() - 0.5) * 0.6;
        humidity = Math.min(90, Math.max(20, humidity));
        const spike = random() > 0.9995 ? (random() > 0.5 ? 6 : -6) : 0;
        data[i] = { x: start + i * step, values: { temperature: round2(temperature + spike), humidity: round2(humidity) } };
    }
    return data;
};

export const growthSeries: LineChartSeries[] = [
    { key: 'users', label: 'Users' },
    { key: 'revenue', label: 'Revenue ($)', color: '#0d9488' },
];

export const growthData: LineChartDatum[] = Array.from({ length: 12 }, (_, i) => ({
    x: 2015 + i,
    values: { users: Math.round(120 * 2.1 ** i), revenue: Math.round(900 * 1.9 ** i) },
}));

export const temperatureSeries: LineChartSeries[] = [
    {
        key: 'temp',
        label: 'Temperature',
        curve: 'smooth',
        area: true,
        zones: [
            { until: 0, color: '#0284c7' },
            { until: 25, color: '#15803d' },
            { color: '#dc2626' },
        ],
    },
];

export const temperatureData: LineChartDatum[] = Array.from({ length: 52 }, (_, week) => ({
    x: `W${week + 1}`,
    values: { temp: round2(12 - Math.cos((week / 52) * Math.PI * 2) * 18 + Math.sin(week) * 2) },
}));

export const profitSeries: LineChartSeries[] = [{ key: 'profit', label: 'Net profit', area: true, curve: 'smooth', zones: [{ until: 0, color: 'danger' }, { color: 'success' }] }];

export const profitData: LineChartDatum[] = [4.2, -2.1, 6, 3.4, -5.25, 8.1, 2.6, -1.4, 5.9, 7.3, 9.2, 6.8].map((profit, index) => ({ x: months[index], values: { profit } }));

export const colorAboveLimit = (info: LineChartPointInfo): LineChartColor | undefined => (info.value > 75 ? 'danger' : undefined);

export const forecastSeries: LineChartSeries[] = [
    { key: 'actual', label: 'Actual', marker: 'circle' },
    { key: 'forecast', label: 'Forecast', lineStyle: 'dashed', marker: 'none', color: '#7c3aed' },
];

export const forecastData: LineChartDatum[] = months.map((month, index) => ({
    x: month,
    values: {
        actual: index <= 7 ? 40 + index * 4 + (index % 3) * 3 : null,
        forecast: index >= 7 ? 40 + index * 4.4 + 2 : null,
    },
}));

export const gapSeries: LineChartSeries[] = [
    { key: 'a', label: 'Gaps' },
    { key: 'b', label: 'Connected', connectNulls: true, color: '#0d9488' },
];

export const gapData: LineChartDatum[] = [
    [10, 20],
    [14, 22],
    [null, null],
    [18, 27],
    [null, 25],
    [null, null],
    [24, 31],
    [21, null],
    [null, 30],
    [28, 34],
    [30, 33],
    [null, 37],
].map(([a, b], index) => ({ x: index + 1, values: { a, b } }));

export const stockSeries: LineChartSeries[] = [
    { key: 'nova', label: 'Nova Systems' },
    { key: 'orbit', label: 'Orbit Labs' },
    { key: 'zephyr', label: 'Zephyr Energy' },
    { key: 'lumen', label: 'Lumen Health' },
];

export const stockData: LineChartDatum[] = (() => {
    const random = createRandom(23);
    const prices = [100, 100, 100, 100];
    return Array.from({ length: 60 }, (_, day) => {
        prices.forEach((price, i) => {
            prices[i] = round2(price * (1 + (random() - 0.48 + i * 0.002) * 0.04));
        });
        return { x: new Date(startOfYear + day * dayMs), values: { nova: prices[0], orbit: prices[1], zephyr: prices[2], lumen: prices[3] } };
    });
})();

export const formatCurrency = (value: number): string => `$${value.toFixed(2)}`;
export const formatThousands = (value: number): string => (Math.abs(value) >= 1000 ? `${round2(value / 1000)}k` : String(round2(value)));

export const teamVelocitySeries: LineChartSeries[] = [
    { key: 'shipped', label: 'Stories shipped', area: true, curve: 'smooth' },
    { key: 'planned', label: 'Stories planned', lineStyle: 'dashed', marker: 'none' },
];

export const teamVelocityData: LineChartDatum[] = [
    { x: 'Jane Cooper', image: 'https://i.pravatar.cc/96?u=jane-cooper', values: { shipped: 14, planned: 12 } },
    { x: 'Wade Warren', image: 'https://i.pravatar.cc/96?u=wade-warren', values: { shipped: 11, planned: 13 } },
    { x: 'Esther Howard', image: 'https://i.pravatar.cc/96?u=esther-howard', values: { shipped: 16, planned: 15 } },
    { x: 'Cameron Williamson', image: 'https://example.invalid/avatars/cameron.png', values: { shipped: 9, planned: 10 } },
    { x: 'Brooklyn Simmons', image: 'https://i.pravatar.cc/96?u=brooklyn-simmons', values: { shipped: 12, planned: 11 } },
    { x: 'Leslie Alexander', image: { name: 'Leslie Alexander', shape: 'rounded' }, values: { shipped: 8, planned: 9 } },
    { x: 'Guy Hawkins', image: 'https://i.pravatar.cc/96?u=guy-hawkins', values: { shipped: 13, planned: 12 } },
];

export const deploySeries: LineChartSeries[] = [{ key: 'deploys', label: 'Deployments', curve: 'smooth', area: true }];

export const deployData: LineChartDatum[] = (() => {
    const random = createRandom(23);
    return Array.from({ length: 28 }, (_, day) => {
        const weekday = new Date(startOfYear + day * dayMs).getUTCDay();
        const weekend = weekday === 0 || weekday === 6;
        return { x: new Date(startOfYear + day * dayMs), values: { deploys: weekend ? Math.round(random() * 2) : 6 + Math.round(random() * 8) } };
    });
})();
