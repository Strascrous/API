import type { Provider } from "../types.js";
import { fetchMenu, fetchRestaurants } from "./parser.js";

const CROUS = {
    fetchRestaurants: (city) => fetchRestaurants({
        academy: city.academy,
        areas: city.areas,
        exactCities: city.exactCities,
        exactCity: city.exactCity,
    }),

    // localId = "123:strasbourg" (format actuel de l'ID décodé)
    fetchMenus: async (localId) => {
        const [rawId, academy] = localId.split(":");
        const restaurant = Number(rawId);
        if (!academy || !Number.isSafeInteger(restaurant)) return [];
        return fetchMenu({ academy, restaurant });
    },
} satisfies Provider;

export default CROUS;
