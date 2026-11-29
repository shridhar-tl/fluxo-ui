import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';

const componentEntries = ['.', './charts', './editors', './chat', './draw', './report-viewer', './report-builder'];

const collectPropsJson = (dir) => {
    const map = {};
    if (!existsSync(dir)) return map;
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) {
            Object.assign(map, collectPropsJson(full));
        } else if (entry.endsWith('.props.json')) {
            try {
                const data = JSON.parse(readFileSync(full, 'utf-8'));
                const compName = entry.replace('.props.json', '');
                map[compName] = data;
            } catch {}
        }
    }
    return map;
};

const slugToTitle = (slug) =>
    slug.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');

export const buildIndexFromSource = (sourcePath) => {
    const rootDir = resolve(sourcePath, '..');
    const pkg = existsSync(resolve(rootDir, 'package.json'))
        ? JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf-8'))
        : {};

    const parseNamedExports = () => {
        const indexPath = resolve(sourcePath, 'components/index.ts');
        if (!existsSync(indexPath)) return new Set();
        const src = readFileSync(indexPath, 'utf-8');
        const names = new Set();
        const namedRe = /export\s*(?:type\s*)?\{\s*([^}]+)\}\s*from/g;
        let m;
        while ((m = namedRe.exec(src))) {
            for (const raw of m[1].split(',')) {
                const clean = raw.trim().replace(/^type\s+/, '').replace(/^default\s+as\s+/, '').split(/\s+as\s+/).pop();
                if (clean && /^[A-Z]/.test(clean)) names.add(clean);
            }
        }
        return names;
    };

    const resolveImportPaths = () => {
        const importPaths = new Map();
        const collectNames = (file, names, seen) => {
            if (seen.has(file) || !existsSync(file)) return;
            seen.add(file);
            const src = readFileSync(file, 'utf-8');
            for (const m of src.matchAll(/export\s*(?:type\s*)?\{([^}]+)\}\s*from/g)) {
                for (const raw of m[1].split(',')) {
                    const name = raw.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop();
                    if (name) names.add(name);
                }
            }
            for (const m of src.matchAll(/export\s*\*\s*from\s*['"](\.[^'"]+)['"]/g)) {
                const target = resolve(dirname(file), m[1]);
                const next = [`${target}.ts`, `${target}.tsx`, join(target, 'index.ts')].find((candidate) => existsSync(candidate));
                if (next) collectNames(next, names, seen);
            }
        };
        for (const subpath of componentEntries) {
            const types = pkg.exports?.[subpath]?.types;
            if (!types) continue;
            const barrel = resolve(sourcePath, types.replace(/^\.\/dist\//, '').replace(/\.d\.ts$/, '.ts'));
            const names = new Set();
            collectNames(barrel, names, new Set());
            const spec = subpath === '.' ? pkg.name : `${pkg.name}/${subpath.slice(2)}`;
            for (const name of names) if (/^[A-Z]/.test(name) && !importPaths.has(name)) importPaths.set(name, spec);
        }
        return importPaths;
    };

    const parseThemeTokens = () => {
        const readScss = (file) => {
            const scssPath = resolve(sourcePath, 'components', file);
            return existsSync(scssPath) ? readFileSync(scssPath, 'utf-8') : '';
        };
        const tokens = new Set();
        const tokenRe = /(--eui-[a-z0-9-]+)\s*:/g;
        let m;
        const themeSrc = readScss('eui-base.scss');
        while ((m = tokenRe.exec(themeSrc))) tokens.add(m[1]);
        const breakpoints = [];
        const bpRe = /\$(bp-[a-z0-9]+)\s*:\s*([^;]+);/g;
        const varsSrc = readScss('_eui-vars.scss');
        while ((m = bpRe.exec(varsSrc))) breakpoints.push({ name: m[1], value: m[2].trim() });
        return { tokens: Array.from(tokens).sort(), breakpoints };
    };

    const collectExamples = () => {
        const pagesDir = resolve(sourcePath, 'story/pages');
        if (!existsSync(pagesDir)) return {};
        const examples = {};
        for (const entry of readdirSync(pagesDir)) {
            const fullPath = join(pagesDir, entry);
            if (!statSync(fullPath).isDirectory()) continue;
            const files = readdirSync(fullPath).filter((f) => f.endsWith('.tsx') && !f.endsWith('Page.tsx') && !f.endsWith('-story-data.ts'));
            if (files.length === 0) continue;
            const list = [];
            for (const f of files) {
                const code = readFileSync(join(fullPath, f), 'utf-8');
                if (code.length > 8000) continue;
                list.push({ title: f.replace(/\.tsx$/, ''), code });
            }
            if (list.length > 0) examples[entry] = list;
        }
        return examples;
    };

    const componentsPropsMap = collectPropsJson(resolve(sourcePath, 'components'));
    const storePropsMap = collectPropsJson(resolve(sourcePath, 'store'));
    const namedExports = parseNamedExports();
    const importPaths = resolveImportPaths();
    const { tokens, breakpoints } = parseThemeTokens();
    const examples = collectExamples();

    const components = {};
    const componentNames = new Set([...Object.keys(componentsPropsMap), ...namedExports]);
    for (const name of componentNames) {
        components[name] = {
            name,
            importFrom: importPaths.get(name) ?? null,
            examples: [],
            props: componentsPropsMap[name] || {},
        };
    }

    for (const [slug, demos] of Object.entries(examples)) {
        if (slug.startsWith('store-') || slug === 'hooks-utils' || slug === 'services' || slug === 'demo-showcase') continue;
        const candidates = [slugToTitle(slug), slugToTitle(slug).replace(/s$/, '')];
        let matched = candidates.find((c) => components[c]) || [...componentNames].find((n) => n.toLowerCase() === slug.replace(/-/g, '').toLowerCase()) || null;
        if (matched) {
            components[matched].storyDir = slug;
            components[matched].examples = demos;
        }
    }

    const storeApi = {
        groups: {},
        examples: {},
    };
    if (storePropsMap['store']) {
        for (const [groupKey, groupValue] of Object.entries(storePropsMap['store'])) {
            storeApi.groups[groupKey] = groupValue;
        }
    }
    if (storePropsMap['store-model']) {
        storeApi.groups.modelApiProps = storePropsMap['store-model'];
    }
    for (const [slug, demos] of Object.entries(examples)) {
        if (slug.startsWith('store-')) {
            const topic = slug.replace(/^store-/, '');
            storeApi.examples[topic] = demos.map((d) => ({ title: d.title, code: d.code }));
        }
    }

    const entryPoints = Object.entries(pkg.exports || {})
        .filter(([, value]) => value && typeof value === 'object' && (value.import || value.types))
        .map(([key]) => key);

    return {
        generatedAt: new Date().toISOString(),
        library: { name: pkg.name, version: pkg.version, description: pkg.description, homepage: pkg.homepage },
        entryPoints,
        components,
        storeApi,
        themes: {
            available: ['theme-blue', 'theme-green', 'theme-orange', 'theme-purple', 'theme-lara', 'theme-indigo', 'theme-rose', 'theme-amber', 'theme-teal', 'theme-emerald', 'theme-fuchsia', 'theme-slate'],
            darkModeClass: 'mode-dark',
            howToApply: `Apply a theme and dark mode by adding the class names to the <body> element. Both are optional — without them components render in the default blue/light palette.\n\ndocument.body.classList.add('theme-purple', 'mode-dark');`,
            howToImport: `Each theme ships as its own CSS subpath so only the theme you use is bundled. Import it once at your app entry:\n\nimport '${pkg.name || 'fluxo-ui'}/themes/purple';\n\nAvailable: ${pkg.name || 'fluxo-ui'}/themes/blue · green · orange · purple · lara · indigo · rose · amber · teal · emerald · fuchsia · slate. The default blue palette is already included with the components — only import a theme subpath if you switch to a non-blue theme.`,
            tokens,
            breakpoints,
        },
        quickStart: {
            install: `npm install ${pkg.name || 'fluxo-ui'}`,
            stylesAreAutomatic: `You do NOT need to import a global stylesheet. Importing any component automatically applies that component's CSS plus the base design tokens and dark-mode support. Just import and use:\n\nimport { Button, TextInput } from '${pkg.name || 'fluxo-ui'}';\n\nexport default function App() {\n  return (\n    <>\n      <TextInput placeholder="Your name" />\n      <Button label="Submit" />\n    </>\n  );\n}`,
            optionalTheme: `To use a brand theme other than the default blue, import its theme CSS once and add the class to <body>:\n\nimport '${pkg.name || 'fluxo-ui'}/themes/purple';\ndocument.body.classList.add('theme-purple');`,
        },
        managers: [
            { name: 'SnackbarManager', purpose: 'Global toast notifications', api: ['showSnackbar', 'hideSnackbar'], mountOnce: true },
            { name: 'TooltipManager', purpose: 'Global tooltips', api: ['showTooltip', 'hideTooltip'], mountOnce: true },
            { name: 'ContextMenuManager', purpose: 'Global right-click menus', api: ['showContextMenu'], mountOnce: true },
        ],
    };
};
