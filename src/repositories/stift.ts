import type { Menu } from "../providers/models.js";
import { valkey, VALKEY_APP_ID } from "../infrastructure/redis.js";

const KEY = `${VALKEY_APP_ID}:stift:menus`;

export interface StiftMenus {
    week: number;
    year: number;
    menus: Array<Menu>;
}

export async function getStiftMenusInCache(): Promise<StiftMenus | null> {
    try {
        let raw = await valkey.get(KEY);
        if (raw === null) return null;

        return JSON.parse(raw) as StiftMenus;
    } catch (e) {
        console.error(`Erreur lors de la connexion à Valkey: `, e);
        return null;
    }
}

export async function saveStiftMenusInCache(data: StiftMenus, expiresAt: Date) {
    try {
        let exat = Math.floor(expiresAt.getTime() / 1000);
        await valkey.set(KEY, JSON.stringify(data), "EXAT", exat);
    } catch (e) {
        console.error(`Erreur lors de la connexion à Valkey: `, e);
    }
}
