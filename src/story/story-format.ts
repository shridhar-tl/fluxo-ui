const maxDecimals = 2;

export const roundValue = (value: number, decimals = maxDecimals): number => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
};

export const formatDecimal = (value: number, decimals = maxDecimals): string => String(roundValue(value, decimals));
