import React, { useCallback, useMemo } from 'react';

import { BarChart } from '../../../../components/bar-chart';
import type { BarChartSeries } from '../../../../components/bar-chart';
import { DonutChart } from '../../../../components/donut-chart';
import type { DonutChartDatum } from '../../../../components/donut-chart';
import { Treemap } from '../../../../components/treemap';
import type { TreemapNode, TreemapNodeInfo } from '../../../../components/treemap';
import type { BundleReportData, BundleReportSizeMode } from '../report-types';
import { formatBytes, sizeOf } from './report-format';
import { buildPathTree, modulesByPackage, packageLabel, packageTotals, pathTreeToTreemap } from './report-model';
import { ReportSection } from './ReportSection';

interface OverviewTabProps {
    data: BundleReportData;
    mode: BundleReportSizeMode;
    duplicates: Set<string>;
    onSelectModule: (moduleId: number) => void;
}

const fileSeries: BarChartSeries[] = [{ key: 'size', label: 'Size', color: 'primary' }];
const largestFileCount = 12;
const moduleNodePattern = /\/m(\d+)$/;

const shortFileName = (fileName: string): string => fileName.split('/').pop() ?? fileName;

export const OverviewTab: React.FC<OverviewTabProps> = ({ data, mode, duplicates, onSelectModule }) => {
    const { locale } = data;
    const formatValue = useCallback((value: number) => formatBytes(value, locale), [locale]);

    const treemapData = useMemo<TreemapNode[]>(() => {
        const grouped = modulesByPackage(data.modules);
        return data.packages
            .map((pkg) => {
                const tree = buildPathTree(grouped.get(pkg.id) ?? [], mode);
                return { id: `p${pkg.id}`, label: packageLabel(pkg, duplicates), size: tree.size, children: pathTreeToTreemap(tree, `p${pkg.id}`) };
            })
            .filter((node) => node.size > 0)
            .sort((a, b) => b.size - a.size)
            .map(({ id, label, children }) => ({ id, label, children }));
    }, [data.modules, data.packages, duplicates, mode]);

    const donutData = useMemo<DonutChartDatum[]>(() => {
        const totals = packageTotals(data.modules, mode);
        return data.packages
            .map((pkg) => ({ key: `p${pkg.id}`, label: packageLabel(pkg, duplicates), value: totals.get(pkg.id) ?? 0 }))
            .filter((datum) => datum.value > 0)
            .sort((a, b) => b.value - a.value);
    }, [data.modules, data.packages, duplicates, mode]);

    const fileData = useMemo(
        () =>
            [...data.files]
                .sort((a, b) => sizeOf(b.sizes, mode) - sizeOf(a.sizes, mode))
                .slice(0, largestFileCount)
                .map((file) => ({ key: `f${file.id}`, label: file.fileName, values: { size: sizeOf(file.sizes, mode) } })),
        [data.files, mode],
    );

    const handleNodeClick = useCallback(
        (info: TreemapNodeInfo) => {
            const match = moduleNodePattern.exec(info.id);
            if (match && info.isLeaf) onSelectModule(Number(match[1]));
        },
        [onSelectModule],
    );

    return (
        <div className="eui-bundle-report-tab">
            <ReportSection
                title="What fills the bundle"
                description="Every package and its files, sized by their share of the output. Click a package or folder to zoom in, and click a file to see why it is included."
            >
                <Treemap
                    data={treemapData}
                    rootLabel="Bundle"
                    height={540}
                    maxDepth={2}
                    othersThreshold={0.004}
                    formatValue={formatValue}
                    valueLabel="Size"
                    showPercent
                    onNodeClick={handleNodeClick}
                    ariaLabel="Bundle contents by package and file"
                />
            </ReportSection>
            <div className="eui-bundle-report-grid">
                <ReportSection title="Share by package" description="Packages below 2% are combined into Other.">
                    <DonutChart
                        data={donutData}
                        height={300}
                        groupThreshold={0.02}
                        legendPosition="bottom"
                        legendValue="percent"
                        centerContent="total"
                        centerLabel="Total"
                        formatValue={formatValue}
                        locale={locale}
                        ariaLabel="Bundle share by package"
                    />
                </ReportSection>
                <ReportSection title="Largest output files" description={`The ${largestFileCount} biggest files written by the build.`}>
                    <BarChart
                        data={fileData}
                        series={fileSeries}
                        orientation="horizontal"
                        barSize={18}
                        categoryLabelWidth={170}
                        formatCategory={(datum) => shortFileName(datum.label)}
                        formatValue={formatValue}
                        formatTick={formatValue}
                        showLegend={false}
                        locale={locale}
                        ariaLabel="Largest output files"
                    />
                </ReportSection>
            </div>
        </div>
    );
};
