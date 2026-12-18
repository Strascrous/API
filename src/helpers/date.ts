export function mondayOfTheWeek(n: number, year: number): Date {
    let jan4 = new Date(Date.UTC(year, 0, 4));
    let day = jan4.getUTCDay() || 7; // dimanche (0) devient 7, lundi = 1
    let monday = new Date(jan4);

    monday.setUTCDate(jan4.getUTCDate() - (day - 1) + (n - 1) * 7);
    return monday;
}

/** Semaine ISO (et son année ISO, qui peut différer de l'année civile fin décembre / début janvier). */
export function isoWeek(date: Date): { week: number; year: number } {
    let d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    let day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);

    let year = d.getUTCFullYear();
    let jan1 = Date.UTC(year, 0, 1);
    let week = Math.ceil(((d.getTime() - jan1) / 86_400_000 + 1) / 7);

    return { week, year };
}

export function addDays(date: Date, n: number): Date {
    let result = new Date(date);
    result.setUTCDate(result.getUTCDate() + n);

    return result;
}
