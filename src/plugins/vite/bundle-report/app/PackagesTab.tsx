import React, { useMemo, useState } from 'react';

import { TextInput } from '../../../../components/TextInput';
import type { BundleReportData, BundleReportSizeMode } from '../report-types';
import { sizeOf } from './report-format';
import { buildPathTree, modulesByPackage, packageLabel, pathTreeToRows, type ReportRow } from './report-model';
import { ReportSection } from './ReportSection';
import { ReportTable } from './ReportTable';

interface PackagesTabProps {
    data: BundleReportData;
    mode: BundleReportSizeMode;
    duplicates: Set<string>;
    selectedModuleId: number | null;
    onSelectModule: (moduleId: number) => void;
}

const packageKindDetail = {
    app: 'Your source files',
    runtime: 'Code added by the bundler',
    package: 'Dependency',
    generated: 'Written by a plugin with no source file',
};

export const PackagesTab: React.FC<PackagesTabProps> = ({ data, mode, duplicates, selectedModuleId, onSelectModule }) => {
    const [filterText, setFilterText] = useState('');
    const total = sizeOf(data.totals, mode);

    const rows = useMemo<ReportRow[]>(() => {
        const grouped = modulesByPackage(data.modules);
        const describe = (moduleId: number) => data.files[data.modules[moduleId].fileId].fileName;
        return data.packages
            .map((pkg): ReportRow => {
                const tree = buildPathTree(grouped.get(pkg.id) ?? [], mode);
                const id = `p${pkg.id}`;
                const detail = pkg.kind === 'package' && pkg.version ? `${packageKindDetail[pkg.kind]} v${pkg.version}` : packageKindDetail[pkg.kind];
                return {
                    id,
                    name: packageLabel(pkg, duplicates),
                    kind: 'package',
                    size: tree.size,
                    share: total > 0 ? tree.size / total : 0,
                    detail,
                    moduleId: null,
                    children: pathTreeToRows(tree, id, total, describe),
                };
            })
            .filter((row) => row.size > 0);
    }, [data.files, data.modules, data.packages, duplicates, mode, total]);

    return (
        <div className="eui-bundle-report-tab">
            <ReportSection
                title="All packages"
                description="Every package in the bundle with all of its files. The detail column of a file shows the output file it was written to."
                actions={
                    <TextInput
                        value={filterText}
                        placeholder="Filter packages and files"
                        aria-label="Filter packages and files"
                        clearable
                        onChange={(event) => setFilterText(event.value)}
                        onClear={() => setFilterText('')}
                    />
                }
            >
                <ReportTable
                    rows={rows}
                    locale={data.locale}
                    caption="Packages in the bundle"
                    nameTitle="Package / file"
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
