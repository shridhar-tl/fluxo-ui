export const lowerBound = (xs: ArrayLike<number>, value: number): number => {
    let lo = 0;
    let hi = xs.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (xs[mid] < value) lo = mid + 1;
        else hi = mid;
    }
    return lo;
};

export const upperBound = (xs: ArrayLike<number>, value: number): number => {
    let lo = 0;
    let hi = xs.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (xs[mid] <= value) lo = mid + 1;
        else hi = mid;
    }
    return lo;
};

export const nearestIndex = (xs: ArrayLike<number>, value: number, from: number, to: number): number => {
    if (to <= from) return from;
    const position = Math.min(to, Math.max(from, lowerBound(xs, value)));
    if (position <= from) return from;
    const before = position - 1;
    return Math.abs(xs[before] - value) <= Math.abs(xs[position] - value) ? before : position;
};

export const downsampleIndices = (indices: number[], xs: ArrayLike<number>, ys: ArrayLike<number>, threshold: number): number[] => {
    const length = indices.length;
    if (threshold >= length || threshold < 3) return indices;
    const sampled: number[] = [indices[0]];
    const bucketSize = (length - 2) / (threshold - 2);
    let a = 0;
    for (let bucket = 0; bucket < threshold - 2; bucket++) {
        const nextStart = Math.floor((bucket + 1) * bucketSize) + 1;
        const nextEnd = Math.min(length, Math.floor((bucket + 2) * bucketSize) + 1);
        let avgX = 0;
        let avgY = 0;
        const nextCount = Math.max(1, nextEnd - nextStart);
        for (let i = nextStart; i < nextEnd; i++) {
            avgX += xs[indices[i]];
            avgY += ys[indices[i]];
        }
        if (nextEnd > nextStart) {
            avgX /= nextCount;
            avgY /= nextCount;
        } else {
            avgX = xs[indices[length - 1]];
            avgY = ys[indices[length - 1]];
        }
        const start = Math.floor(bucket * bucketSize) + 1;
        const end = Math.min(length - 1, Math.floor((bucket + 1) * bucketSize) + 1);
        const ax = xs[indices[a]];
        const ay = ys[indices[a]];
        let maxArea = -1;
        let chosen = start;
        for (let i = start; i < end; i++) {
            const area = Math.abs((ax - avgX) * (ys[indices[i]] - ay) - (ax - xs[indices[i]]) * (avgY - ay));
            if (area > maxArea) {
                maxArea = area;
                chosen = i;
            }
        }
        sampled.push(indices[chosen]);
        a = chosen;
    }
    sampled.push(indices[length - 1]);
    return sampled;
};
