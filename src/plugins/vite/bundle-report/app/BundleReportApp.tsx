import React, { useCallback, useMemo, useState } from 'react';

import cn from 'classnames';

import { Drawer } from '../../../../components/drawer';
import { SelectButton } from '../../../../components/SelectButton';
import { TabPage, TabView } from '../../../../components/tab-view';
import type { BundleReportData, BundleReportSizeMode } from '../report-types';
import { FilesTab } from './FilesTab';
import { FindingsTab } from './FindingsTab';
import { FluxoTab } from './FluxoTab';
import { ImportChain } from './ImportChain';
import { OverviewTab } from './OverviewTab';
import { PackagesTab } from './PackagesTab';
import { formatDateTime, sizeModeLabels } from './report-format';
import { duplicatePackageNames } from './report-model';
import { SummaryCards } from './SummaryCards';
import './bundle-report.scss';

export type ColorMode = 'light' | 'dark';

interface BundleReportAppProps {
    data: BundleReportData;
    colorMode?: ColorMode;
    onColorModeChange?: (colorMode: ColorMode) => void;
    className?: string;
}

const colorModeItems = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
];

export const BundleReportApp: React.FC<BundleReportAppProps> = ({ data, colorMode, onColorModeChange, className }) => {
    const [mode, setMode] = useState<BundleReportSizeMode>(data.compression.gzip ? 'gzip' : 'raw');
    const [activeTab, setActiveTab] = useState(0);
    const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);

    const duplicates = useMemo(() => duplicatePackageNames(data.packages), [data.packages]);

    const sizeModeItems = useMemo(
        () =>
            (['raw', 'gzip', 'brotli'] as const)
                .filter((item) => item === 'raw' || data.compression[item])
                .map((item) => ({ value: item, label: sizeModeLabels[item] })),
        [data.compression],
    );

    const warningCount = data.findings.filter((finding) => finding.severity === 'warning').length;
    const handleSelectModule = useCallback((moduleId: number) => setSelectedModuleId(moduleId), []);
    const handleCloseChain = useCallback(() => setSelectedModuleId(null), []);

    const selectedModule = selectedModuleId !== null ? data.modules[selectedModuleId] : null;

    return (
        <div className={cn('eui-bundle-report', className)}>
            <header className="eui-bundle-report-header">
                <div>
                    <h1 className="eui-bundle-report-title">{data.title}</h1>
                    <p className="eui-bundle-report-subtitle">
                        Built {formatDateTime(data.generatedAt, data.locale)} with Vite {data.viteVersion}
                    </p>
                </div>
                <div className="eui-bundle-report-controls">
                    <div className="eui-bundle-report-control" role="group" aria-label="Size to show">
                        <span className="eui-bundle-report-control-label" aria-hidden="true">
                            Size
                        </span>
                        <SelectButton
                            items={sizeModeItems}
                            value={mode}
                            size="sm"
                            variant="segmented"
                            required
                            name="size-mode"
                            onChange={(event) => setMode(event.value as BundleReportSizeMode)}
                        />
                    </div>
                    {colorMode && onColorModeChange && (
                        <div className="eui-bundle-report-control" role="group" aria-label="Color mode">
                            <span className="eui-bundle-report-control-label" aria-hidden="true">
                                Theme
                            </span>
                            <SelectButton
                                items={colorModeItems}
                                value={colorMode}
                                size="sm"
                                variant="segmented"
                                required
                                name="color-mode"
                                onChange={(event) => onColorModeChange(event.value as ColorMode)}
                            />
                        </div>
                    )}
                </div>
            </header>
            <SummaryCards data={data} mode={mode} />
            <TabView activeIndex={activeTab} onTabChange={(event) => setActiveTab(event.index)} scrollable ariaLabel="Report sections">
                <TabPage header="Overview">
                    <OverviewTab data={data} mode={mode} duplicates={duplicates} onSelectModule={handleSelectModule} />
                </TabPage>
                <TabPage header="fluxo-ui">
                    <FluxoTab data={data} mode={mode} selectedModuleId={selectedModuleId} onSelectModule={handleSelectModule} />
                </TabPage>
                <TabPage header="Packages">
                    <PackagesTab
                        data={data}
                        mode={mode}
                        duplicates={duplicates}
                        selectedModuleId={selectedModuleId}
                        onSelectModule={handleSelectModule}
                    />
                </TabPage>
                <TabPage header="Output files">
                    <FilesTab
                        data={data}
                        mode={mode}
                        duplicates={duplicates}
                        selectedModuleId={selectedModuleId}
                        onSelectModule={handleSelectModule}
                    />
                </TabPage>
                <TabPage header={warningCount > 0 ? `Findings (${warningCount})` : 'Findings'}>
                    <FindingsTab data={data} duplicates={duplicates} onSelectModule={handleSelectModule} />
                </TabPage>
            </TabView>
            <Drawer
                open={selectedModule !== null}
                onClose={handleCloseChain}
                position="right"
                size="480px"
                title={selectedModule ? `Why is ${selectedModule.path.split('/').pop() ?? selectedModule.path} included?` : 'Import chain'}
            >
                {selectedModuleId !== null && <ImportChain data={data} moduleId={selectedModuleId} mode={mode} duplicates={duplicates} />}
            </Drawer>
        </div>
    );
};
