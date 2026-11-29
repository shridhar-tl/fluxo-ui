import { createEmptyDefinition, type ReportDefinition } from '../../../../../components/report-builder';
import { orders } from '../../../report-builder/example-data';

export const buildLineAreaDefinition = (): ReportDefinition => {
    const base = createEmptyDefinition('Line & Area');
    return {
        ...base,
        datasources: [
            { id: 'ds-orders', name: 'orders', type: 'static-json', config: { json: JSON.stringify(orders) } },
        ],
        parameters: [],
        variables: [],
        components: [
            {
                id: 'c-line',
                type: 'chart-line',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue over time',
                    subtitle: 'A smooth curve with diamond markers and an average reference line',
                    xAxisField: 'orderDate',
                    sortOrder: 'label-asc',
                    yAxisField: 'revenue',
                    aggregation: 'sum',
                    curve: 'smooth',
                    markers: 'always',
                    markerShape: 'diamond',
                    markerSize: 6,
                    lineWidth: 2.5,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    yAxis: { format: 'short', beginAtZero: true },
                    referenceLines: [{ id: 'ref-avg', value: 2500, label: 'Average', lineStyle: 'dotted' }],
                    color: '#0ea5e9',
                    height: 280,
                    animate: true,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-area',
                type: 'chart-area',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue over time — area fill',
                    subtitle: 'Same data as a stepped area with a gradient fill and markers on hover',
                    xAxisField: 'orderDate',
                    sortOrder: 'label-asc',
                    yAxisField: 'revenue',
                    aggregation: 'sum',
                    curve: 'step',
                    markers: 'hover',
                    areaFill: true,
                    areaOpacity: 0.35,
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    yAxis: { format: 'short', beginAtZero: true },
                    color: '#a855f7',
                    height: 260,
                },
                styles: {},
            },
        ],
    };
};
