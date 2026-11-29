import { createEmptyDefinition, type ReportDefinition } from '../../../../../components/report-builder';
import { orders } from '../../../report-builder/example-data';

export const buildPieDonutDefinition = (): ReportDefinition => {
    const base = createEmptyDefinition('Pie & Donut');
    return {
        ...base,
        datasources: [
            { id: 'ds-orders', name: 'orders', type: 'static-json', config: { json: JSON.stringify(orders) } },
        ],
        parameters: [],
        variables: [],
        components: [
            {
                id: 'c-pie',
                type: 'chart-pie',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Revenue share by Category',
                    subtitle: 'labelField + valueField, with percent labels and a small gap between slices',
                    labelField: 'category',
                    valueField: 'revenue',
                    aggregation: 'sum',
                    padAngle: 1,
                    colors: ['#6366f1', '#10b981', '#f59e0b', '#ef4444'],
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    showDataLabels: true,
                    sliceLabelContent: 'percent',
                    legendValue: 'percent',
                    height: 300,
                },
                styles: { marginBottom: 16 },
            },
            {
                id: 'c-donut',
                type: 'chart-donut',
                props: {
                    datasourceId: 'ds-orders',
                    title: 'Donut with a 70% hole',
                    subtitle: 'innerRadius sets the hole size; the center shows the total',
                    labelField: 'region',
                    valueField: 'revenue',
                    aggregation: 'sum',
                    innerRadius: 70,
                    padAngle: 1.5,
                    cornerRadius: 4,
                    centerLabel: 'Revenue',
                    valueFormat: 'currency',
                    valueDecimals: 0,
                    colors: ['#6366f1', '#ec4899', '#10b981', '#f59e0b'],
                    height: 300,
                },
                styles: {},
            },
        ],
    };
};
