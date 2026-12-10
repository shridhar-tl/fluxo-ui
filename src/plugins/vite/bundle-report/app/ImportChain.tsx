import React, { useMemo } from 'react';

import { Tag } from '../../../../components/tag';
import type { BundleReportData, BundleReportSizeMode } from '../report-types';
import { formatBytes, sizeOf } from './report-format';
import { findImportChain, moduleDisplayName } from './report-model';

interface ImportChainProps {
    data: BundleReportData;
    moduleId: number;
    mode: BundleReportSizeMode;
    duplicates: Set<string>;
}

const maxImporters = 12;

export const ImportChain: React.FC<ImportChainProps> = ({ data, moduleId, mode, duplicates }) => {
    const chain = useMemo(() => findImportChain(data.modules, moduleId), [data.modules, moduleId]);
    const module = data.modules[moduleId];
    const file = data.files[module.fileId];
    const importers = [...module.importers, ...module.dynamicImporters];

    return (
        <div className="eui-bundle-report-chain">
            <p className="eui-bundle-report-chain-name eui-bundle-report-chain-target">{moduleDisplayName(data, moduleId, duplicates)}</p>
            <div className="eui-bundle-report-tags">
                <Tag size="sm" color="primary" label={formatBytes(sizeOf(module.sizes, mode), data.locale)} />
                <Tag size="sm" label={file.fileName} maxWidth={260} />
                {module.isEntry && <Tag size="sm" color="success" label="Entry module" />}
            </div>
            <h3 className="eui-bundle-report-chain-heading">Import chain from the entry point</h3>
            {chain.length === 1 && !module.isEntry ? (
                <p className="eui-bundle-report-muted">The bundler did not report what imports this file.</p>
            ) : (
                <ol className="eui-bundle-report-chain-list">
                    {chain.map((step, index) => (
                        <li key={step.moduleId} className="eui-bundle-report-chain-step">
                            <span className="eui-bundle-report-chain-name">{moduleDisplayName(data, step.moduleId, duplicates)}</span>
                            {index < chain.length - 1 && step.dynamic && <Tag size="xs" color="info" label="dynamic import" />}
                        </li>
                    ))}
                </ol>
            )}
            {importers.length > 0 && (
                <>
                    <h3 className="eui-bundle-report-chain-heading">
                        Imported directly by {importers.length} file{importers.length === 1 ? '' : 's'}
                    </h3>
                    <ul className="eui-bundle-report-chain-importers">
                        {importers.slice(0, maxImporters).map((importerId) => (
                            <li key={importerId} className="eui-bundle-report-chain-name">
                                {moduleDisplayName(data, importerId, duplicates)}
                            </li>
                        ))}
                        {importers.length > maxImporters && <li>and {importers.length - maxImporters} more</li>}
                    </ul>
                </>
            )}
        </div>
    );
};
