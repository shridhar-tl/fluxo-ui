import React, { useId } from 'react';

import type { ListItem } from '../../../../../types';
import { Dropdown } from '../../../../Dropdown';
import { InputSwitch } from '../../../../InputSwitch';
import { NumericInput } from '../../../../NumericInput';
import { SelectButton } from '../../../../SelectButton';
import { Slider } from '../../../../slider/Slider';
import { TextInput } from '../../../../TextInput';
import { ColorInput } from '../ColorInput';

interface FieldShellProps {
    label: string;
    htmlFor?: string;
    labelId?: string;
    hint?: string;
    aside?: React.ReactNode;
    children: React.ReactNode;
}

export const FieldShell: React.FC<FieldShellProps> = ({ label, htmlFor, labelId, hint, aside, children }) => (
    <div className="eui-rb-prop-field">
        <div className="eui-rb-prop-field-label-row">
            <label className="eui-rb-prop-field-label" htmlFor={htmlFor} id={labelId}>
                {label}
            </label>
            {aside}
        </div>
        {children}
        {hint && <span className="eui-rb-prop-hint">{hint}</span>}
    </div>
);

interface SwitchFieldProps {
    label: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    hint?: string;
}

export const SwitchField: React.FC<SwitchFieldProps> = ({ label, checked, onChange, hint }) => {
    const id = useId();
    return (
        <div className="eui-rb-chart-switch">
            <div className="eui-rb-chart-switch-row">
                <label className="eui-rb-chart-switch-label" htmlFor={id}>
                    {label}
                </label>
                <InputSwitch id={id} checked={checked} onChange={(e) => onChange(e.value)} size="sm" ariaLabel={label} />
            </div>
            {hint && <span className="eui-rb-prop-hint">{hint}</span>}
        </div>
    );
};

interface SegmentedFieldProps {
    label: string;
    items: ListItem[];
    value: string;
    onChange: (value: string) => void;
    hint?: string;
}

export const SegmentedField: React.FC<SegmentedFieldProps> = ({ label, items, value, onChange, hint }) => {
    const labelId = useId();
    return (
        <FieldShell label={label} labelId={labelId} hint={hint}>
            <SelectButton items={items} value={value} onChange={(e) => onChange(e.value)} size="xs" fullWidth required ariaLabelledBy={labelId} />
        </FieldShell>
    );
};

interface SelectFieldProps {
    label: string;
    options: ListItem[];
    value: string;
    onChange: (value: string) => void;
    hint?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({ label, options, value, onChange, hint }) => (
    <FieldShell label={label} hint={hint}>
        <Dropdown options={options} value={value} onChange={(e) => onChange(String(e.value ?? ''))} size="sm" ariaLabel={label} />
    </FieldShell>
);

interface NumberFieldProps {
    label: string;
    value: number | undefined;
    onChange: (value: number | undefined) => void;
    min?: number;
    max?: number;
    step?: number;
    placeholder?: string;
    hint?: string;
}

export const NumberField: React.FC<NumberFieldProps> = ({ label, value, onChange, min, max, step, placeholder, hint }) => {
    const id = useId();
    return (
        <FieldShell label={label} htmlFor={id} hint={hint}>
            <NumericInput id={id} value={value} onChange={(e) => onChange(e.value)} min={min} max={max} step={step} placeholder={placeholder} size="sm" aria-label={label} />
        </FieldShell>
    );
};

interface SliderFieldProps {
    label: string;
    value: number | undefined;
    defaultValue: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step: number;
    format?: (value: number) => string;
    hint?: string;
}

const formatPlain = (value: number): string => String(Math.round(value * 100) / 100);

export const SliderField: React.FC<SliderFieldProps> = ({ label, value, defaultValue, onChange, min, max, step, format = formatPlain, hint }) => {
    const labelId = useId();
    const current = value ?? defaultValue;
    return (
        <FieldShell label={label} labelId={labelId} hint={hint} aside={<span className="eui-rb-chart-slider-value">{format(current)}</span>}>
            <div className="eui-rb-chart-slider">
                <Slider
                    value={current}
                    min={min}
                    max={max}
                    step={step}
                    snap
                    size="sm"
                    ariaLabelledBy={labelId}
                    tooltipFormat={format}
                    onChange={(next) => {
                        if (typeof next === 'number') onChange(Math.round(next / step) * step);
                    }}
                />
            </div>
        </FieldShell>
    );
};

interface ColorFieldProps {
    label: string;
    value: string | undefined;
    onChange: (value: string | undefined) => void;
    placeholder?: string;
    hint?: string;
}

export const ColorField: React.FC<ColorFieldProps> = ({ label, value, onChange, placeholder = 'Default', hint }) => (
    <FieldShell label={label} hint={hint}>
        <ColorInput value={value} onChange={onChange} aria-label={label} placeholder={placeholder} />
    </FieldShell>
);

interface TextFieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    hint?: string;
}

export const TextField: React.FC<TextFieldProps> = ({ label, value, onChange, placeholder, hint }) => {
    const id = useId();
    return (
        <FieldShell label={label} htmlFor={id} hint={hint}>
            <TextInput id={id} value={value} onChange={(e) => onChange(e.value)} placeholder={placeholder} size="sm" aria-label={label} />
        </FieldShell>
    );
};

export const FieldRow: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="eui-rb-prop-row">{children}</div>;
