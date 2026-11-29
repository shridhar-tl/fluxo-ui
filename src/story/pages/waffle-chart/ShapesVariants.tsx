import React, { useState } from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleShape, WaffleVariant } from '../../../charts';
import { Card, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { deviceShare, groupStyle, shapeOptions, variantOptions } from './waffle-story-data';

const ShapesVariants: React.FC = () => {
    const [variant, setVariant] = useState<WaffleVariant>('solid');

    const code = `<WaffleChart data={data} shape="rounded" variant="${variant}" />
<WaffleChart data={data} shape="circle" variant="${variant}" cellGap={4} />
<WaffleChart data={data} shape="diamond" variant="${variant}" />
<WaffleChart data={data} shape="square" variant="${variant}" cellGap={1} cellSize={16} />`;

    return (
        <>
            <ComponentDemo title="Shapes & Fill Styles" description="Pick a cell shape and a fill style. Empty cells follow the fill style automatically.">
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Fill style</span>
                        <SelectButton items={variantOptions} value={variant} onChange={(event) => setVariant(event.value as WaffleVariant)} ariaLabel="Fill style" />
                    </div>
                    <div style={groupStyle}>
                        {shapeOptions.map((option) => (
                            <Card key={option.value} title={option.label} padding="sm">
                                <WaffleChart
                                    data={deviceShare}
                                    total={100}
                                    shape={option.value as WaffleShape}
                                    variant={variant}
                                    cellSize={option.value === 'square' ? 16 : 18}
                                    cellGap={option.value === 'square' ? 1 : option.value === 'circle' ? 4 : 3}
                                    legend="none"
                                    width="100%"
                                    valueLabel={`${option.label} device share`}
                                />
                            </Card>
                        ))}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ShapesVariants;
