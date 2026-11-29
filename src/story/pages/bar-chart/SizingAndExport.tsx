import React, { useRef, useState } from 'react';

import { BarChart, chartToImage } from '../../../charts';
import type { ChartImage } from '../../../charts';
import { Button, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { headingStyle, rowLabelStyle, rowStyle, stackStyle, subtleStyle } from '../../demo-styles';
import { captionStyle, channelData, channelSeries, chartFrameStyle } from './bar-chart-story-data';

const heightItems = [
    { value: '120', label: '120px' },
    { value: '220', label: '220px' },
    { value: '320', label: '320px' },
    { value: '440', label: '440px' },
];

const code = `<div style={{ height: 320 }}>
    <BarChart data={visitsByQuarter} series={channels} height="fill" legendPosition="bottom" />
</div>

const chartRef = useRef<HTMLDivElement>(null);

<div ref={chartRef}>
    <h3>Visits by quarter</h3>
    <BarChart data={visitsByQuarter} series={channels} mode="stacked" />
</div>

const image = await chartToImage(chartRef.current);
// image.dataUrl is a PNG of the heading, legend and bars; image.width and image.height are its CSS size.`;

const SizingAndExport: React.FC = () => {
    const [frameHeight, setFrameHeight] = useState('320');
    const exportRef = useRef<HTMLDivElement>(null);
    const [image, setImage] = useState<ChartImage | null>(null);

    const exportImage = async () => {
        if (exportRef.current) setImage(await chartToImage(exportRef.current));
    };

    return (
        <>
            <ComponentDemo
                title="Fill the Parent Height"
                description="height='fill' sizes the chart to its parent, which needs a definite height. The plot takes the space the legend leaves and follows the parent when it resizes. Below the legend plus an 80px plot the chart stops shrinking, so this scrolling frame shows a scrollbar at 120px instead of cutting the legend off."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Parent height</span>
                        <SelectButton items={heightItems} value={frameHeight} onChange={(event) => setFrameHeight(String(event.value))} ariaLabel="Parent height" />
                    </div>
                    <div style={{ ...chartFrameStyle, height: Number(frameHeight), overflow: 'auto', border: '1px dashed var(--eui-border)', borderRadius: 8, padding: 8 }}>
                        <BarChart data={channelData} series={channelSeries} height="fill" legendPosition="bottom" ariaLabel="Visits by channel per quarter" />
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo
                title="Export as Image"
                description="chartToImage draws a rendered chart, with its legend and any heading inside the element, to a PNG for spreadsheets, PDFs and downloads."
            >
                <div style={stackStyle}>
                    <div ref={exportRef} style={chartFrameStyle}>
                        <h3 style={{ ...headingStyle, fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>Visits by quarter</h3>
                        <p style={{ ...subtleStyle, fontSize: '0.8125rem', marginBottom: 8 }}>All channels, stacked</p>
                        <BarChart data={channelData} series={channelSeries} mode="stacked" ariaLabel="Visits by channel per quarter, stacked" />
                    </div>
                    <div style={rowStyle}>
                        <Button label="Export as PNG" onClick={exportImage} />
                    </div>
                    {image && (
                        <div style={chartFrameStyle}>
                            <img src={image.dataUrl} alt="Exported chart" style={{ width: image.width, maxWidth: '100%', border: '1px solid var(--eui-border)', borderRadius: 8 }} />
                            <p style={captionStyle}>{`PNG of ${image.width} × ${image.height} CSS pixels`}</p>
                        </div>
                    )}
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default SizingAndExport;
