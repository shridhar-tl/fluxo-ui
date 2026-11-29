import React from 'react';

import { TimesIcon } from '../../../../assets/icons';
import { Button } from '../../../Button';
import { ColorPicker } from '../../../color-picker';
import { isHexColor } from './color-value';

interface ColorInputProps {
    value: string | undefined;
    onChange: (value: string | undefined) => void;
    'aria-label'?: string;
    placeholder?: string;
}

export const ColorInput: React.FC<ColorInputProps> = ({ value, onChange, 'aria-label': ariaLabel, placeholder = 'inherit' }) => (
    <div className="eui-rb-color-input">
        <ColorPicker
            variant="input"
            editable
            size="sm"
            showAlpha={false}
            value={isHexColor(value) ? value : ''}
            onChange={(color) => onChange(color)}
            placeholder={placeholder}
            ariaLabel={ariaLabel ?? 'Color'}
        />
        {value && (
            <Button layout="plain" size="xs" onClick={() => onChange(undefined)} ariaLabel={`Clear ${ariaLabel ?? 'color'}`} leftIcon={<TimesIcon aria-hidden="true" />} />
        )}
    </div>
);
