import type { TreemapAppearance, TreemapColorMode, TreemapColorScheme, TreemapLabelPosition, TreemapLayout, TreemapNode, TreemapSize } from '../../../components';

export interface Option<V extends string> {
    label: string;
    value: V;
}

export const browserShare: TreemapNode[] = [
    { id: 'chrome', label: 'Chrome', value: 6480 },
    { id: 'safari', label: 'Safari', value: 1890 },
    { id: 'edge', label: 'Edge', value: 520 },
    { id: 'firefox', label: 'Firefox', value: 270 },
    { id: 'samsung', label: 'Samsung Internet', value: 220 },
    { id: 'opera', label: 'Opera', value: 210 },
    { id: 'uc', label: 'UC Browser', value: 110 },
    { id: 'other', label: 'Other', value: 300 },
];

const company = (id: string, label: string, value: number, colorValue: number): TreemapNode => ({ id, label, value, colorValue });

export const marketSectors: TreemapNode[] = [
    {
        id: 'tech',
        label: 'Technology',
        children: [
            company('aurora', 'Aurora Systems', 3120, 2.4),
            company('nimbus', 'Nimbus Cloud', 2810, 1.1),
            company('quanta', 'Quanta Chips', 2240, -3.2),
            company('pixel', 'Pixelworks', 960, 0.6),
            company('cobalt', 'Cobalt Software', 720, -1.4),
            company('lattice', 'Lattice Data', 410, 4.8),
        ],
    },
    {
        id: 'health',
        label: 'Healthcare',
        children: [
            company('verde', 'Verde Pharma', 1480, -0.8),
            company('helix', 'Helix Bio', 920, 3.6),
            company('carewell', 'Carewell', 610, 0.2),
            company('medisonic', 'Medisonic', 380, -2.1),
        ],
    },
    {
        id: 'finance',
        label: 'Financials',
        children: [
            company('harbor', 'Harbor Bank', 1320, 0.9),
            company('summit', 'Summit Capital', 860, -0.4),
            company('ledger', 'Ledger Pay', 640, 5.2),
            company('crest', 'Crest Insurance', 450, -1.7),
        ],
    },
    {
        id: 'energy',
        label: 'Energy',
        children: [
            company('solace', 'Solace Power', 780, -4.1),
            company('petra', 'Petra Oil', 690, -2.6),
            company('windline', 'Windline', 330, 1.8),
        ],
    },
    {
        id: 'consumer',
        label: 'Consumer',
        children: [
            company('basket', 'Basket Retail', 1150, 1.3),
            company('roam', 'Roam Motors', 970, -5.4),
            company('brew', 'Brewhouse', 420, 0.4),
            company('loom', 'Loom Apparel', 260, 2.2),
        ],
    },
    {
        id: 'industrial',
        label: 'Industrials',
        children: [
            company('forge', 'Forge Works', 640, 0.7),
            company('railco', 'Railco', 520, -0.9),
            company('aero', 'Aero Dynamics', 480, 2.9),
        ],
    },
];

export const diskUsage: TreemapNode[] = [
    {
        id: 'projects',
        label: 'Projects',
        children: [
            {
                id: 'projects/web',
                label: 'web-app',
                children: [
                    { id: 'projects/web/node_modules', label: 'node_modules', value: 1840 },
                    { id: 'projects/web/dist', label: 'dist', value: 320 },
                    { id: 'projects/web/src', label: 'src', value: 96 },
                    { id: 'projects/web/assets', label: 'assets', value: 410 },
                ],
            },
            {
                id: 'projects/mobile',
                label: 'mobile-app',
                children: [
                    { id: 'projects/mobile/build', label: 'build', value: 1210 },
                    { id: 'projects/mobile/pods', label: 'Pods', value: 760 },
                    { id: 'projects/mobile/src', label: 'src', value: 140 },
                ],
            },
            { id: 'projects/scripts', label: 'scripts', value: 24 },
        ],
    },
    {
        id: 'media',
        label: 'Media',
        children: [
            {
                id: 'media/videos',
                label: 'Videos',
                children: [
                    { id: 'media/videos/2025', label: '2025', value: 4200 },
                    { id: 'media/videos/2026', label: '2026', value: 2900 },
                ],
            },
            {
                id: 'media/photos',
                label: 'Photos',
                children: [
                    { id: 'media/photos/raw', label: 'RAW', value: 2650 },
                    { id: 'media/photos/edited', label: 'Edited', value: 880 },
                    { id: 'media/photos/phone', label: 'Phone', value: 1340 },
                ],
            },
            { id: 'media/music', label: 'Music', value: 620 },
        ],
    },
    {
        id: 'documents',
        label: 'Documents',
        children: [
            { id: 'documents/work', label: 'Work', value: 540 },
            { id: 'documents/taxes', label: 'Taxes', value: 120 },
            { id: 'documents/books', label: 'eBooks', value: 380 },
        ],
    },
    {
        id: 'system',
        label: 'System',
        children: [
            { id: 'system/cache', label: 'Cache', value: 1450 },
            { id: 'system/logs', label: 'Logs', value: 310 },
            { id: 'system/apps', label: 'Applications', value: 2280 },
        ],
    },
];

