import React from 'react';

import { Alert } from '../../../../components/alert';
import { Button } from '../../../../components/Button';
import { EmptyState } from '../../../../components/empty-state';
import type { BundleReportData, BundleReportFinding } from '../report-types';
import { formatBytes } from './report-format';
import { moduleDisplayName } from './report-model';

interface FindingsTabProps {
    data: BundleReportData;
    duplicates: Set<string>;
    onSelectModule: (moduleId: number) => void;
}

const visibleModuleCount = 6;

const FindingCard: React.FC<{ finding: BundleReportFinding } & FindingsTabProps> = ({ finding, data, duplicates, onSelectModule }) => (
    <Alert
        type={finding.severity === 'warning' ? 'warning' : 'info'}
        variant="left-accent"
        title={finding.title}
        headingLevel={3}
        role="none"
        description={
            <>
                <p className="eui-bundle-report-finding-detail">{finding.detail}</p>
                <p className="eui-bundle-report-finding-size">Raw size involved: {formatBytes(finding.raw, data.locale)}</p>
                {finding.moduleIds.length > 0 && (
                    <ul className="eui-bundle-report-finding-modules">
                        {finding.moduleIds.slice(0, visibleModuleCount).map((moduleId) => (
                            <li key={moduleId}>
                                <span className="eui-bundle-report-chain-name">{moduleDisplayName(data, moduleId, duplicates)}</span>
                                <Button size="xs" layout="outlined" label="Show import chain" onClick={() => onSelectModule(moduleId)} />
                            </li>
                        ))}
                        {finding.moduleIds.length > visibleModuleCount && <li>and {finding.moduleIds.length - visibleModuleCount} more files</li>}
                    </ul>
                )}
            </>
        }
    />
);

export const FindingsTab: React.FC<FindingsTabProps> = ({ data, duplicates, onSelectModule }) => {
    if (data.findings.length === 0) {
        return (
            <div className="eui-bundle-report-tab">
                <EmptyState
                    variant="success"
                    title="No problems found"
                    description="No package is bundled twice, and every fluxo-ui style in the bundle comes with the component code that uses it."
                />
            </div>
        );
    }

    return (
        <div className="eui-bundle-report-tab eui-bundle-report-findings">
            {data.findings.map((finding) => (
                <FindingCard key={finding.id} finding={finding} data={data} duplicates={duplicates} onSelectModule={onSelectModule} />
            ))}
        </div>
    );
};
