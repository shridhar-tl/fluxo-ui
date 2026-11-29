import type {
    PaginationAlign,
    PaginationAppearance,
    PaginationLabels,
    PaginationShape,
    PaginationSize,
    PaginationVariant,
} from '../../../components';

export interface Order {
    id: number;
    customer: string;
    amount: number;
}

const customers = ['Avery Lane', 'Jordan Blake', 'Riley Chen', 'Morgan Diaz', 'Casey Patel', 'Taylor Kim', 'Quinn Rossi', 'Harper Nash'];

export const orders: Order[] = Array.from({ length: 245 }, (_, index) => ({
    id: 1001 + index,
    customer: customers[index % customers.length],
    amount: Number((((index * 37) % 900) + 49.99).toFixed(2)),
}));

export const variantItems: { label: string; value: PaginationVariant }[] = [
    { label: 'Pages', value: 'pages' },
    { label: 'Simple', value: 'simple' },
    { label: 'Compact', value: 'compact' },
    { label: 'Dots', value: 'dots' },
];

export const appearanceItems: { label: string; value: PaginationAppearance; description: string }[] = [
    { label: 'Outlined', value: 'outlined', description: 'Bordered items, tinted active page' },
    { label: 'Filled', value: 'filled', description: 'Solid items, primary active page' },
    { label: 'Soft', value: 'soft', description: 'Borderless items, tinted active page' },
    { label: 'Ghost', value: 'ghost', description: 'Borderless items, primary active page' },
    { label: 'Underline', value: 'underline', description: 'Tab-like underline on the active page' },
    { label: 'Segmented', value: 'segmented', description: 'Joined button group' },
];

export const shapeItems: { label: string; value: PaginationShape }[] = [
    { label: 'Rounded', value: 'rounded' },
    { label: 'Circle', value: 'circle' },
    { label: 'Square', value: 'square' },
];

export const sizeItems: { label: string; value: PaginationSize }[] = [
    { label: 'Small', value: 'sm' },
    { label: 'Medium', value: 'md' },
    { label: 'Large', value: 'lg' },
];

export const alignItems: { label: string; value: PaginationAlign }[] = [
    { label: 'Start', value: 'start' },
    { label: 'Center', value: 'center' },
    { label: 'End', value: 'end' },
    { label: 'Between', value: 'between' },
];

export const spanishLabels: PaginationLabels = {
    rowsPerPage: 'Filas por página',
    goTo: 'Ir a',
    go: 'Ir',
    of: 'de',
    first: 'Primera página',
    previous: 'Página anterior',
    next: 'Página siguiente',
    last: 'Última página',
    pageInput: 'Número de página',
    page: (page) => `Página ${page}`,
    status: (page, totalPages) => `Página ${page} de ${totalPages}`,
    range: (start, end, totalItems) => `Mostrando ${start}–${end} de ${totalItems}`,
};

export const formatAmount = (amount: number): string =>
    amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
