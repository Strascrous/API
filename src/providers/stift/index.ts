import type { Menu } from "../models.js";
import type { Provider } from "../types.js";
import { getStiftMenusInCache } from "../../repositories/stift.js";
import { cropImage } from "./image.js";
import { processOCR } from "./ocr.js";
import { parseMenu } from "./menu.js";

const IMAGE_URL = (week: string) =>
    `https://www.foyers-etudiants-strasbourg.org/wp-content/uploads/Stift_Menu_Crous_${week}.jpg`;

export async function fetchStiftImage(week: number): Promise<Buffer | null> {
    let candidates = [String(week)];

    // Format du numéro inconnu pour les semaines < 10 : on essaie « 5 » puis « 05 ».
    if (week < 10) candidates.push(String(week).padStart(2, "0"));

    for (const w of candidates) {
        let res = await fetch(IMAGE_URL(w), { signal: AbortSignal.timeout(30_000) });
        if (res.status === 404) continue;
        if (!res.ok) throw new Error(`Stift : HTTP ${res.status} pour la semaine ${w}`);
        if (!res.headers.get("content-type")?.startsWith("image/")) continue;

        return Buffer.from(await res.arrayBuffer());
    }

    return null;
}

export async function fetchStiftMenus(image: Buffer, week: number, year?: number): Promise<Array<Menu>> {
    const cells = await cropImage(image);
    const blocks = await processOCR(cells);
    return parseMenu(blocks, week, year);
}

const STIFT = {
    fetchMenus: async (_localId) => {
        let cached = await getStiftMenusInCache();
        return cached?.menus ?? [];
    },
} satisfies Provider;

export default STIFT;
