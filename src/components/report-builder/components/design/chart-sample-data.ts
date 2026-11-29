import type { Row } from '../../data/value-utils';
import type { ChartAxisConfig, ChartComponentProps, ChartType } from '../../report-definition-types';

const sampleCategories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const sampleSlices = ['North', 'South', 'East', 'West'];
const sampleSpokes = ['Quality', 'Speed', 'Price', 'Support', 'Reach'];
const sampleSplits = ['Alpha', 'Beta', 'Gamma'];
const sampleWave = [42, 58, 51, 74, 66, 88];
const sampleShares = [42, 28, 18, 12];

const sampleValueCenter = 70;
const sliceTypes = new Set<ChartType>(['chart-pie', 'chart-donut', 'chart-polar-area']);
const pointTypes = new Set<ChartType>(['chart-scatter', 'chart-bubble']);

function seriesValueFields(p: ChartComponentProps): string[] {
    const explicit = (p.series ?? []).map((s) => s.valueField?.trim()).filter((f): f is string => Boolean(f));
    return explicit.length > 0 ? explicit : [p.yAxisField?.trim() || 'value'];
}

function sampleValue(seriesIndex: number, categoryIndex: number, scale: number): number {
    const base = sampleWave[categoryIndex % sampleWave.length];
    return Math.round((base * (1 - seriesIndex * 0.22) + seriesIndex * 9) * scale);
}

function axisBounds(axis: ChartAxisConfig | undefined): number[] {
    return axis ? [axis.min, axis.max].filter((v): v is number => typeof v === 'number' && Number.isFinite(v)) : [];
}

function scaleFor(values: number[]): number {
    const magnitude = values.reduce((acc, v) => Math.max(acc, Math.abs(v)), 0);
    return magnitude > 0 ? magnitude / sampleValueCenter : 1;
}

function valueAxisScale(type: ChartType, p: ChartComponentProps): number {
    const references = (p.referenceLines ?? []).map((line) => line.value).filter((v) => Number.isFinite(v));
    const radial = type === 'chart-radar' || type === 'chart-polar-area';
    const valueAxis = radial ? p.rAxis : type === 'chart-horizontal-bar' ? p.xAxis : p.yAxis;
    return scaleFor([...references, ...axisBounds(valueAxis)]);
}

export function buildSampleChart(type: ChartType, p: ChartComponentProps): { props: ChartComponentProps; rows: Row[] } {
    if (sliceTypes.has(type)) {
        const labelField = p.labelField?.trim() || 'label';
        const valueField = p.valueField?.trim() || 'value';
        const scale = type === 'chart-polar-area' ? valueAxisScale(type, p) : 1;
        const rows = sampleSlices.map((label, i) => ({ [labelField]: label, [valueField]: Math.round(sampleShares[i] * scale) }));
        return { props: { ...p, labelField, valueField, aggregation: 'sum' }, rows };
    }

    if (pointTypes.has(type)) {
        const xField = p.xAxisField?.trim() || 'x';
        const yField = p.yAxisField?.trim() || 'y';
        const sizeField = p.radiusField?.trim() || 'size';
        const explicit = (p.series ?? []).filter((s) => (s.yField || s.valueField || '').trim());
        const pointSplit = explicit.length === 0 ? p.seriesField?.trim() : undefined;
        const xScale = scaleFor(axisBounds(p.xAxis));
        const yScale = valueAxisScale(type, p);
        const rows: Row[] = [];
        for (let i = 0; i < 14; i++) {
            const row: Row = { [xField]: Math.round((8 + i * 6) * xScale), [yField]: Math.round((20 + ((i * 37) % 60) + i * 2) * yScale), [sizeField]: 5 + ((i * 13) % 30) };
            if (pointSplit) row[pointSplit] = sampleSplits[i % sampleSplits.length];
            explicit.forEach((s, si) => {
                const y = s.yField?.trim() || s.valueField;
                const x = s.xField?.trim();
                if (x) row[x] = Math.round((8 + i * 6 + si * 3) * xScale);
                row[y] = Math.round((15 + ((i * (29 + si * 11)) % 70) + si * 6) * yScale);
                const size = s.radiusField?.trim();
                if (size) row[size] = 6 + ((i * (7 + si)) % 26);
            });
            rows.push(row);
        }
        return { props: { ...p, xAxisField: xField, yAxisField: yField, radiusField: sizeField }, rows };
    }

    const categoryField = (type === 'chart-radar' ? p.labelField?.trim() || p.xAxisField?.trim() : p.xAxisField?.trim()) || 'category';
    const fields = seriesValueFields(p);
    const splitField = p.seriesField?.trim();
    const scale = valueAxisScale(type, p);
    const rows: Row[] = [];
    const categories = type === 'chart-radar' ? sampleSpokes : sampleCategories;
    categories.forEach((category, ci) => {
        if (splitField && (p.series ?? []).length === 0) {
            sampleSplits.forEach((split, si) => rows.push({ [categoryField]: category, [splitField]: split, [fields[0]]: sampleValue(si, ci, scale) }));
            return;
        }
        const row: Row = { [categoryField]: category };
        fields.forEach((f, si) => {
            row[f] = sampleValue(si, ci, scale);
        });
        rows.push(row);
    });
    return {
        props: { ...p, xAxisField: categoryField, labelField: type === 'chart-radar' ? categoryField : p.labelField, yAxisField: fields[0], aggregation: 'sum' },
        rows,
    };
}
