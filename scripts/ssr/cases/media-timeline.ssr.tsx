import { MediaTimeline } from '../../../src/components/canvas-draw';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const mediaTimelineSsr: SsrSuite = {
    component: 'MediaTimeline',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MediaTimeline items={[{ id: 'i1', label: 'Arrow', showAtMs: 0, hideAtMs: 2000, groupId: null, transition: 'none' }]} groups={[]} durationMs={10000} currentMs={0} selectedItemId={null} onSelectItem={noop} onUpdateItem={noop} onUpdateGroup={noop} onAddGroup={noop} onDeleteGroup={noop} onSeek={noop} />,
            contains: ['eui-media-timeline'],
        },
    ],
};
