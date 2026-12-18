import type { City } from "@strascrous/data";
import type { Menu, Restaurant } from "./models.js";

export interface Provider {
    /** Optionnel : seuls certains providers (ex. CROUS) savent lister leurs restaurants. */
    fetchRestaurants?(city: City): Promise<Array<Restaurant>>;
    fetchMenus(localId: string): Promise<Array<Menu>>;
}
