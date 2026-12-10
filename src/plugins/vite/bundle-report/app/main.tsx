import React from 'react';

import { createRoot } from 'react-dom/client';

import '../../../../styles/base-theme.css';
import '../../../../components/eui-base.scss';
import './report-page.scss';
import { bundleReportDataElementId, type BundleReportData } from '../report-types';
import type { ColorMode } from './BundleReportApp';
import { ReportPage } from './ReportPage';

const dataElement = document.getElementById(bundleReportDataElementId);
const rootElement = document.getElementById('root');

if (dataElement && rootElement) {
    const data = JSON.parse(dataElement.textContent ?? '') as BundleReportData;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialColorMode: ColorMode = data.theme === 'auto' ? (prefersDark ? 'dark' : 'light') : data.theme;
    createRoot(rootElement).render(
        <React.StrictMode>
            <ReportPage data={data} initialColorMode={initialColorMode} />
        </React.StrictMode>,
    );
}
