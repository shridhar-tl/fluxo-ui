const chunkHashPattern = /-[A-Za-z0-9_-]{8}(?=\.(?:[cm]?js|css)$)/;

const sharedDirs = new Set(['utils', 'hooks', 'services', 'types']);

const entrySubpaths: Record<string, string> = {
    index: 'fluxo-ui',
    'report-builder': 'fluxo-ui/report-builder',
    'report-viewer': 'fluxo-ui/report-viewer',
    chat: 'fluxo-ui/chat',
    charts: 'fluxo-ui/charts',
    editors: 'fluxo-ui/editors',
    pdf: 'fluxo-ui/pdf',
    'pdf-html': 'fluxo-ui/pdf/html',
    draw: 'fluxo-ui/draw',
    utils: 'fluxo-ui/utils',
    hooks: 'fluxo-ui/hooks',
    icons: 'fluxo-ui/icons',
    store: 'fluxo-ui/store',
    'store-middlewares': 'fluxo-ui/store/middlewares',
    services: 'fluxo-ui/services',
};

export const baseStylesGroup = 'Base styles';

const stripExtension = (segment: string): string => segment.replace(/\.[^.]+$/, '');

const toPascalCase = (name: string): string =>
    name
        .split(/[-_.]/)
        .filter((part) => part !== '')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');

const rootFileGroup = (fileName: string, isSource: boolean): string => {
    const name = stripExtension(fileName);
    if (isSource) return toPascalCase(name);
    const subpath = entrySubpaths[name];
    if (subpath) return `Entry ${subpath}`;
    if (/^[a-z0-9-]+$/.test(name)) return `${name} (bundled)`;
    return toPascalCase(name);
};

export const fluxoGroupForPath = (relativePath: string): string => {
    const isSource = relativePath.startsWith('src/');
    const rel = relativePath.replace(/^(?:dist|src)\//, '').replace(chunkHashPattern, '');
    const segments = rel.split('/');
    const first = segments[0];

    if (/(?:^|\/)eui-base\.(?:s?css|sass)$/.test(rel) || /(?:^|\/)_eui-[a-z-]+\.scss$/.test(rel)) return baseStylesGroup;

    if (segments.length === 1) return rootFileGroup(first, isSource);

    if (first === 'components') {
        if (segments.length === 2) return toPascalCase(stripExtension(segments[1]));
        return toPascalCase(segments[1]);
    }

    if (first === 'styles') {
        if (segments[1] === 'components' && segments.length === 3) return toPascalCase(stripExtension(segments[2]));
        return 'Styles';
    }

    if (first === 'shared') {
        if (segments[1] === 'vendor' && segments.length >= 3) return `${stripExtension(segments[2])} (bundled)`;
        return `Shared ${segments[1]}`;
    }

    if (sharedDirs.has(first)) return `Shared ${first}`;

    if (first === 'icons' || (first === 'assets' && segments[1] === 'icons')) return 'Icons';

    return toPascalCase(first);
};
