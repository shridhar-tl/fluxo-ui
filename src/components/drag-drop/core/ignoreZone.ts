export const dragIgnoreAttr = 'data-eui-dnd-ignore';

export function isInDragIgnoreZone(target: EventTarget | null, node: HTMLElement): boolean {
    if (!(target instanceof Element)) return false;
    const zone = target.closest(`[${dragIgnoreAttr}]`);
    return !!zone && node.contains(zone);
}
