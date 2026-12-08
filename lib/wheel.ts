/** Degrees clockwise from the top. The pointer sits on the right edge of the wheel. */
export const POINTER_DEGREES = 90;

export const segmentIndexAtPointer = (rotationDeg: number, count: number): number => {
    if (count <= 0) {
        return -1;
    }

    const segment = 360 / count;
    const normalizedRotation = ((rotationDeg % 360) + 360) % 360;
    const local = (POINTER_DEGREES - normalizedRotation + 360) % 360;

    return Math.floor(local / segment) % count;
};

/** Extra clockwise degrees so the wheel lands inside a random segment, clear of the borders. */
export const spinDelta = (currentDeg: number, count: number): number => {
    const segment = 360 / count;
    const margin = Math.min(8, segment * 0.15);
    const span = Math.max(segment - margin * 2, 1);
    const index = Math.floor(Math.random() * count);
    const local = index * segment + margin + Math.random() * span;
    const target = (POINTER_DEGREES - local + 360) % 360;
    const current = ((currentDeg % 360) + 360) % 360;
    let delta = target - current;

    if (delta < 360 * 0.05) {
        delta += 360;
    }

    const turns = 5 + Math.floor(Math.random() * 3);

    return turns * 360 + delta;
};
