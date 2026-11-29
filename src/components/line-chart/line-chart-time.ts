type TimeUnit = 'millisecond' | 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

interface TimeInterval {
    unit: TimeUnit;
    step: number;
    approx: number;
}

export interface TimeTick {
    value: number;
    major: boolean;
    unit: TimeUnit;
}

const second = 1000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;
const week = 7 * day;
const month = 30.44 * day;
const year = 365.25 * day;

const intervals: TimeInterval[] = [
    ...[1, 2, 5, 10, 20, 50, 100, 200, 500].map((step) => ({ unit: 'millisecond' as const, step, approx: step })),
    ...[1, 2, 5, 10, 15, 30].map((step) => ({ unit: 'second' as const, step, approx: step * second })),
    ...[1, 2, 5, 10, 15, 30].map((step) => ({ unit: 'minute' as const, step, approx: step * minute })),
    ...[1, 2, 3, 6, 12].map((step) => ({ unit: 'hour' as const, step, approx: step * hour })),
    ...[1, 2].map((step) => ({ unit: 'day' as const, step, approx: step * day })),
    { unit: 'week', step: 1, approx: week },
    ...[1, 2, 3, 6].map((step) => ({ unit: 'month' as const, step, approx: step * month })),
    ...[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].map((step) => ({ unit: 'year' as const, step, approx: step * year })),
];

const maxTimeTicks = 60;
const formatterLimit = 64;
const formatters = new Map<string, Intl.DateTimeFormat>();

export const resolveTimeZone = (timeZone: string): string => {
    try {
        new Intl.DateTimeFormat('en-US', { timeZone }).format(0);
        return timeZone;
    } catch {
        return 'UTC';
    }
};

const getFormatter = (locale: string, timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
    const key = `${locale}|${timeZone}|${JSON.stringify(options)}`;
    const cached = formatters.get(key);
    if (cached) return cached;
    if (formatters.size >= formatterLimit) formatters.clear();
    const formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    formatters.set(key, formatter);
    return formatter;
};

const offsetParts: Intl.DateTimeFormatOptions = {
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
};

export const timeZoneOffset = (instant: number, timeZone: string): number => {
    if (timeZone === 'UTC') return 0;
    const parts = getFormatter('en-US', timeZone, offsetParts).formatToParts(instant);
    const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
    const wall = Date.UTC(read('year'), read('month') - 1, read('day'), read('hour') % 24, read('minute'), read('second'));
    return wall - (instant - (((instant % 1000) + 1000) % 1000));
};

const floorWall = (wall: number, interval: TimeInterval): number => {
    const date = new Date(wall);
    const { unit, step } = interval;
    if (unit === 'millisecond') return Math.floor(wall / step) * step;
    if (unit === 'second') return Math.floor(wall / (step * second)) * step * second;
    if (unit === 'minute') return Math.floor(wall / (step * minute)) * step * minute;
    if (unit === 'hour') return Math.floor(wall / (step * hour)) * step * hour;
    if (unit === 'day') return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - ((date.getUTCDate() - 1) % step));
    if (unit === 'week') {
        const weekday = (date.getUTCDay() + 6) % 7;
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - weekday);
    }
    if (unit === 'month') return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - (date.getUTCMonth() % step), 1);
    const yearValue = Math.floor(date.getUTCFullYear() / step) * step;
    const result = new Date(0);
    result.setUTCFullYear(yearValue, 0, 1);
    return result.getTime();
};

const addWall = (wall: number, interval: TimeInterval): number => {
    const { unit, step } = interval;
    if (unit === 'millisecond') return wall + step;
    if (unit === 'second') return wall + step * second;
    if (unit === 'minute') return wall + step * minute;
    if (unit === 'hour') return wall + step * hour;
    if (unit === 'week') return wall + week;
    const date = new Date(wall);
    if (unit === 'day') date.setUTCDate(date.getUTCDate() + step);
    else if (unit === 'month') date.setUTCMonth(date.getUTCMonth() + step);
    else date.setUTCFullYear(date.getUTCFullYear() + step);
    return date.getTime();
};

