import { serializeSvg } from '../utils/svg-serialize';

export interface ChartImageOptions {
    /** Background of the image. Defaults to the first opaque background behind the element, or white. */
    background?: string;
    /** Image pixels per CSS pixel. Defaults to the device pixel ratio, at least 2 and at most 3. */
    pixelRatio?: number;
}

export interface ChartImage {
    /** PNG data URL. */
    dataUrl: string;
    /** Width of the element in CSS pixels. */
    width: number;
    /** Height of the element in CSS pixels. */
    height: number;
}

interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
}

type Draw = (ctx: CanvasRenderingContext2D) => void;

const borderSides = [
    { side: 'Top', line: (b: Box, w: number) => [b.x, b.y + w / 2, b.x + b.w, b.y + w / 2] },
    { side: 'Right', line: (b: Box, w: number) => [b.x + b.w - w / 2, b.y, b.x + b.w - w / 2, b.y + b.h] },
    { side: 'Bottom', line: (b: Box, w: number) => [b.x, b.y + b.h - w / 2, b.x + b.w, b.y + b.h - w / 2] },
    { side: 'Left', line: (b: Box, w: number) => [b.x + w / 2, b.y, b.x + w / 2, b.y + b.h] },
] as const;

const isTransparent = (color: string) => !color || color === 'transparent' || /,\s*0\)$|\/\s*0\)$/.test(color);

const px = (value: string) => parseFloat(value) || 0;

function backgroundBehind(element: Element): string {
    for (let el: Element | null = element; el; el = el.parentElement) {
        const color = getComputedStyle(el).backgroundColor;
        if (!isTransparent(color)) return color;
    }
    return '#ffffff';
}

function radiusOf(value: string, w: number, h: number): number {
    const radius = value.trim().endsWith('%') ? (parseFloat(value) / 100) * Math.min(w, h) : px(value);
    return Math.max(0, Math.min(radius, w / 2, h / 2));
}

function roundedClipFor(el: Element): (Box & { radius: number }) | null {
    for (let node: Element | null = el; node; node = node.parentElement) {
        const cs = getComputedStyle(node);
        const clips = node === el || cs.overflow !== 'visible';
        if (clips) {
            const rect = node.getBoundingClientRect();
            const radius = radiusOf(cs.borderTopLeftRadius, rect.width, rect.height);
            if (radius > 0) return { x: rect.left, y: rect.top, w: rect.width, h: rect.height, radius };
            if (node !== el) return null;
        }
    }
    return null;
}

function loadSvg(svg: SVGSVGElement, box: Box): Promise<HTMLImageElement | null> {
    const url = URL.createObjectURL(new Blob([serializeSvg(svg, box.w, box.h)], { type: 'image/svg+xml' }));
    const img = new Image();
    return new Promise<HTMLImageElement | null>((resolve) => {
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
    }).finally(() => URL.revokeObjectURL(url));
}

function paintBox(draws: Draw[], box: Box, cs: CSSStyleDeclaration, alpha: number): void {
    if (box.w <= 0 && box.h <= 0) return;
    const background = cs.backgroundColor;
    if (!isTransparent(background)) {
        const radius = Math.min(px(cs.borderTopLeftRadius), box.w / 2, box.h / 2);
        draws.push((ctx) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = background;
            ctx.beginPath();
            ctx.roundRect(box.x, box.y, box.w, box.h, radius);
            ctx.fill();
        });
    }
    for (const { side, line } of borderSides) {
        const width = px(cs.getPropertyValue(`border-${side.toLowerCase()}-width`));
        const style = cs.getPropertyValue(`border-${side.toLowerCase()}-style`);
        const color = cs.getPropertyValue(`border-${side.toLowerCase()}-color`);
        if (width <= 0 || style === 'none' || style === 'hidden' || isTransparent(color)) continue;
        const [x1, y1, x2, y2] = line(box, width);
        draws.push((ctx) => {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.setLineDash(style === 'dashed' ? [width * 2, width] : style === 'dotted' ? [width, width] : []);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
        });
    }
}

/** Box of an absolutely positioned ::before / ::after decoration, relative to the padding box of its element. */
function pseudoBox(rect: DOMRect, cs: CSSStyleDeclaration, ps: CSSStyleDeclaration): Box {
    const left = rect.left + px(cs.borderLeftWidth);
    const top = rect.top + px(cs.borderTopWidth);
    const innerWidth = rect.width - px(cs.borderLeftWidth) - px(cs.borderRightWidth);
    const innerHeight = rect.height - px(cs.borderTopWidth) - px(cs.borderBottomWidth);
    const extraX = ps.boxSizing === 'border-box' ? 0 : px(ps.paddingLeft) + px(ps.paddingRight) + px(ps.borderLeftWidth) + px(ps.borderRightWidth);
    const extraY = ps.boxSizing === 'border-box' ? 0 : px(ps.paddingTop) + px(ps.paddingBottom) + px(ps.borderTopWidth) + px(ps.borderBottomWidth);
    const w = px(ps.width) + extraX;
    const h = px(ps.height) + extraY;
    let x = left + (ps.left === 'auto' ? innerWidth - px(ps.right) - w : px(ps.left));
    let y = top + (ps.top === 'auto' ? innerHeight - px(ps.bottom) - h : px(ps.top));
    const matrix = /^matrix\(([^)]+)\)$/.exec(ps.transform);
    if (matrix) {
        const [a, b, c, d, e, f] = matrix[1].split(',').map(Number);
        if (a === 1 && b === 0 && c === 0 && d === 1) {
            x += e;
            y += f;
        }
    }
    return { x, y, w, h };
}

