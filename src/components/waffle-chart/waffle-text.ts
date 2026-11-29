import { emptySegmentId } from './waffle-layout';
import type { NormalizedSegment, WaffleLayout } from './waffle-layout';
import type { WaffleIcon, WaffleLegendValue, WaffleSegmentInfo } from './waffle-types';
import type { WaffleLegendItem } from './WaffleLegend';

export interface WaffleFormatters {
    value: (value: number) => string;
    percent: (percent: number) => string;
    unitLabel?: string;
}

const roundCells = (cells: number): number => Math.round(cells * 100) / 100;

const cellsText = (cells: number): string => `${cells} ${cells === 1 ? 'cell' : 'cells'}`;

const withUnit = (formatters: WaffleFormatters, value: number): string =>
    `${formatters.value(value)}${formatters.unitLabel ? ` ${formatters.unitLabel}` : ''}`;

export const buildInfos = (segments: NormalizedSegment[], layout: WaffleLayout): WaffleSegmentInfo[] =>
    segments.map((segment) => {
        const allocation = layout.allocations[segment.index];
        const cells = allocation && allocation.slots > 0 ? allocation.slots - 1 + allocation.fraction : 0;
        return {
            id: segment.id,
            index: segment.index,
            label: segment.label,
            value: segment.value,
            percent: layout.fullDenominator > 0 ? (segment.value / layout.fullDenominator) * 100 : 0,
            cells: roundCells(cells),
            color: segment.color,
            isEmpty: false,
            hidden: segment.hidden,
        };
    });

export const buildEmptyInfo = (layout: WaffleLayout, label: string, color: string): WaffleSegmentInfo => ({
    id: emptySegmentId,
    index: -1,
    label,
    value: layout.remainderValue,
    percent: layout.fullDenominator > 0 ? (layout.remainderValue / layout.fullDenominator) * 100 : 0,
    cells: layout.remainderSlots,
    color,
    isEmpty: true,
    hidden: false,
});

export const legendText = (mode: WaffleLegendValue, info: WaffleSegmentInfo, formatters: WaffleFormatters): string => {
    if (mode === 'percent') return formatters.percent(info.percent);
    if (mode === 'value') return withUnit(formatters, info.value);
    if (mode === 'cells') return cellsText(info.cells);
    if (mode === 'value-percent') return `${withUnit(formatters, info.value)} · ${formatters.percent(info.percent)}`;
    return '';
};

export const describeSegment = (info: WaffleSegmentInfo, formatters: WaffleFormatters): string => {
    const cellPart = info.cells > 0 ? `, ${cellsText(info.cells)}` : ', less than one cell';
    return `${info.label}: ${withUnit(formatters, info.value)} (${formatters.percent(info.percent)})${cellPart}`;
};

interface SummaryInput {
    ariaLabel?: string;
    title?: string;
    valueLabel?: string;
    infos: WaffleSegmentInfo[];
    emptyInfo: WaffleSegmentInfo | null;
    layout: WaffleLayout;
    formatters: WaffleFormatters;
}

export const buildSummary = ({ ariaLabel, title, valueLabel, infos, emptyInfo, layout, formatters }: SummaryInput): string => {
    if (ariaLabel) return ariaLabel;
    const name = `${title ? `${title}. ` : ''}${valueLabel ? `${valueLabel} waffle chart` : 'Waffle chart'}`;
    const visible = infos.filter((info) => !info.hidden && info.value > 0);
    if (!visible.length) return `${name} with no data`;
    const scale = layout.unit !== null ? `each cell represents ${withUnit(formatters, layout.unit)}` : `${layout.rows * layout.columns} cells`;
    const parts = visible.map((info) => `${info.label} ${withUnit(formatters, info.value)} (${formatters.percent(info.percent)})`);
    if (emptyInfo && emptyInfo.value > 0) parts.push(`${emptyInfo.label} ${withUnit(formatters, emptyInfo.value)} (${formatters.percent(emptyInfo.percent)})`);
    return `${name}, ${scale}: ${parts.join('; ')}`;
};

export const buildUnitCaption = (layout: WaffleLayout, formatters: WaffleFormatters): string | null =>
    layout.unit === null ? null : `Each cell = ${withUnit(formatters, layout.unit)}`;

interface LegendInput {
    infos: WaffleSegmentInfo[];
    segments: NormalizedSegment[];
    layout: WaffleLayout;
    emptyInfo: WaffleSegmentInfo | null;
    icon?: WaffleIcon;
    mode: WaffleLegendValue;
    toggleable: boolean;
    formatters: WaffleFormatters;
}

export const buildLegendItems = ({ infos, segments, layout, emptyInfo, icon, mode, toggleable, formatters }: LegendInput): WaffleLegendItem[] => {
    const items: WaffleLegendItem[] = infos.map((info) => {
        const slots = layout.allocations[info.index]?.slots ?? 0;
        const tiny = layout.unit === null && !info.hidden && info.value > 0 && slots === 0;
        return {
            key: info.id,
            index: info.index,
            label: info.label,
            color: info.color,
            icon: segments[info.index]?.icon ?? icon,
            valueText: legendText(mode, info, formatters),
            note: tiny ? '<1 cell' : undefined,
            hidden: info.hidden,
            toggleable,
        };
    });
    if (emptyInfo && emptyInfo.value > 0) {
        items.push({
            key: emptyInfo.id,
            index: -1,
            label: emptyInfo.label,
            icon,
            valueText: legendText(mode, emptyInfo, formatters),
            hidden: false,
            toggleable: false,
        });
    }
    return items;
};
