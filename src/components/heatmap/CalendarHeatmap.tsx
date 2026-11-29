import React, { useEffect, useMemo, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './Heatmap.scss';
import './CalendarHeatmap.scss';
import type { GridAxisLabel, GridCell, GridModel } from './heatmap-model';
import { aggregateValues, finiteOr, getNumberFormatters, toFinite } from './heatmap-scale';
import type { CalendarHeatmapDatum, CalendarHeatmapProps, HeatmapAggregate } from './heatmap-types';
import { HeatmapGrid } from './HeatmapGrid';

const maxDays = 3700;
const defaultSpan = 364;
const isoPattern = /^(\d{4})-(\d{1,2})-(\d{1,2})/;
const defaultLegendLabels: [string, string] = ['Less', 'More'];

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${String(d.getFullYear()).padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const makeDate = (year: number, month: number, day: number) => {
    const d = new Date(2000, 0, 1);
    d.setFullYear(year, month, day);
    d.setHours(0, 0, 0, 0);
    return d;
};

const currentDay = () => {
    const now = new Date();
    return makeDate(now.getFullYear(), now.getMonth(), now.getDate());
};

const addDays = (d: Date, days: number) => makeDate(d.getFullYear(), d.getMonth(), d.getDate() + days);

const parseDate = (input: string | Date | undefined | null): Date | null => {
    if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : makeDate(input.getFullYear(), input.getMonth(), input.getDate());
    if (typeof input !== 'string') return null;
    const match = isoPattern.exec(input.trim());
    if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);
        const d = makeDate(year, month, day);
        return d.getMonth() === month && d.getDate() === day ? d : null;
    }
    const parsed = new Date(input);
    return Number.isNaN(parsed.getTime()) ? null : makeDate(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

const dayDiff = (from: Date, to: Date) => Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86400000);

interface Bucket {
    values: number[];
    label?: string;
    color?: string;
    meta?: unknown;
}

interface CalendarOptions {
    data: CalendarHeatmapProps['data'];
    startDate?: string | Date;
    endDate?: string | Date;
    weekStart: number;
    vertical: boolean;
    aggregate: HeatmapAggregate;
    alternateWeekdays: boolean;
    formatMonth: (date: Date, withYear: boolean) => string;
    formatWeekday: (weekday: number) => string;
    formatDate: (date: Date) => string;
    todayKey: string | null;
    today: Date;
}

interface CalendarResult {
    model: GridModel;
    start: Date;
    end: Date;
    total: number;
    activeDays: number;
}

const collectBuckets = (data: CalendarHeatmapProps['data'], aggregate: HeatmapAggregate) => {
    const buckets = new Map<string, Bucket>();
    const add = (dateInput: string | Date, value: unknown, extra?: Omit<CalendarHeatmapDatum, 'date' | 'value'>) => {
        const date = parseDate(dateInput);
        if (!date) return;
        const key = toKey(date);
        const bucket = buckets.get(key) ?? { values: [] };
        const numeric = toFinite(value);
        if (numeric !== null) bucket.values.push(numeric);
        if (extra?.label !== undefined) bucket.label = extra.label;
        if (extra?.color !== undefined) bucket.color = extra.color;
        if (extra?.meta !== undefined) bucket.meta = extra.meta;
        buckets.set(key, bucket);
    };
    if (Array.isArray(data)) {
        data.forEach((d) => {
            if (d && typeof d === 'object') add(d.date, d.value, d);
        });
    } else if (data && typeof data === 'object') {
        Object.entries(data).forEach(([date, value]) => add(date, value));
    }
    const result = new Map<string, Omit<Bucket, 'values'> & { value: number | null }>();
    buckets.forEach((bucket, key) => result.set(key, { value: aggregateValues(bucket.values, aggregate), label: bucket.label, color: bucket.color, meta: bucket.meta }));
    return result;
};

const buildCalendarModel = (options: CalendarOptions): CalendarResult => {
    const { data, weekStart, vertical, aggregate, alternateWeekdays, formatMonth, formatWeekday, formatDate, todayKey, today } = options;
    const parsedStart = parseDate(options.startDate);
    const parsedEnd = parseDate(options.endDate);
    let end = parsedEnd ?? (parsedStart && parsedStart > today ? addDays(parsedStart, defaultSpan) : today);
    let start = parsedStart ?? addDays(end, -defaultSpan);
    if (start > end) [start, end] = [end, start];
    if (dayDiff(start, end) > maxDays) start = addDays(end, -maxDays);

    const buckets = collectBuckets(data, aggregate);
    const leading = (start.getDay() - weekStart + 7) % 7;
    const gridStart = addDays(start, -leading);
    const totalSlots = leading + dayDiff(start, end) + 1;
    const weeks = Math.ceil(totalSlots / 7);
    const rows = vertical ? weeks : 7;
    const columns = vertical ? 7 : weeks;
    const cells: (GridCell | null)[][] = Array.from({ length: rows }, () => Array.from({ length: columns }, () => null));
    const weekFirstDay: (Date | null)[] = Array.from({ length: weeks }, () => null);
    const monthStarts: { week: number; date: Date }[] = [];
    const weekdayNames = Array.from({ length: 7 }, (_, i) => formatWeekday((weekStart + i) % 7));
    let total = 0;
    let activeDays = 0;

    for (let slot = leading; slot < totalSlots; slot++) {
        const date = addDays(gridStart, slot);
        const week = Math.floor(slot / 7);
        const weekday = slot % 7;
        const key = toKey(date);
        const bucket = buckets.get(key);
        const value = bucket?.value ?? null;
        if (value !== null) {
            total += value;
            if (value !== 0) activeDays++;
        }
        if (!weekFirstDay[week]) weekFirstDay[week] = date;
        if (date.getDate() === 1 || slot === leading) monthStarts.push({ week, date });
        const r = vertical ? week : weekday;
        const c = vertical ? weekday : week;
        cells[r][c] = {
            key,
            row: r,
            column: c,
            x: vertical ? weekdayNames[weekday] : String(week + 1),
            y: vertical ? String(week + 1) : weekdayNames[weekday],
            value,
            ariaText: formatDate(date),
            label: bucket?.label,
            color: bucket?.color,
            meta: bucket?.meta,
            date: key,
            isToday: key === todayKey,
        };
    }

    const multiYear = start.getFullYear() !== end.getFullYear();
    const monthLabels: GridAxisLabel[] = Array.from({ length: weeks }, () => ({ text: '', hidden: true }));
    monthStarts.forEach((entry, i) => {
        const next = monthStarts[i + 1];
        if (next && next.week - entry.week < 2) return;
        const withYear = multiYear && (entry.date.getMonth() === 0 || i === 0);
        monthLabels[entry.week] = { text: formatMonth(entry.date, withYear) };
    });

    const weekdayLabels: GridAxisLabel[] = weekdayNames.map((text, i) => ({ text, hidden: alternateWeekdays && i % 2 === 0 }));

    return {
        model: {
            rows,
            columns,
            cells,
            columnLabels: vertical ? weekdayLabels : monthLabels,
            rowLabels: vertical ? monthLabels : weekdayLabels,
        },
        start,
        end,
        total,
        activeDays,
    };
};

const CalendarHeatmap = React.forwardRef<HTMLDivElement, CalendarHeatmapProps>(
    (
        {
            data,
            startDate,
            endDate,
            weekStart = 0,
            orientation = 'horizontal',
            cellSize = 12,
            aggregate = 'sum',
            showMonthLabels = true,
            showWeekdayLabels = 'alternate',
            locale,
            formatMonthLabel,
            formatWeekdayLabel,
            formatDate,
            highlightToday = false,
            scrollToEnd = true,
            scheme = 'github',
            steps = 4,
            zeroIsEmpty = true,
            legend = 'steps',
            legendLabels = defaultLegendLabels,
            cellGap = 3,
            cellShape = 'rounded',
            cellRadius = 2,
            formatValue,
            valueLabel,
            ariaLabel,
            ...rest
        },
        ref,
    ) => {
        const [today, setToday] = useState(currentDay);

        useEffect(() => {
            const clientToday = currentDay();
            setToday((prev) => (prev.getTime() === clientToday.getTime() ? prev : clientToday));
        }, []);

        const formatters = useMemo(
            () => ({
                month: new Intl.DateTimeFormat(locale, { month: 'short' }),
                monthYear: new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }),
                weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
                date: new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
            }),
            [locale],
        );

        const safeWeekStart = weekStart === 1 || weekStart === 6 ? weekStart : 0;
        const vertical = orientation === 'vertical';
        const todayKey = highlightToday ? toKey(today) : null;

        const result = useMemo(
            () =>
                buildCalendarModel({
                    data,
                    startDate,
                    endDate,
                    weekStart: safeWeekStart,
                    vertical,
                    aggregate,
                    alternateWeekdays: showWeekdayLabels === 'alternate',
                    formatMonth: (date, withYear) => (formatMonthLabel ? formatMonthLabel(date) : (withYear ? formatters.monthYear : formatters.month).format(date)),
                    formatWeekday: (weekday) => (formatWeekdayLabel ? formatWeekdayLabel(weekday) : formatters.weekday.format(makeDate(2023, 0, 1 + weekday))),
                    formatDate: (date) => (formatDate ? formatDate(date) : formatters.date.format(date)),
                    todayKey,
                    today,
                }),
            [data, startDate, endDate, safeWeekStart, vertical, aggregate, showWeekdayLabels, formatMonthLabel, formatWeekdayLabel, formatDate, formatters, todayKey, today],
        );

        const format = formatValue ?? getNumberFormatters(locale).format;
        const dateText = (d: Date) => (formatDate ? formatDate(d) : formatters.date.format(d));
        const summary =
            ariaLabel ??
            `Calendar heatmap from ${dateText(result.start)} to ${dateText(result.end)}: ${format(result.total)}${valueLabel ? ` ${valueLabel}` : ''} across ${result.activeDays} ${result.activeDays === 1 ? 'day' : 'days'}`;

        const monthAxis = showMonthLabels ? (vertical ? 'left' : 'top') : 'none';
        const weekdayAxis = showWeekdayLabels ? (vertical ? 'top' : 'left') : 'none';
        const size = finiteOr(cellSize, 12, 4);

        return (
            <HeatmapGrid
                ref={ref}
                {...rest}
                className={cn('eui-calendar-heatmap', rest.className)}
                scheme={scheme}
                steps={steps}
                zeroIsEmpty={zeroIsEmpty}
                legend={legend}
                legendLabels={legendLabels}
                cellGap={cellGap}
                cellShape={cellShape}
                cellRadius={cellRadius}
                formatValue={formatValue}
                valueLabel={valueLabel}
                ariaLabel={summary}
                locale={locale}
                model={result.model}
                roleDescription="calendar heatmap"
                fluid={false}
                cellTrack={`${size}px`}
                cellHeight={size}
                columnAxis={vertical ? (weekdayAxis as 'top' | 'none') : (monthAxis as 'top' | 'none')}
                rowAxis={vertical ? (monthAxis as 'left' | 'none') : (weekdayAxis as 'left' | 'none')}
                columnLabelOrientation="horizontal"
                columnLabelAlign={vertical ? 'center' : 'start'}
                initialScroll={scrollToEnd && !vertical ? 'end' : 'start'}
            />
        );
    },
);

CalendarHeatmap.displayName = 'CalendarHeatmap';

export { CalendarHeatmap };
