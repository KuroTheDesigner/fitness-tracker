// Count a muscle only once per set, even if two equipment labels map to the same group.
export function muscleCredits(primary, secondary = []) {
    const credits = new Map();
    if (primary) credits.set(primary, 1);
    for (const muscle of secondary) {
        if (muscle && muscle !== primary) credits.set(muscle, 0.5);
    }
    return credits;
}
