import type React from 'react';


import { HeartFilledIcon, StarFilledIcon, UserFilledIcon } from '../../../assets/icons';
import type { WaffleAnimation, WaffleFillDirection, WaffleLegendPosition, WafflePattern, WaffleSegment, WaffleShape, WaffleStartCorner, WaffleVariant } from '../../../components';
import { formatDecimal } from '../../story-format';

export const trafficSources: WaffleSegment[] = [
    { id: 'organic', label: 'Organic search', value: 46 },
    { id: 'direct', label: 'Direct', value: 24 },
    { id: 'referral', label: 'Referral', value: 17 },
    { id: 'social', label: 'Social', value: 13 },
];

export const budgetSplit: WaffleSegment[] = [
    { id: 'engineering', label: 'Engineering', value: 412000, color: 'var(--eui-primary)' },
    { id: 'marketing', label: 'Marketing', value: 186000, color: '#f59e0b' },
    { id: 'sales', label: 'Sales', value: 154000, color: '#10b981' },
    { id: 'support', label: 'Support', value: 96000, color: '#8b5cf6' },
    { id: 'admin', label: 'Operations', value: 52000, color: '#06b6d4' },
];

export const deviceShare: WaffleSegment[] = [
    { id: 'mobile', label: 'Mobile', value: 58 },
    { id: 'desktop', label: 'Desktop', value: 35 },
    { id: 'tablet', label: 'Tablet', value: 7 },
];

export const surveyPeople: WaffleSegment[] = [
    { id: 'promoters', label: 'Promoters', value: 2350, color: '#15803d', icon: UserFilledIcon },
    { id: 'passives', label: 'Passives', value: 1275, color: '#b45309', icon: UserFilledIcon },
    { id: 'detractors', label: 'Detractors', value: 640, color: '#dc2626', icon: UserFilledIcon },
];

export const reviewRatings: WaffleSegment[] = [
    { id: 'five', label: '5 stars', value: 31, color: '#f59e0b', icon: StarFilledIcon },
    { id: 'four', label: '4 stars', value: 12, color: '#fbbf24', icon: StarFilledIcon },
    { id: 'low', label: '3 stars or fewer', value: 7, color: '#94a3b8', icon: StarFilledIcon },
];

export const donationHearts: WaffleSegment[] = [{ id: 'raised', label: 'Raised', value: 7350, color: '#ec4899', icon: HeartFilledIcon }];

export const energyMix: WaffleSegment[] = [
    { id: 'solar', label: 'Solar', value: 31.4, color: '#f59e0b' },
    { id: 'wind', label: 'Wind', value: 24.8, color: '#06b6d4' },
    { id: 'hydro', label: 'Hydro', value: 14.2, color: '#3b82f6' },
    { id: 'gas', label: 'Natural gas', value: 18.6, color: '#94a3b8' },
    { id: 'coal', label: 'Coal', value: 11, color: '#475569' },
];

export const seatSales: WaffleSegment[] = [{ id: 'sold', label: 'Sold', value: 132, color: 'var(--eui-primary)' }];

export const shapeOptions: { label: string; value: WaffleShape }[] = [
    { label: 'Rounded', value: 'rounded' },
    { label: 'Square', value: 'square' },
    { label: 'Circle', value: 'circle' },
    { label: 'Diamond', value: 'diamond' },
];

export const variantOptions: { label: string; value: WaffleVariant }[] = [
    { label: 'Solid', value: 'solid' },
    { label: 'Soft', value: 'soft' },
    { label: 'Outline', value: 'outline' },
];

export const directionOptions: { label: string; value: WaffleFillDirection }[] = [
    { label: 'Row', value: 'row' },
    { label: 'Column', value: 'column' },
];

export const cornerOptions: { label: string; value: WaffleStartCorner }[] = [
    { label: 'Top left', value: 'top-left' },
    { label: 'Top right', value: 'top-right' },
    { label: 'Bottom left', value: 'bottom-left' },
    { label: 'Bottom right', value: 'bottom-right' },
];

export const patternOptions: { label: string; value: WafflePattern }[] = [
    { label: 'Linear', value: 'linear' },
    { label: 'Snake', value: 'snake' },
];

export const legendOptions: { label: string; value: WaffleLegendPosition }[] = [
    { label: 'Bottom', value: 'bottom' },
    { label: 'Top', value: 'top' },
    { label: 'Right', value: 'right' },
    { label: 'Left', value: 'left' },
    { label: 'None', value: 'none' },
];

export const animationOptions: { label: string; value: WaffleAnimation }[] = [
    { label: 'Cascade', value: 'cascade' },
    { label: 'Scale', value: 'scale' },
    { label: 'Fade', value: 'fade' },
    { label: 'None', value: 'none' },
];

export interface ProgressCard {
    id: string;
    title: string;
    value: number;
    max: number;
    color: string;
    suffix: string;
}

export const progressCards: ProgressCard[] = [
    { id: 'quota', title: 'Sales quota', value: 72, max: 100, color: 'primary', suffix: '% of target' },
    { id: 'storage', title: 'Storage used', value: 418, max: 512, color: 'warning', suffix: 'GB of 512 GB' },
    { id: 'uptime', title: 'Tickets resolved', value: 96, max: 100, color: 'success', suffix: '% this week' },
    { id: 'errors', title: 'Error budget burned', value: 38, max: 100, color: 'danger', suffix: '% of monthly budget' },
];

export const invalidValues: WaffleSegment[] = [
    { id: 'zero', label: 'Zero', value: 0 },
    { id: 'negative', label: 'Negative', value: -12 },
    { id: 'nan', label: 'Not a number', value: Number.NaN },
];

export const tinySegments: WaffleSegment[] = [
    { id: 'chrome', label: 'Chrome', value: 9950 },
    { id: 'firefox', label: 'Firefox', value: 38 },
    { id: 'other', label: 'Other', value: 12 },
];

export const overflowSegments: WaffleSegment[] = [
    { id: 'booked', label: 'Booked', value: 54 },
    { id: 'waitlist', label: 'Waitlist', value: 26 },
];

export const hugeSegments: WaffleSegment[] = [
    { id: 'asia', label: 'Asia', value: 4_750_000_000 },
    { id: 'africa', label: 'Africa', value: 1_480_000_000 },
    { id: 'europe', label: 'Europe', value: 745_000_000 },
    { id: 'americas', label: 'Americas', value: 1_050_000_000 },
    { id: 'oceania', label: 'Oceania', value: 46_000_000 },
];

export const duplicateSegments: WaffleSegment[] = [
    { id: 'team', label: 'Platform and infrastructure engineering team', value: 5 },
    { id: 'team', label: 'Customer experience and success team', value: 3 },
    { label: 'Unassigned', value: 2 },
];

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const formatNumber = (value: number): string => numberFormat.format(value);

export const compactNumber = (value: number): string =>
    value >= 1e9 ? `${formatDecimal(value / 1e9)}B` : value >= 1e6 ? `${formatDecimal(value / 1e6, 1)}M` : formatNumber(value);

export const currency = (value: number): string => `$${formatNumber(Math.round(value / 1000))}k`;

export const groupStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1rem',
    width: '100%',
};

export const captionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.75rem', marginTop: '0.5rem' };
