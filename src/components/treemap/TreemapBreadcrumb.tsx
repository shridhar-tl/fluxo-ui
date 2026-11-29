import React, { useMemo } from 'react';

import { BackIcon } from '../../assets/icons';
import { Breadcrumb } from '../Breadcrumb';
import type { BreadcrumbItem } from '../Breadcrumb';

export interface TreemapTrailEntry {
    key: string;
    label: string;
}

interface TreemapBreadcrumbProps {
    trail: TreemapTrailEntry[];
    onNavigate: (key: string) => void;
}

const TreemapBreadcrumb: React.FC<TreemapBreadcrumbProps> = ({ trail, onNavigate }) => {
    const items = useMemo<BreadcrumbItem[]>(() => trail.map((entry) => ({ label: entry.label })), [trail]);
    const parent = trail.length > 1 ? trail[trail.length - 2] : null;

    return (
        <div className="eui-treemap-trail">
            <button
                type="button"
                className="eui-treemap-back"
                onClick={() => parent && onNavigate(parent.key)}
                disabled={!parent}
                aria-label={parent ? `Back to ${parent.label}` : 'At top level'}
                title={parent ? `Back to ${parent.label}` : undefined}
            >
                <BackIcon aria-hidden="true" focusable="false" />
            </button>
            <Breadcrumb
                className="eui-treemap-breadcrumb"
                items={items}
                aria-label="Treemap level"
                onItemClick={(_, index) => {
                    const entry = trail[index];
                    if (entry && index < trail.length - 1) onNavigate(entry.key);
                }}
            />
        </div>
    );
};

export { TreemapBreadcrumb };
