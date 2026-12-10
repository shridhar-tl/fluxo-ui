import React from 'react';

import { BundleReportApp } from '../../../plugins/vite/bundle-report/app/BundleReportApp';
import { ComponentDemo } from '../../ComponentDemo';
import { sampleReport } from './bundle-report-story-data';
import { proseClass } from './bundle-report-story-format';

const LiveReportDemo: React.FC = () => (
    <section id="example">
        <h2>Example Report</h2>
        <p className={proseClass}>
            This is the report viewer running on sample data from a small dashboard app. Switch tabs, change the size mode, and select any row to see
            its import chain. The Findings tab shows the two kinds of problem the report detects.
        </p>
        <ComponentDemo
            title="acme-dashboard production build"
            description="The same viewer that opens from the generated HTML file"
            centered={false}
        >
            <div style={{ width: '100%' }}>
                <BundleReportApp data={sampleReport} />
            </div>
        </ComponentDemo>
    </section>
);

export default LiveReportDemo;