export const regionalSales: TreemapNode[] = [
    {
        id: 'na',
        label: 'North America',
        children: [
            {
                id: 'na-us',
                label: 'United States',
                children: [
                    { id: 'na-us-laptops', label: 'Laptops', value: 4200 },
                    { id: 'na-us-phones', label: 'Phones', value: 3800 },
                    { id: 'na-us-audio', label: 'Audio', value: 1250 },
                    { id: 'na-us-wear', label: 'Wearables', value: 900 },
                ],
            },
            {
                id: 'na-ca',
                label: 'Canada',
                children: [
                    { id: 'na-ca-laptops', label: 'Laptops', value: 880 },
                    { id: 'na-ca-phones', label: 'Phones', value: 760 },
                    { id: 'na-ca-audio', label: 'Audio', value: 240 },
                ],
            },
            {
                id: 'na-mx',
                label: 'Mexico',
                children: [
                    { id: 'na-mx-phones', label: 'Phones', value: 690 },
                    { id: 'na-mx-laptops', label: 'Laptops', value: 410 },
                ],
            },
        ],
    },
    {
        id: 'eu',
        label: 'Europe',
        children: [
            {
                id: 'eu-de',
                label: 'Germany',
                children: [
                    { id: 'eu-de-laptops', label: 'Laptops', value: 1650 },
                    { id: 'eu-de-phones', label: 'Phones', value: 1420 },
                    { id: 'eu-de-audio', label: 'Audio', value: 520 },
                ],
            },
            {
                id: 'eu-fr',
                label: 'France',
                children: [
                    { id: 'eu-fr-phones', label: 'Phones', value: 1180 },
                    { id: 'eu-fr-laptops', label: 'Laptops', value: 960 },
                    { id: 'eu-fr-wear', label: 'Wearables', value: 340 },
                ],
            },
            {
                id: 'eu-uk',
                label: 'United Kingdom',
                children: [
                    { id: 'eu-uk-laptops', label: 'Laptops', value: 1310 },
                    { id: 'eu-uk-phones', label: 'Phones', value: 1250 },
                    { id: 'eu-uk-audio', label: 'Audio', value: 470 },
                ],
            },
        ],
    },
    {
        id: 'apac',
        label: 'Asia Pacific',
        children: [
            {
                id: 'apac-jp',
                label: 'Japan',
                children: [
                    { id: 'apac-jp-phones', label: 'Phones', value: 1720 },
                    { id: 'apac-jp-audio', label: 'Audio', value: 980 },
                    { id: 'apac-jp-laptops', label: 'Laptops', value: 860 },
                ],
            },
            {
                id: 'apac-in',
                label: 'India',
                children: [
                    { id: 'apac-in-phones', label: 'Phones', value: 2450 },
                    { id: 'apac-in-laptops', label: 'Laptops', value: 640 },
                ],
            },
            {
                id: 'apac-au',
                label: 'Australia',
                children: [
                    { id: 'apac-au-laptops', label: 'Laptops', value: 520 },
                    { id: 'apac-au-phones', label: 'Phones', value: 480 },
                ],
            },
        ],
    },
    {
        id: 'latam',
        label: 'Latin America',
        children: [
            { id: 'latam-br', label: 'Brazil', value: 1340 },
            { id: 'latam-ar', label: 'Argentina', value: 420 },
            { id: 'latam-cl', label: 'Chile', value: 310 },
        ],
    },
];

export interface ProductMeta {
    trend: number[];
    owner: string;
}

