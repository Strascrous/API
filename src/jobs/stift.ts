import { addDays, isoWeek, mondayOfTheWeek } from "../helpers/date.js";
import { fetchStiftImage, fetchStiftMenus } from "../providers/stift/index.js";
import { getStiftMenusInCache, saveStiftMenusInCache } from "../repositories/stift.js";

const INTERVAL_MS = 6 * 60 * 60 * 1000;

function todayInParis(now = new Date()): Date {
    let ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
    return new Date(`${ymd}T00:00:00Z`);
}

// Lundi -> vendredi : semaine courante.
// Samedi / dimanche : semaine suivante.
export function targetWeek(now = new Date()): { week: number; year: number } {
    let today = todayInParis(now);
    let day = today.getUTCDay(); // 0 = dimanche, 6 = samedi

    if (day === 6) return isoWeek(addDays(today, 2));
    if (day === 0) return isoWeek(addDays(today, 1));
    return isoWeek(today);
}

let running = false;

export async function runStiftJob(now = new Date()) {
    if (running) return;
    running = true;

    try {
        let { week, year } = targetWeek(now);

        let cached = await getStiftMenusInCache();
        if (cached?.week === week && cached.year === year) return;

        let image = await fetchStiftImage(week);
        if (!image) {
            console.log(`[stift] Menu de la semaine ${week} pas encore publié`);
            return;
        }

        let menus = await fetchStiftMenus(image, week, year);
        if (menus.length === 0) {
            console.error(`[stift] OCR vide pour la semaine ${week}`);
            return;
        }

        // Expire à la fin du vendredi de la semaine (samedi 00:00 UTC)
        let expiresAt = addDays(mondayOfTheWeek(week, year), 5);
        await saveStiftMenusInCache({ week, year, menus }, expiresAt);

        console.log(`[stift] Semaine ${week} enregistrée`);
    } catch (e) {
        console.error(`[stift] Erreur pendant le job : `, e);
    } finally {
        running = false;
    }
}

export function startStiftJob() {
    void runStiftJob();
    setInterval(() => void runStiftJob(), INTERVAL_MS);
}
