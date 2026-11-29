import React from 'react';

import { Heatmap } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { galleryRows, schemeGallery } from './heatmap-story-data';

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '1rem',
    width: '100%',
};

const customColors = ['#ecfeff', '#a5f3fc', '#8b5cf6', '#4c1d95'];
const themeColors = ['var(--eui-bg-subtle)', 'var(--eui-primary)'];

const code = `<Heatmap data={data} scheme="viridis" />
<Heatmap data={data} scheme="heat" reverse />
<Heatmap data={data} colors={['#ecfeff', '#a5f3fc', '#8b5cf6', '#4c1d95']} />
<Heatmap data={data} colors={['var(--eui-bg-subtle)', 'var(--eui-primary)']} />`;

const ColorSchemes: React.FC = () => (
    <>
        <ComponentDemo title="Color Schemes" description="Twelve built-in schemes. Tone schemes, GitHub and diverging blend with the theme surface, so they adapt to light and dark mode.">
            <div style={gridStyle}>
                {schemeGallery.map((item) => (
                    <Card key={item.scheme} title={item.title} padding="sm">
                        <Heatmap data={galleryRows} scheme={item.scheme} xAxisPosition="none" yAxisPosition="none" legend="none" cellGap={2} ariaLabel={`${item.title} scheme sample`} />
                    </Card>
                ))}
                <Card title="Custom stops" padding="sm">
                    <Heatmap data={galleryRows} colors={customColors} xAxisPosition="none" yAxisPosition="none" legend="none" ariaLabel="Custom color stops sample" />
                </Card>
                <Card title="Theme variables" padding="sm">
                    <Heatmap
                        data={galleryRows}
                        colors={themeColors}
                        xAxisPosition="none"
                        yAxisPosition="none"
                        legend="none"
                        ariaLabel="Theme variable sample"
                    />
                </Card>
                <Card title="Heat · reversed" padding="sm">
                    <Heatmap data={galleryRows} scheme="heat" reverse xAxisPosition="none" yAxisPosition="none" legend="none" ariaLabel="Reversed heat sample" />
                </Card>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ColorSchemes;
