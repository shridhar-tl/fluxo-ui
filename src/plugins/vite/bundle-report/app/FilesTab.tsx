import React, { useMemo, useState } from 'react';

import { TextInput } from '../../../../components/TextInput';
import type { BundleReportData, BundleReportFile, BundleReportSizeMode } from '../report-types';
import { sizeOf } from './report-format';
import { modulesByPackage, packageLabel, buildPathTree, pathTreeToRows, type ReportRow } from './report-model';
import { ReportSection } from './ReportSection';
import { ReportTable } from './ReportTable';

interface FilesTabProps {
    data: BundleReportData;
    mode: BundleReportSizeMode;
    duplicates: Set<string>;
    selectedModuleId: number | null;
    onSelectModule: (moduleId: number) => void;
}

const fileKindLabels: Record<BundleReportFile['kind'], string> = {
    js: 'JavaScript',
    css: 'CSS',
    html: 'HTML',
    asset: 'Asset',
};

const describeFile = (file: BundleReportFile): string => {
    const role = file.isEntry ? 'entry' : file.isDynamicEntry ? 'lazy-loaded' : null;
    return role ? `${fileKindLabels[file.kind]}, ${role}` : fileKindLabels[file.kind];
};

export const FilesTab: React.FC<FilesTabProps> = ({ data, mode, duplicates, selectedModuleId, onSelectModule }) => {
    const [filterText, setFilterText] = useState('');
    const total = sizeOf(data.totals, mode);

    const rows = useMemo<ReportRow[]>(() => {
        const modulesByFile = new Map<number, typeof data.modules>();
        for (const module of data.modules) {
            const list = modulesByFile.get(module.fileId) ?? [];
            list.push(module);
            modulesByFile.set(module.fileId, list);
        }
        return data.files.map((file): ReportRow => {
            const fileId = `f${file.id}`;
            const fileSize = sizeOf(file.sizes, mode);
            const grouped = modulesByPackage(modulesByFile.get(file.id) ?? []);
            const children = [...grouped.entries()]
                .map(([packageId, modules]): ReportRow => {
                    const tree = buildPathTree(modules, mode);
                    const id = `${fileId}/p${packageId}`;
                    return {
                        id,
                        name: packageLabel(data.packages[packageId], duplicates),
                        kind: 'package',
                        size: tree.size,
                        share: total > 0 ? tree.size / total : 0,
                        detail: `${fileSize > 0 ? Math.round((tree.size / fileSize) * 100) : 0}% of this file`,
                        moduleId: null,
                        children: pathTreeToRows(tree, id, total, () => ''),
                    };
                })
                .filter((row) => row.size > 0);
            return {
                id: fileId,
                name: file.fileName,
                kind: 'file',
                size: fileSize,
                share: total > 0 ? fileSize / total : 0,
                detail: describeFile(file),
                moduleId: null,
                children,
            };
        });
    }, [data, duplicates, mode, total]);

    return (
        <div className="eui-bundle-report-tab">
            <ReportSection
                title="Output files"
                description="Every file the build wrote, split into the packages and source files it contains."
                actions={
                    <TextInput
                        value={filterText}
                        placeholder="Filter files"
                        aria-label="Filter output files"
                        clearable
                        onChange={(event) => setFilterText(event.value)}
                        onClear={() => setFilterText('')}
                    />
                }
            >
                <ReportTable
                    rows={rows}
                    locale={data.locale}
                    caption="Output files"
                    nameTitle="File / package / source"
                    detailTitle="Detail"
                    filterText={filterText}
                    selectedModuleId={selectedModuleId}
                    onSelectModule={onSelectModule}
                    height={620}
                />
            </ReportSection>
        </div>
    );
};
