import type { Menu, RestaurantAPI } from "../providers/models.js";
import { findCityById, validAcademies, type CityId } from "@strascrous/data";
import { decodeRestaurantId, encodeRestaurantId } from "../helpers/ids.js";
import CROUS from "../providers/crous/index.js";
import STIFT from "../providers/stift/index.js";

export async function fetchRestaurantsList(city: CityId): Promise<Array<RestaurantAPI>> {
    let cityInfo = findCityById(city);
    if (!cityInfo) return [];

    let list = await CROUS.fetchRestaurants(cityInfo);

    return list.map((r): RestaurantAPI => ({
        ...r,
        id: encodeRestaurantId(r.id, cityInfo.academy)
    }));
}

export async function fetchMenuList(id: string): Promise<Array<Menu>> {
    let data = decodeRestaurantId(id);
    if (data === null || !validAcademies.has(data.academy)) return [];

    if (data.academy === "strasbourg" && data.restaurantId === 1330) {
        return STIFT.fetchMenus(id);
    }

    return CROUS.fetchMenus(`${data.restaurantId}:${data.academy}`);
}

// TODO: statistiques (on sait même pas si ça va revenir)
