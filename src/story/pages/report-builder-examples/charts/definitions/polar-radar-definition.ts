import { createEmptyDefinition, type ReportDefinition } from '../../../../../components/report-builder';
import { orders } from '../../../report-builder/example-data';

export const buildPolarRadarDefinition = (): ReportDefinition => {
    const base = createEmptyDefinition('Polar & Radar');
    return {
        ...base,
        datasources: [
            { id: 'ds-orders', name: 'orders', type: 'static-json', config: { json: JSON.stringify(orders) } },
        ],
        parameters: [],
        variables: [],
        components: [
            {
                id: 'c-polar',
                type: 'chart-polar-area',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Polar area — Revenue by Region',
                    subtitle: 'Wedge length shows the value. Uses the same labelField / valueField as a pie.',
                    labelField: 'region',
                    valueField: 'revenue',
                    aggregation: 'sum',
                    rAxis: { gridDisplay: true, tickCount: 4, format: 'short' },
                    padAngle: 1,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    colors: ['#6366f1', '#ec4899', '#10b981', '#f59e0b'],
                    height: 320,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-radar',
                type: 'chart-radar',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Radar — Revenue by Category × Region',
                    subtitle: 'xAxisField = category (spokes). seriesField = region (overlaid shapes).',
                    xAxisField: 'category',
                    yAxisField: 'revenue',
                    seriesField: 'region',
                    aggregation: 'sum',
                    curve: 'linear',
                    markers: 'always',
                    markerSize: 5,
                    radarShape: 'circle',
                    fillOpacity: 0.18,
                    rAxis: { format: 'short' },
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    legendPosition: 'bottom',
                    height: 320,
                },
                styles: {},
            },
        ],
    };
};
