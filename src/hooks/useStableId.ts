import { useId } from 'react';

const unsafeIdCharacters = /[^a-zA-Z0-9_-]/g;

export const toSafeId = (id: string): string => id.replace(unsafeIdCharacters, '');

export const useStableId = (prefix?: string): string => {
    const safeId = toSafeId(useId());
    return prefix ? `${prefix}-${safeId}` : safeId;
};
