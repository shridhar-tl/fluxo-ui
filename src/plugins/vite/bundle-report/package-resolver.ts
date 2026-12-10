import fs from 'fs';
import path from 'path';

export interface ResolvedPackage {
    name: string;
    version: string | null;
    root: string;
}

interface PackageManifest {
    name?: unknown;
    version?: unknown;
}

const readManifest = (manifestPath: string): ResolvedPackage | null => {
    try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as PackageManifest;
        if (typeof manifest.name !== 'string' || manifest.name === '') return null;
        return {
            name: manifest.name,
            version: typeof manifest.version === 'string' ? manifest.version : null,
            root: path.dirname(manifestPath),
        };
    } catch {
        return null;
    }
};

export const createPackageResolver = () => {
    const cache = new Map<string, ResolvedPackage | null>();

    const resolveDir = (dir: string): ResolvedPackage | null => {
        const visited: string[] = [];
        let current = dir;
        let found: ResolvedPackage | null = null;
        for (;;) {
            if (cache.has(current)) {
                found = cache.get(current) ?? null;
                break;
            }
            visited.push(current);
            const manifestPath = path.join(current, 'package.json');
            if (fs.existsSync(manifestPath)) {
                const manifest = readManifest(manifestPath);
                if (manifest) {
                    found = manifest;
                    break;
                }
            }
            const parent = path.dirname(current);
            if (parent === current) break;
            current = parent;
        }
        for (const dirPath of visited) cache.set(dirPath, found);
        return found;
    };

    return (filePath: string): ResolvedPackage | null => resolveDir(path.dirname(filePath));
};