function paintPseudo(draws: Draw[], el: Element, rect: DOMRect, cs: CSSStyleDeclaration, pseudo: '::before' | '::after', alpha: number): void {
    const ps = getComputedStyle(el, pseudo);
    if (ps.content === 'none' || ps.content === 'normal' || ps.display === 'none' || ps.position !== 'absolute') return;
    paintBox(draws, pseudoBox(rect, cs, ps), ps, alpha * Number(ps.opacity));
}

function paintText(draws: Draw[], node: Text, parent: Element, cs: CSSStyleDeclaration, alpha: number): void {
    const raw = node.textContent ?? '';
    if (!raw.trim()) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const transform = (text: string) => (cs.textTransform === 'uppercase' ? text.toUpperCase() : cs.textTransform === 'lowercase' ? text.toLowerCase() : text);
    const pieces: { text: string; rect: DOMRect }[] = [];
    if (range.getClientRects().length <= 1) {
        pieces.push({ text: transform(raw.replace(/\s+/g, ' ').trim()), rect: range.getBoundingClientRect() });
    } else {
        for (const match of raw.matchAll(/\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            pieces.push({ text: transform(match[0]), rect: range.getBoundingClientRect() });
        }
    }
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const color = cs.color;
    const strike = cs.textDecorationLine.includes('line-through');
    const clip = cs.overflow !== 'visible' ? parent.getBoundingClientRect() : null;
    draws.push((ctx) => {
        ctx.save();
        if (clip) {
            ctx.beginPath();
            ctx.rect(clip.left, clip.top, clip.width, clip.height);
            ctx.clip();
        }
        ctx.globalAlpha = alpha;
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.textBaseline = 'middle';
        for (const { text, rect } of pieces) {
            const middle = rect.top + rect.height / 2;
            ctx.fillText(text, rect.left, middle);
            if (strike) {
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(rect.left, middle);
                ctx.lineTo(rect.right, middle);
                ctx.stroke();
            }
        }
        ctx.restore();
    });
}

/**
 * Renders a chart as it appears on screen — plot, legend and any title or caption inside the element — to a PNG,
 * for adding charts to exported spreadsheets, PDFs or downloads. Call it in the browser after the chart has rendered.
 */
export async function chartToImage(element: HTMLElement, options: ChartImageOptions = {}): Promise<ChartImage | null> {
    const origin = element.getBoundingClientRect();
    const width = Math.ceil(origin.width);
    const height = Math.ceil(origin.height);
    if (width <= 0 || height <= 0) return null;

    const draws: Draw[] = [];
    const loads: Promise<void>[] = [];

    const visit = (el: Element, parentAlpha: number) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const rect = el.getBoundingClientRect();
        if (cs.position === 'absolute' && rect.width <= 1 && rect.height <= 1) return;
        const alpha = parentAlpha * Number(cs.opacity);
        if (alpha <= 0) return;
        const box = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };

        if (el instanceof SVGSVGElement) {
            const index = draws.push(() => undefined) - 1;
            loads.push(
                loadSvg(el, box).then((img) => {
                    if (img) draws[index] = (ctx) => ((ctx.globalAlpha = alpha), ctx.drawImage(img, box.x, box.y, box.w, box.h));
                }),
            );
            return;
        }
        if (el instanceof HTMLCanvasElement || el instanceof HTMLImageElement) {
            if (el instanceof HTMLImageElement && (!el.complete || el.naturalWidth === 0)) return;
            const clip = roundedClipFor(el);
            draws.push((ctx) => {
                ctx.globalAlpha = alpha;
                if (clip) {
                    ctx.beginPath();
                    ctx.roundRect(clip.x, clip.y, clip.w, clip.h, clip.radius);
                    ctx.clip();
                }
                ctx.drawImage(el, box.x, box.y, box.w, box.h);
            });
            return;
        }

        paintBox(draws, box, cs, alpha);
        paintPseudo(draws, el, rect, cs, '::before', alpha);
        for (const child of Array.from(el.childNodes)) {
            if (child instanceof Element) visit(child, alpha);
            else if (child instanceof Text) paintText(draws, child, el, cs, alpha);
        }
        paintPseudo(draws, el, rect, cs, '::after', alpha);
    };

    visit(element, 1);
    await Promise.all(loads);

    const ratio = options.pixelRatio ?? Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(ratio, ratio);
    ctx.fillStyle = options.background ?? backgroundBehind(element);
    ctx.fillRect(0, 0, width, height);
    ctx.translate(-origin.left, -origin.top);
    for (const draw of draws) {
        ctx.save();
        draw(ctx);
        ctx.restore();
    }
    try {
        return { dataUrl: canvas.toDataURL('image/png'), width, height };
    } catch {
        return null;
    }
}