export const productPortfolio: TreemapNode<ProductMeta>[] = [
    { id: 'p-analytics', label: 'Analytics', value: 482, colorValue: 18, data: { trend: [30, 32, 35, 34, 38, 41, 44, 48], owner: 'Data team' } },
    { id: 'p-billing', label: 'Billing', value: 356, colorValue: 6, data: { trend: [40, 41, 40, 42, 43, 42, 44, 45], owner: 'Payments' } },
    { id: 'p-messaging', label: 'Messaging', value: 298, colorValue: -9, data: { trend: [52, 50, 49, 47, 46, 44, 45, 43], owner: 'Comms' } },
    { id: 'p-search', label: 'Search', value: 221, colorValue: 12, data: { trend: [18, 19, 21, 20, 23, 24, 26, 27], owner: 'Discovery' } },
    { id: 'p-identity', label: 'Identity', value: 174, colorValue: 3, data: { trend: [22, 22, 23, 23, 22, 24, 24, 25], owner: 'Platform' } },
    { id: 'p-storage', label: 'Storage', value: 139, colorValue: -4, data: { trend: [30, 29, 30, 28, 27, 28, 27, 26], owner: 'Infra' } },
    { id: 'p-maps', label: 'Maps', value: 96, colorValue: 22, data: { trend: [8, 9, 10, 11, 12, 13, 15, 16], owner: 'Geo' } },
];

export const departmentBudget: TreemapNode[] = [
    {
        id: 'eng',
        label: 'Engineering',
        value: 5200,
        children: [
            { id: 'eng-salaries', label: 'Salaries', value: 3100 },
            { id: 'eng-cloud', label: 'Cloud', value: 900 },
            { id: 'eng-tools', label: 'Tools', value: 340 },
        ],
    },
    {
        id: 'sales',
        label: 'Sales',
        value: 2600,
        children: [
            { id: 'sales-salaries', label: 'Salaries', value: 1500 },
            { id: 'sales-travel', label: 'Travel', value: 420 },
        ],
    },
    {
        id: 'marketing',
        label: 'Marketing',
        value: 1900,
        children: [
            { id: 'mkt-ads', label: 'Ads', value: 980 },
            { id: 'mkt-events', label: 'Events', value: 610 },
        ],
    },
];

export const longTail: TreemapNode[] = [
    { id: 'lt-a', label: 'Electronics', value: 4200 },
    { id: 'lt-b', label: 'Home & Kitchen', value: 2900 },
    { id: 'lt-c', label: 'Fashion', value: 2300 },
    { id: 'lt-d', label: 'Books', value: 1100 },
    ...['Garden', 'Toys', 'Pet Supplies', 'Automotive', 'Music', 'Crafts', 'Office', 'Baby', 'Luggage', 'Software', 'Grocery', 'Beauty', 'Tools'].map((label, i) => ({
        id: `lt-small-${i}`,
        label,
        value: 60 + ((i * 37) % 140),
    })),
];

export const invalidValues: TreemapNode[] = [
    { id: 'iv-1', label: 'Valid 400', value: 400 },
    { id: 'iv-2', label: 'Valid 250', value: 250 },
    { id: 'iv-3', label: 'Zero', value: 0 },
    { id: 'iv-4', label: 'Negative', value: -120 },
    { id: 'iv-5', label: 'Not a number', value: Number.NaN },
    { id: 'iv-6', label: 'Infinite', value: Number.POSITIVE_INFINITY },
    { id: 'iv-7', label: 'Null', value: null },
    { id: 'iv-8', label: 'Valid 90', value: 90 },
    { id: 'iv-9', label: 'Empty group', children: [{ id: 'iv-9a', label: 'Zero child', value: 0 }] },
];

export const longLabels: TreemapNode[] = [
    { id: 'll-1', label: 'An exceptionally long category name that will not fit on one line', value: 520 },
    { id: 'll-2', label: 'Supercalifragilisticexpialidocious', value: 340 },
    { id: 'll-3', label: 'Internationalization and localization services', value: 260 },
    { id: 'll-4', label: '数据可视化', value: 180 },
    { id: 'll-5', label: 'تحليل البيانات', value: 120 },
    { id: 'll-6', label: 'Short', value: 40 },
];

