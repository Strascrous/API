export function startsWithUpperCase(str: string) {
    if (!str) return false;
    const first = [...str][0];
    return first && first !== first.toLowerCase() && first === first.toUpperCase();
}
