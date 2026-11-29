import { createEmptyDefinition, type ReportDefinition } from '../../../../../components/report-builder';
import { orders } from '../../../report-builder/example-data';

export const buildBarFamilyDefinition = (): ReportDefinition => {
    const base = createEmptyDefinition('Bar, Horizontal, Stacked');
    return {
        ...base,
        datasources: [
            { id: 'ds-orders', name: 'orders', type: 'static-json', config: { json: JSON.stringify(orders) } },
        ],
        parameters: [],
        variables: [],
        components: [
            {
                id: 'c-bar',
                type: 'chart-bar',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue by Region',
                    subtitle: 'Rounded bars sorted by value, with currency data labels and a target line',
                    xAxisField: 'region',
                    yAxisField: 'revenue',
                    aggregation: 'sum',
                    sortOrder: 'value-desc',
                    barRadius: 6,
                    barGap: 0.35,
                    showDataLabels: true,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    yAxis: { format: 'short' },
                    referenceLines: [{ id: 'ref-target', value: 6000, label: 'Target', lineStyle: 'dashed' }],
                    color: '#6366f1',
                    height: 280,
                    animate: true,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-hbar',
                type: 'chart-horizontal-bar',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue by Category',
                    subtitle: 'Horizontal bars suit long category names; each category gets its own palette color',
                    xAxisField: 'category',
                    yAxisField: 'revenue',
                    aggregation: 'sum',
                    barRadius: 4,
                    barFill: 'gradient',
                    colorByCategory: true,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    xAxis: { format: 'short' },
                    height: 240,
                    animate: true,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-stacked',
                type: 'chart-stacked-bar',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue by Region, stacked by Category',
                    subtitle: 'seriesField splits one value field into a series per category; the tooltip adds a total row',
                    xAxisField: 'region',
                    yAxisField: 'revenue',
                    seriesField: 'category',
                    aggregation: 'sum',
                    barRadius: 2,
                    tooltipShowTotal: true,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    yAxis: { format: 'short' },
                    legendPosition: 'top',
                    height: 280,
                },
                styles: {},
            },
        ],
    };
};
