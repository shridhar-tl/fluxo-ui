import React, { useState } from 'react';

import { MarkdownEditor, type MarkdownShortcode } from '../../../editors';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';

const media: Record<string, string> = {
    forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800',
    ocean: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
};

const initial = `# Shortcodes

Write \`{name:value}\` anywhere in the text and render it with your own component.

Press {kbd:Ctrl+S} to save, or {kbd:Esc} to cancel.

{image:forest}

Unknown references stay as plain text: {image:missing}
`;

const kbdStyle: React.CSSProperties = {
    display: 'inline-block',
    padding: '0 0.375rem',
    border: '1px solid var(--eui-border)',
    borderRadius: 4,
    background: 'var(--eui-bg-subtle)',
    fontFamily: 'monospace',
    fontSize: '0.8125em',
};

const renderShortcode = ({ name, value }: MarkdownShortcode): React.ReactNode => {
    if (name === 'kbd') return <kbd style={kbdStyle}>{value}</kbd>;
    if (name === 'image' && media[value]) return <img src={media[value]} alt={value} loading="lazy" />;
    return null;
};

const code = `const renderShortcode = ({ name, value }: MarkdownShortcode) => {
    if (name === 'kbd') return <kbd>{value}</kbd>;
    if (name === 'image' && media[value]) return <img src={media[value]} alt={value} />;
    return null;
};

<MarkdownEditor value={value} onChange={setValue} defaultView="split" renderShortcode={renderShortcode} />
<MarkdownPreview value={value} renderShortcode={renderShortcode} />`;

const Shortcodes: React.FC = () => {
    const [value, setValue] = useState(initial);

    return (
        <>
            <ComponentDemo
                title="Shortcodes"
                description="Render {name:value} tokens as your own elements in both the editor preview and MarkdownPreview."
            >
                <MarkdownEditor value={value} onChange={setValue} defaultView="split" minHeight="320px" renderShortcode={renderShortcode} />
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Shortcodes;
