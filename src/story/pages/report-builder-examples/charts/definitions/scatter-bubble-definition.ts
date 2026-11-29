import { createEmptyDefinition, type ReportDefinition } from '../../../../../components/report-builder';
import { orders } from '../../../report-builder/example-data';

export const buildScatterBubbleDefinition = (): ReportDefinition => {
    const base = createEmptyDefinition('Scatter & Bubble');
    return {
        ...base,
        datasources: [
            { id: 'ds-orders', name: 'orders', type: 'static-json', config: { json: JSON.stringify(orders) } },
        ],
        parameters: [],
        variables: [],
        components: [
            {
                id: 'c-scatter',
                type: 'chart-scatter',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Units × Revenue (by Category)',
                    subtitle: 'Each row is one point. The trend line shows the direction of each category.',
                    xAxisField: 'units',
                    yAxisField: 'revenue',
                    seriesField: 'category',
                    markerSize: 6,
                    markerShape: 'circle',
                    trendline: true,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    xAxis: { title: 'Units' },
                    yAxis: { title: 'Revenue', format: 'short' },
                    legendPosition: 'top',
                    height: 320,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-bubble',
                type: 'chart-bubble',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Units × Revenue sized by Cost',
                    subtitle: 'radiusField sizes each bubble; bubbleMinSize and bubbleMaxSize set the size range.',
                    xAxisField: 'units',
                    yAxisField: 'revenue',
                    radiusField: 'cost',
                    bubbleMinSize: 6,
                    bubbleMaxSize: 32,
                    fillOpacity: 0.55,
                    seriesField: 'region',
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    xAxis: { title: 'Units' },
                    yAxis: { title: 'Revenue', format: 'short' },
                    legendPosition: 'bottom',
                    height: 340,
                },
                styles: {},
            },
        ],
    };
};
