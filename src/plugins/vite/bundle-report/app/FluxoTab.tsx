import React, { useCallback, useMemo, useState } from 'react';

import { BarChart } from '../../../../components/bar-chart';
import type { BarChartSeries } from '../../../../components/bar-chart';
import { EmptyState } from '../../../../components/empty-state';
import { Tag } from '../../../../components/tag';
import { TextInput } from '../../../../components/TextInput';
import { Treemap } from '../../../../components/treemap';
import type { TreemapNode, TreemapNodeInfo } from '../../../../components/treemap';
import { baseStylesGroup } from '../fluxo-groups';
import type { BundleReportData, BundleReportSizeMode } from '../report-types';
import { formatBytes, formatShare, sizeOf } from './report-format';
import { buildFluxoGroups, buildPathTree, pathTreeToRows, type FluxoGroupSummary, type ReportRow } from './report-model';
import { ReportSection } from './ReportSection';
import { ReportTable } from './ReportTable';

interface FluxoTabProps {
    data: BundleReportData;
    mode: BundleReportSizeMode;
    selectedModuleId: number | null;
    onSelectModule: (moduleId: number) => void;
}

const groupSeries: BarChartSeries[] = [
    { key: 'js', label: 'JavaScript', color: 'primary', stack: 'size' },
    { key: 'css', label: 'CSS', color: 'warning', stack: 'size' },
];
const chartGroupCount = 15;
const moduleNodePattern = /\/m(\d+)$/;
const groupRowPrefix = 'g:';

const describeGroup = (group: FluxoGroupSummary): string => {
    if (group.importedByApp && group.usedBy.length === 0) return 'Imported by your code';
    if (group.importedByApp) return `Imported by your code and used by ${group.usedBy.join(', ')}`;
    if (group.usedBy.length > 0) return `Used by ${group.usedBy.join(', ')}`;
    return 'No importer reported';
};

export const FluxoTab: React.FC<FluxoTabProps> = ({ data, mode, selectedModuleId, onSelectModule }) => {
    const { locale } = data;
    const [filterText, setFilterText] = useState('');
    const formatValue = useCallback((value: number) => formatBytes(value, locale), [locale]);

    const groups = useMemo(() => buildFluxoGroups(data, mode), [data, mode]);
    const groupsByName = useMemo(() => new Map(groups.map((group) => [group.name, group])), [groups]);
    const fluxoTotal = useMemo(() => groups.reduce((acc, group) => acc + group.total, 0), [groups]);
    const bundleTotal = sizeOf(data.totals, mode);

    const treemapData = useMemo<TreemapNode[]>(
        () =>
            groups.map((group) => ({
                id: `g${group.name}`,
                label: group.name,
                children: group.moduleIds
                    .map((moduleId) => data.modules[moduleId])
                    .filter((module) => sizeOf(module.sizes, mode) > 0)
                    .map((module) => ({ id: `g${group.name}/m${module.id}`, label: module.path.split('/').pop() ?? module.path, value: sizeOf(module.sizes, mode) })),
            })),
        [data.modules, groups, mode],
    );

    const chartData = useMemo(
        () => groups.slice(0, chartGroupCount).map((group) => ({ key: group.name, label: group.name, values: { js: group.js, css: group.css } })),
        [groups],
    );

    const rows = useMemo<ReportRow[]>(
        () =>
            groups.map((group) => {
                const tree = buildPathTree(
                    group.moduleIds.map((moduleId) => data.modules[moduleId]),
                    mode,
                );
                const id = `${groupRowPrefix}${group.name}`;
                return {
                    id,
                    name: group.name,
                    kind: 'group',
                    size: group.total,
                    share: fluxoTotal > 0 ? group.total / fluxoTotal : 0,
                    detail: describeGroup(group),
                    moduleId: null,
                    children: pathTreeToRows(tree, id, fluxoTotal, (moduleId) => (data.modules[moduleId].kind === 'css' ? 'CSS' : 'JavaScript')),
                };
            }),
        [data.modules, fluxoTotal, groups, mode],
    );

    const renderDetail = useCallback(
        (row: ReportRow) => {
            if (row.kind !== 'group') return <span className="eui-bundle-report-muted">{row.detail}</span>;
            const group = groupsByName.get(row.name);
            if (!group) return null;
            return (
                <span className="eui-bundle-report-tags">
                    {group.importedByApp && <Tag size="xs" color="success" label="Imported by your code" />}
                    {group.usedBy.length > 0 && <Tag size="xs" color="info" label={`Used by ${group.usedBy.join(', ')}`} maxWidth={320} />}
                    {!group.importedByApp && group.usedBy.length === 0 && <Tag size="xs" color="warning" label="No importer reported" />}
                    {group.css > 0 && group.js === 0 && group.name !== baseStylesGroup && <Tag size="xs" color="danger" label="CSS only" />}
                </span>
            );
        },
        [groupsByName],
    );

    const handleNodeClick = useCallback(
        (info: TreemapNodeInfo) => {
            const match = moduleNodePattern.exec(info.id);
            if (match && info.isLeaf) onSelectModule(Number(match[1]));
        },
        [onSelectModule],
    );

    if (groups.length === 0) {
        return (
            <div className="eui-bundle-report-tab">
                <EmptyState
                    variant="info"
                    title="fluxo-ui is not in this bundle"
                    description="None of the output files contain fluxo-ui code or styles."
                />
            </div>
        );
    }

    return (
        <div className="eui-bundle-report-tab">
            <p className="eui-bundle-report-lead">
                fluxo-ui adds <strong>{formatBytes(fluxoTotal, locale)}</strong> to this bundle, {formatShare(bundleTotal > 0 ? fluxoTotal / bundleTotal : 0, locale)} of the
                total, across {groups.length} components and shared modules. Each one is listed with what pulled it in, so anything you did not expect stands out.
            </p>
            <div className="eui-bundle-report-grid">
                <ReportSection title="Components by size" description={`The ${Math.min(chartGroupCount, groups.length)} largest fluxo-ui parts, split into JavaScript and CSS.`}>
                    <BarChart
                        data={chartData}
                        series={groupSeries}
                        orientation="horizontal"
                        mode="stacked"
                        barSize={16}
                        categoryLabelWidth={150}
                        formatValue={formatValue}
                        formatTick={formatValue}
                        legendPosition="bottom"
                        locale={locale}
                        ariaLabel="fluxo-ui components by size"
                    />
                </ReportSection>
                <ReportSection title="fluxo-ui map" description="Click a component to zoom in, and click a file to see why it is included.">
                    <Treemap
                        data={treemapData}
                        rootLabel="fluxo-ui"
                        height={420}
                        formatValue={formatValue}
                        valueLabel="Size"
                        showPercent
                        onNodeClick={handleNodeClick}
                        ariaLabel="fluxo-ui contents by component"
                    />
                </ReportSection>
            </div>
            <ReportSection
                title="fluxo-ui components"
                description="Expand a component to see its files. Select a file to see the import chain that brought it in."
                actions={
                    <TextInput
                        value={filterText}
                        placeholder="Filter components and files"
                        aria-label="Filter fluxo-ui components and files"
                        clearable
                        onChange={(event) => setFilterText(event.value)}
                        onClear={() => setFilterText('')}
                    />
                }
            >
                <ReportTable
                    rows={rows}
                    locale={locale}
                    caption="fluxo-ui components in the bundle"
                    nameTitle="Component"
                    detailTitle="Included because"
                    filterText={filterText}
                    selectedModuleId={selectedModuleId}
                    onSelectModule={onSelectModule}
                    renderDetail={renderDetail}
                />
            </ReportSection>
        </div>
    );
};
