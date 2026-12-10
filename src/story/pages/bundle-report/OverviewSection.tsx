import React from 'react';

import cn from 'classnames';

import type { FeatureItem } from '../../FeatureCard';
import { FeatureGrid } from '../../FeatureCard';
import { useStoryTheme } from '../../StoryThemeContext';
import { proseClass } from './bundle-report-story-format';

const features: FeatureItem[] = [
    {
        title: 'See Tree Shaking at Work',
        description: 'Only the modules that survived tree shaking are listed. Import one component and watch exactly what it brings with it, and nothing else.',
        icon: 'M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z',
    },
    {
        title: 'Every Byte Accounted For',
        description: 'Each output file is split across the source files inside it, so package and file totals add up to the bytes on disk.',
        icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    },
    {
        title: 'fluxo-ui per Component',
        description: 'See the JavaScript and CSS of every fluxo-ui component in your bundle, and whether your code or another component pulled it in.',
        icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
    },
    {
        title: 'Import Chains',
        description: 'Select any file to see the path of imports from your entry point to it, and find out why it was included.',
        icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1',
    },
    {
        title: 'Problem Findings',
        description: 'Flags packages bundled more than once, and fluxo-ui styles that ship without the component code that uses them.',
        icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    },
    {
        title: 'Nothing Added to Your App',
        description: 'The plugin runs only during the build. Your bundle is byte-for-byte the same with or without it.',
        icon: 'M5 13l4 4L19 7',
    },
];

const OverviewSection: React.FC = () => {
    const { isDark } = useStoryTheme();

    return (
        <section id="overview">
            <div className="mb-2">
                <h1 className={cn('text-2xl md:text-4xl font-bold mb-4', { 'text-gray-100': isDark, 'text-gray-900': !isDark })}>Bundle Report</h1>
                <p className={cn('text-base md:text-xl', { 'text-gray-400': isDark, 'text-gray-600': !isDark })}>
                    See exactly what gets bundled into your app, and watch tree shaking at work: every package, every file and every fluxo-ui
                    component that made it into your production build, with its share of the total.
                </p>
            </div>
            <p className={proseClass}>
                fluxo-ui is built so that you only ship what you import. Each component is its own module, so a build that uses <code>Button</code>{' '}
                and <code>Table</code> carries those two, the helpers they share, and their styles. The report makes that visible: the fluxo-ui tab
                lists each component that reached your bundle, tells you whether your code imported it or another component needed it, and leaves
                out everything the bundler removed. Add an import, rebuild, and compare.
            </p>
            <p className={proseClass}>
                Add <code>bundleReport</code> to your Vite config and every <code>vite build</code> writes one self-contained HTML file. Open it in a
                browser to see which libraries take the most space, which fluxo-ui components ship with your app, and whether anything is bundled that
                your app does not need. The file works offline and needs no server.
            </p>
            <FeatureGrid features={features} />
        </section>
    );
};

export default OverviewSection;
