import React, { useEffect, useState } from 'react';

import type { BundleReportData } from '../report-types';
import { BundleReportApp, type ColorMode } from './BundleReportApp';

interface ReportPageProps {
    data: BundleReportData;
    initialColorMode: ColorMode;
}

const darkClass = 'mode-dark';

export const ReportPage: React.FC<ReportPageProps> = ({ data, initialColorMode }) => {
    const [colorMode, setColorMode] = useState<ColorMode>(initialColorMode);

    useEffect(() => {
        document.body.classList.toggle(darkClass, colorMode === 'dark');
    }, [colorMode]);

    return <BundleReportApp data={data} colorMode={colorMode} onColorModeChange={setColorMode} />;
};