export const duplicateIds: TreemapNode[] = [
    { id: 'same', label: 'First "same"', value: 300 },
    { id: 'same', label: 'Second "same"', value: 200 },
    { label: 'No id A', value: 150 },
    { label: 'No id B', value: 100 },
];

const buildDeep = (depth: number, prefix: string): TreemapNode => ({
    id: prefix,
    label: `Level ${depth}`,
    children:
        depth >= 7
            ? [
                  { id: `${prefix}-x`, label: `Leaf ${depth}a`, value: 30 },
                  { id: `${prefix}-y`, label: `Leaf ${depth}b`, value: 20 },
              ]
            : [buildDeep(depth + 1, `${prefix}-${depth + 1}`), { id: `${prefix}-side`, label: `Side ${depth}`, value: 40 }],
});

export const deepTree: TreemapNode[] = [buildDeep(1, 'deep')];

export const layoutOptions: Option<TreemapLayout>[] = [
    { label: 'Squarified', value: 'squarified' },
    { label: 'Binary', value: 'binary' },
    { label: 'Slice', value: 'slice' },
    { label: 'Dice', value: 'dice' },
    { label: 'Slice & dice', value: 'slice-dice' },
];

export const sortOptions: Option<'desc' | 'asc' | 'none'>[] = [
    { label: 'Largest first', value: 'desc' },
    { label: 'Smallest first', value: 'asc' },
    { label: 'Data order', value: 'none' },
];

export const appearanceOptions: (Option<TreemapAppearance> & { description: string })[] = [
    { label: 'Flat', value: 'flat', description: 'Solid tiles separated by thin gaps' },
    { label: 'Bordered', value: 'bordered', description: 'Edge-to-edge tiles with hairline borders' },
    { label: 'Rounded', value: 'rounded', description: 'Soft corners, wider gaps and a light shadow' },
    { label: 'Gradient', value: 'gradient', description: 'Each tile shaded from light to dark' },
    { label: 'Outline', value: 'outline', description: 'Tinted tiles with a colored outline' },
    { label: 'Glass', value: 'glass', description: 'Translucent frosted tiles' },
];

export const sizeOptions: Option<TreemapSize>[] = [
    { label: 'Small', value: 'sm' },
    { label: 'Medium', value: 'md' },
    { label: 'Large', value: 'lg' },
];

export const colorModeOptions: Option<TreemapColorMode>[] = [
    { label: 'Diverging', value: 'diverging' },
    { label: 'Category', value: 'category' },
    { label: 'Value', value: 'value' },
    { label: 'Depth', value: 'depth' },
    { label: 'Single', value: 'single' },
];

export const schemesByMode: Record<TreemapColorMode, Option<TreemapColorScheme>[]> = {
    category: [
        { label: 'Default', value: 'default' },
        { label: 'Vivid', value: 'vivid' },
        { label: 'Pastel', value: 'pastel' },
        { label: 'Earth', value: 'earth' },
        { label: 'Ocean', value: 'ocean' },
    ],
    depth: [
        { label: 'Default', value: 'default' },
        { label: 'Vivid', value: 'vivid' },
        { label: 'Ocean', value: 'ocean' },
    ],
    single: [
        { label: 'Default', value: 'default' },
        { label: 'Vivid', value: 'vivid' },
        { label: 'Earth', value: 'earth' },
    ],
    value: [
        { label: 'Blues', value: 'blues' },
        { label: 'Greens', value: 'greens' },
        { label: 'Purples', value: 'purples' },
        { label: 'Heat', value: 'heat' },
        { label: 'Viridis', value: 'viridis' },
    ],
    diverging: [
        { label: 'Red / green', value: 'red-green' },
        { label: 'Red / blue', value: 'red-blue' },
    ],
};

export const labelPositionOptions: Option<TreemapLabelPosition>[] = [
    { label: 'Top left', value: 'top-left' },
    { label: 'Center', value: 'center' },
    { label: 'Bottom left', value: 'bottom-left' },
];

export const formatMegabytes = (value: number): string => (value >= 1024 ? `${(value / 1024).toFixed(1)} GB` : `${Math.round(value)} MB`);

export const formatBillions = (value: number): string => `$${value >= 1000 ? `${(value / 1000).toFixed(2)}T` : `${Math.round(value)}B`}`;

export const formatSignedPercent = (value: number): string => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

export const formatThousandsCurrency = (value: number): string => `$${(value / 1000).toFixed(1)}M`;
