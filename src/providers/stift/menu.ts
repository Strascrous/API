import type { Menu, MenuItem } from "../models.js";
import { addDays, mondayOfTheWeek } from "../../helpers/date.js";

const TITLES = ["Entrée", "Plat", "Dessert"] as const;
// 5 boxes pour midi, 4 boxes pour le soir
const NOON_DAYS = 5;

function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function normalize(str: string): string {
    return str.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function closedLabel(lines: string[]): "Férié" | "Fermé" | null {
    let normalized = lines.map(normalize);
    if (normalized.some(line => /\bferie\b/.test(line))) return "Férié";
    if (normalized.some(line => /^ferm(e|eture)\b/.test(line))) return "Fermé";

    return null;
}

function toItems(lines: string[] = []): MenuItem[] {
    let label = closedLabel(lines);
    if (label) return [{ title: label, elements: [] }];

    let items: MenuItem[] = [];

    for (const [i, title] of TITLES.entries()) {
        let line = lines[i]?.trim();
        if (line) items.push({ title, elements: [line] });
    }

    return items;
}

export async function parseMenu(
    blocks: string[][],
    n: number,
    year: number = new Date().getUTCFullYear()
): Promise<Array<Menu>> {
    let monday = mondayOfTheWeek(n, year);
    let noonBlocks = blocks.slice(0, NOON_DAYS);
    let eveningBlocks = blocks.slice(NOON_DAYS);

    const menus: Array<Menu> = [];

    for (let day = 0; day < NOON_DAYS; day++) {
        const menu: Menu = {
            date: formatDate(addDays(monday, day)),
            noon: toItems(noonBlocks[day]),
            evening: toItems(eveningBlocks[day]),
        };

        if (menu.noon.length === 0 && menu.evening.length === 0) continue;
        menus.push(menu);
    }

    return menus;
}
