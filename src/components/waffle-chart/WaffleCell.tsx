import React from 'react';

import type { WaffleIcon, WaffleShape } from './waffle-types';

interface WaffleCellProps {
    shape: WaffleShape;
    x: number;
    y: number;
    size: number;
    radius: number;
    inset: number;
    icon?: WaffleIcon;
    className: string;
}

const WaffleCell: React.FC<WaffleCellProps> = ({ shape, x, y, size, radius, inset, icon: Icon, className }) => {
    if (shape === 'icon' && Icon) {
        return <Icon className={className} x={x} y={y} width={size} height={size} aria-hidden="true" focusable="false" />;
    }
    const inner = Math.max(0.5, size - inset * 2);
    if (shape === 'circle') {
        return <circle className={className} cx={x + size / 2} cy={y + size / 2} r={inner / 2} />;
    }
    if (shape === 'diamond') {
        const cx = x + size / 2;
        const cy = y + size / 2;
        const half = inner / 2;
        return <polygon className={className} points={`${cx},${cy - half} ${cx + half},${cy} ${cx},${cy + half} ${cx - half},${cy}`} />;
    }
    const rx = Math.min(radius, inner / 2);
    return <rect className={className} x={x + inset} y={y + inset} width={inner} height={inner} rx={rx} ry={rx} />;
};

export { WaffleCell };
