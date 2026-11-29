const inlinedSvgProperties = [
    'display',
    'visibility',
    'fill',
    'fill-opacity',
    'stroke',
    'stroke-width',
    'stroke-opacity',
    'stroke-dasharray',
    'stroke-dashoffset',
    'stroke-linecap',
    'stroke-linejoin',
    'stop-color',
    'stop-opacity',
    'opacity',
    'font-family',
    'font-size',
    'font-weight',
    'text-anchor',
    'dominant-baseline',
];

/** Standalone SVG markup of a rendered SVG, with its computed styles inlined so it draws the same without the page's stylesheets. */
export function serializeSvg(svg: SVGSVGElement, width: number, height: number): string {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const sourceNodes = [svg, ...Array.from(svg.querySelectorAll('*'))];
    const cloneNodes = [clone, ...Array.from(clone.querySelectorAll('*'))];
    sourceNodes.forEach((node, i) => {
        const target = cloneNodes[i];
        if (!(target instanceof SVGElement)) return;
        const cs = getComputedStyle(node);
        for (const prop of inlinedSvgProperties) {
            const value = cs.getPropertyValue(prop);
            if (value) target.style.setProperty(prop, value);
        }
        if (node === svg) target.style.setProperty('color', cs.color);
    });
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));
    return new XMLSerializer().serializeToString(clone);
}
