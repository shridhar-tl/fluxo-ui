import React, { useMemo } from 'react';

import { Card } from '../../../../components/card';
import type { BundleReportData, BundleReportSizeMode, BundleReportSizes } from '../report-types';
import { formatBytes, formatShare, sizeOf } from './report-format';

interface SummaryCardsProps {
    data: BundleReportData;
    mode: BundleReportSizeMode;
}

interface Stat {
    label: string;
    value: string;
    hint: string;
}

const sumSizes = (items: BundleReportSizes[], mode: BundleReportSizeMode): number => items.reduce((acc, sizes) => acc + sizeOf(sizes, mode), 0);

export const SummaryCards: React.FC<SummaryCardsProps> = ({ data, mode }) => {
    const stats = useMemo<Stat[]>(() => {
        const { locale } = data;
        const total = sizeOf(data.totals, mode);
        const js = sumSizes(data.files.filter((file) => file.kind === 'js').map((file) => file.sizes), mode);
        const css = sumSizes(data.files.filter((file) => file.kind === 'css').map((file) => file.sizes), mode);
        const fluxoIds = new Set(data.packages.filter((pkg) => pkg.isFluxo).map((pkg) => pkg.id));
        const fluxo = sumSizes(data.modules.filter((module) => fluxoIds.has(module.packageId)).map((module) => module.sizes), mode);
        const packageCount = data.packages.filter((pkg) => pkg.kind === 'package').length;
        const moduleCount = data.modules.filter((module) => module.sizes.raw > 0).length;
        const warnings = data.findings.filter((finding) => finding.severity === 'warning').length;
        const share = (value: number) => formatShare(total > 0 ? value / total : 0, locale);
        return [
            { label: 'Total output', value: formatBytes(total, locale), hint: `${data.files.length} files` },
            { label: 'JavaScript', value: formatBytes(js, locale), hint: share(js) },
            { label: 'CSS', value: formatBytes(css, locale), hint: share(css) },
            { label: 'fluxo-ui', value: formatBytes(fluxo, locale), hint: `${share(fluxo)} of the bundle` },
            { label: 'Packages', value: packageCount.toLocaleString(locale), hint: `${moduleCount.toLocaleString(locale)} source files` },
            { label: 'Warnings', value: warnings.toLocaleString(locale), hint: warnings === 0 ? 'Nothing suspicious' : 'See the Findings tab' },
        ];
    }, [data, mode]);

    return (
        <ul className="eui-bundle-report-stats" aria-label="Bundle summary">
            {stats.map((stat) => (
                <li key={stat.label}>
                    <Card variant="outlined" padding="sm" className="eui-bundle-report-stat">
                        <div className="eui-bundle-report-stat-body">
                            <span className="eui-bundle-report-stat-label">{stat.label}</span>
                            <span className="eui-bundle-report-stat-value">{stat.value}</span>
                            <span className="eui-bundle-report-stat-hint">{stat.hint}</span>
                        </div>
                    </Card>
                </li>
            ))}
        </ul>
    );
};
