import React from 'react';

import { HeartFilledIcon } from '../../../assets/icons';
import { WaffleChart } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { donationHearts, formatNumber, reviewRatings, surveyPeople } from './waffle-story-data';

const code = `import { WaffleChart } from 'fluxo-ui/charts';
import { HeartFilledIcon, UserFilledIcon } from 'fluxo-ui/icons';

<WaffleChart
    shape="icon"
    data={[
        { label: 'Promoters', value: 2350, color: '#15803d', icon: UserFilledIcon },
        { label: 'Passives', value: 1275, color: '#b45309', icon: UserFilledIcon },
        { label: 'Detractors', value: 640, color: '#dc2626', icon: UserFilledIcon },
    ]}
    unitValue={100}
    unitLabel="customers"
    partialCells
    columns={12}
    legendValue="value"
/>

<WaffleChart shape="icon" icon={HeartFilledIcon} data={raised} total={10000} unitValue={500} partialCells />`;

const formatDollars = (value: number) => `$${formatNumber(value)}`;

const Pictograms: React.FC = () => (
    <>
        <ComponentDemo
            title="Pictograms & Unit Mode"
            description="Set unitValue so each cell stands for a fixed amount and the grid grows to fit. With partialCells the remainder is drawn as a partly filled icon."
        >
            <div style={{ ...stackStyle, gap: '1.5rem' }}>
                <Card title="Survey responses" subtitle="4,265 customers" padding="md">
                    <WaffleChart
                        shape="icon"
                        data={surveyPeople}
                        unitValue={100}
                        unitLabel="customers"
                        partialCells
                        columns={12}
                        cellSize={26}
                        cellGap={4}
                        legendValue="value"
                        legend="right"
                        valueLabel="Survey"
                    />
                </Card>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', width: '100%' }}>
                    <Card title="Fundraiser" subtitle="$7,350 of $10,000" padding="md">
                        <WaffleChart
                            shape="icon"
                            icon={HeartFilledIcon}
                            data={donationHearts}
                            total={10000}
                            unitValue={500}
                            partialCells
                            columns={10}
                            cellSize={24}
                            emptyLabel="To go"
                            legendValue="value"
                            formatValue={formatDollars}
                            animation="fade"
                        />
                    </Card>
                    <Card title="Review ratings" subtitle="50 reviews" padding="md">
                        <WaffleChart
                            shape="icon"
                            data={reviewRatings}
                            unitValue={1}
                            unitLabel="reviews"
                            columns={10}
                            cellSize={22}
                            showUnitCaption={false}
                            legendValue="value"
                        />
                    </Card>
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Pictograms;
