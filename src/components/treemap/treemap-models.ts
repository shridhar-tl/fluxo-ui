import { computeDomain, metricOf, readableText, resolveItemColor } from './treemap-colors';
import type { ColorContext } from './treemap-colors';
import type { TreemapCell } from './treemap-layout';
import type { TreemapAppearance, TreemapColorMode, TreemapColorScale, TreemapColorScheme, TreemapNodeInfo } from './treemap-types';
import { buildNodeInfo, defaultFormatValue, formatPercent } from './treemap-utils';
import type { TreemapItem } from './treemap-utils';
import type { TreemapCellModel } from './TreemapCell';

export interface ModelOptions<T> {
    uid: string;
    total: number;
    appearance: TreemapAppearance;
    colorMode: TreemapColorMode;
    colorScheme: TreemapColorScheme;
    colors?: string[];
    colorScale: TreemapColorScale;
    colorDomain?: [number, number];
    colorMidpoint: number;
    getColor?: (info: TreemapNodeInfo<T>) => string | undefined;
    showLabels: boolean;
    showValues: boolean;
    fitLabels: boolean;
    minLabelWidth: number;
    minLabelHeight: number;
    formatValue?: (value: number, info: TreemapNodeInfo<T>) => string;
    formatColorValue?: (value: number, info: TreemapNodeInfo<T>) => string;
    valueLabel?: string;
    colorValueLabel: string;
    drillDown: boolean;
}

const tintedAppearances = new Set<TreemapAppearance>(['outline', 'glass']);

export const createColorContext = <T>(cells: TreemapCell<T>[], options: ModelOptions<T>): ColorContext => {
    const metrics = cells
        .filter((cell) => !cell.isGroup && cell.item.kind !== 'remainder')
        .map((cell) => metricOf(cell.item, options.colorMode))
        .filter((value): value is number => value !== null);
    return {
        mode: options.colorMode,
        scheme: options.colorScheme,
        colors: options.colors,
        scale: options.colorScale,
        domain: computeDomain(metrics, options.colorMode, options.colorMidpoint, options.colorDomain),
        midpoint: options.colorMidpoint,
    };
};

export const resolveInfo = <T>(item: TreemapItem<T>, viewRoot: TreemapItem<T>, context: ColorContext, options: ModelOptions<T>): TreemapNodeInfo<T> => {
    const info = buildNodeInfo(item, options.total, viewRoot.depth, resolveItemColor(item, viewRoot, context));
    const custom = item.kind === 'remainder' ? undefined : options.getColor?.(info);
    return custom ? { ...info, color: custom } : info;
};

const fitFontSize = (width: number, height: number): number => Math.round(Math.min(28, Math.max(10, Math.sqrt(width * height) / 7.5)));

export const buildModels = <T>(cells: TreemapCell<T>[], viewRoot: TreemapItem<T>, context: ColorContext, options: ModelOptions<T>): TreemapCellModel<T>[] =>
    cells.map((cell, index) => {
        const { item, rect, isGroup, header } = cell;
        const info = resolveInfo(item, viewRoot, context, options);
        const formattedValue = options.formatValue ? options.formatValue(item.value, info) : defaultFormatValue(item.value);
        const formattedPercent = formatPercent(info.percentOfParent);
        const fontSize = options.fitLabels && !isGroup ? fitFontSize(rect.width, rect.height) : null;
        const labelScale = fontSize ? fontSize / 13 : 1;
        const showLabel = options.showLabels && (isGroup ? header > 0 : rect.width >= options.minLabelWidth * labelScale && rect.height >= options.minLabelHeight * labelScale);
        const showValue =
            options.showValues && showLabel && (isGroup ? rect.width >= options.minLabelWidth * 3 : rect.height >= options.minLabelHeight * 1.9 * labelScale);
        const textColor =
            item.kind === 'remainder'
                ? 'var(--eui-text-muted)'
                : isGroup || tintedAppearances.has(options.appearance)
                  ? 'var(--eui-text)'
                  : readableText(info.color);
        const drillable = options.drillDown && item.children.length > 0 && item.kind !== 'remainder' && !item.disabled;
        const parts = [item.label, `${options.valueLabel ? `${options.valueLabel} ` : ''}${formattedValue}`];
        if (item.parent) parts.push(`${formattedPercent} of ${item.parent.label}`);
        if (item.colorValue !== null && (options.colorMode === 'diverging' || options.colorMode === 'value')) {
            const colorText = options.formatColorValue ? options.formatColorValue(item.colorValue, info) : defaultFormatValue(item.colorValue);
            parts.push(`${options.colorValueLabel} ${colorText}`);
        }
        if (item.kind === 'other') parts.push(`groups ${item.children.length} smaller items`);
        if (drillable) parts.push(`${item.children.length} items, press Enter to drill down`);
        if (item.kind === 'remainder') parts.push('unassigned');
        return {
            key: item.key,
            domId: `${options.uid}-c${index}`,
            item,
            info,
            rect,
            level: cell.level,
            posInSet: cell.posInSet,
            setSize: cell.setSize,
            isGroup,
            header,
            color: info.color,
            textColor,
            formattedValue,
            formattedPercent,
            showLabel,
            showValue,
            drillable,
            fontSize,
            ariaLabel: parts.join(', '),
        };
    });
