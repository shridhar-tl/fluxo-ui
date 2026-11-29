import React, { useState } from 'react';

import { SelectButton } from '../../../components';
import { useColorMode, useSystemColorMode } from '../../../hooks';
import type { ColorModePreference } from '../../../hooks';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';

const code = `import { useColorMode } from 'fluxo-ui/hooks';

const App = () => {
    // Adds mode-dark or mode-light to <body> and follows the system setting
    const mode = useColorMode('system');

    return <Layout mode={mode} />;
};`;

const preferenceItems = [
    { label: 'System', value: 'system' },
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
];

const readoutStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '24rem',
    padding: '1rem',
    borderRadius: '0.75rem',
    border: '1px solid var(--eui-border)',
    background: 'var(--eui-bg)',
    color: 'var(--eui-text)',
    textAlign: 'center',
};

const UseColorModeDemo: React.FC = () => {
    const [preference, setPreference] = useState<ColorModePreference>('system');
    const systemMode = useSystemColorMode();
    const mode = useColorMode(preference, { target: null });

    return (
        <>
            <ComponentDemo
                title="useColorMode"
                description="Applies the mode-dark or mode-light class to <body> (or to options.target) and keeps it in sync with the system color scheme while the preference is system. It returns the resolved mode. This demo passes target: null so it only reports the mode and leaves the page theme alone; change your system color scheme to see it update."
            >
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <SelectButton
                        items={preferenceItems}
                        value={preference}
                        onChange={(event) => setPreference(event.value as ColorModePreference)}
                        ariaLabel="Color mode preference"
                    />
                    <div style={readoutStyle} aria-live="polite">
                        <p className="font-semibold">
                            Resolved mode: <code className="font-mono" style={{ color: 'var(--eui-primary)' }}>{mode}</code>
                        </p>
                        <p className="text-sm mt-1" style={{ color: 'var(--eui-text-muted)' }}>
                            System setting (useSystemColorMode): <code className="font-mono">{systemMode}</code>
                        </p>
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default UseColorModeDemo;