const isMajor = (wall: number, unit: TimeUnit): boolean => {
    const date = new Date(wall);
    if (unit === 'millisecond') return date.getUTCMilliseconds() === 0;
    if (unit === 'second') return date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0;
    if (unit === 'minute' || unit === 'hour') return date.getUTCHours() === 0 && date.getUTCMinutes() === 0;
    if (unit === 'day' || unit === 'week') return date.getUTCDate() === 1;
    if (unit === 'month') return date.getUTCMonth() === 0;
    return false;
};

export const pickInterval = (span: number, count: number): TimeInterval => {
    const target = span / Math.max(1, count);
    return intervals.find((interval) => interval.approx >= target) ?? intervals[intervals.length - 1];
};

export const timeTicks = (from: number, to: number, count: number, timeZone: string): TimeTick[] => {
    if (!(to > from)) return [{ value: from, major: false, unit: 'day' }];
    const interval = pickInterval(to - from, count);
    const shift = timeZoneOffset(from, timeZone);
    const ticks: TimeTick[] = [];
    let wall = floorWall(from + shift, interval);
    let guard = 0;
    while (ticks.length < maxTimeTicks && guard < maxTimeTicks * 4) {
        guard++;
        const value = wall - timeZoneOffset(wall - shift, timeZone);
        if (value > to) break;
        if (value >= from) ticks.push({ value, major: isMajor(wall, interval.unit), unit: interval.unit });
        const next = addWall(wall, interval);
        if (next <= wall) break;
        wall = next;
    }
    return ticks;
};

const tickOptions: Record<TimeUnit, Intl.DateTimeFormatOptions> = {
    millisecond: { hourCycle: 'h23', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 },
    second: { hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' },
    minute: { hourCycle: 'h23', hour: '2-digit', minute: '2-digit' },
    hour: { hourCycle: 'h23', hour: '2-digit', minute: '2-digit' },
    day: { month: 'short', day: 'numeric' },
    week: { month: 'short', day: 'numeric' },
    month: { month: 'short' },
    year: { year: 'numeric' },
};

const majorOptions: Record<TimeUnit, Intl.DateTimeFormatOptions> = {
    millisecond: { hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' },
    second: { hourCycle: 'h23', hour: '2-digit', minute: '2-digit' },
    minute: { month: 'short', day: 'numeric' },
    hour: { month: 'short', day: 'numeric' },
    day: { month: 'short' },
    week: { month: 'short' },
    month: { year: 'numeric' },
    year: { year: 'numeric' },
};

export const formatTimeTick = (tick: TimeTick, locale: string, timeZone: string): string =>
    getFormatter(locale, timeZone, tick.major ? majorOptions[tick.unit] : tickOptions[tick.unit]).format(tick.value);

export type TimeResolution = 'year' | 'month' | 'day' | 'minute' | 'second' | 'millisecond';

export const timeResolution = (minGap: number): TimeResolution => {
    if (!Number.isFinite(minGap)) return 'day';
    if (minGap >= 360 * day) return 'year';
    if (minGap >= 28 * day) return 'month';
    if (minGap >= 23 * hour) return 'day';
    if (minGap >= minute) return 'minute';
    if (minGap >= second) return 'second';
    return 'millisecond';
};

const resolutionOptions: Record<TimeResolution, Intl.DateTimeFormatOptions> = {
    year: { year: 'numeric' },
    month: { year: 'numeric', month: 'long' },
    day: { year: 'numeric', month: 'short', day: 'numeric' },
    minute: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
    second: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' },
    millisecond: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3, hourCycle: 'h23' },
};

export const formatTime = (value: number, resolution: TimeResolution, locale: string, timeZone: string): string =>
    getFormatter(locale, timeZone, resolutionOptions[resolution]).format(value);
