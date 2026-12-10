import React from 'react';

export interface DefinitionItem {
    label: string;
    text: string;
}

export const DefinitionList: React.FC<{ items: DefinitionItem[] }> = ({ items }) => (
    <ul className="space-y-3 mb-6">
        {items.map((item) => (
            <li key={item.label} className="leading-relaxed" style={{ color: 'var(--eui-text-muted)' }}>
                <strong style={{ color: 'var(--eui-text)' }}>{item.label}.</strong> {item.text}
            </li>
        ))}
    </ul>
);
