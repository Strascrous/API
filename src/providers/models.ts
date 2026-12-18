export type RestaurantType = "restaurant" | "cafeteria" | "unknown";

/**********************
 * Données traitées
 **********************/

export interface Restaurant {
    id: number;
    title: string;
    description: string;
    details: RestaurantDetails;
    type: RestaurantType;
}

export type RestaurantAPI = Omit<Restaurant, "id"> & { id: string };

export interface RestaurantDetails {
    address: string;
    lon: number;
    lat: number;

    hours: string;
    access: string;
    payments: Array<Payment>;
    additional_payments: Array<string>;

    wifi: boolean;
    pmr: boolean;
}

export type Payment = "izly" | "cb" | "espece" | "moneo";

export interface Menu {
    date: string;
    noon: Array<MenuItem>;
    evening: Array<MenuItem>;
}

export interface MenuItem {
    title: string;
    elements: Array<string>;
}

export interface Stats {
    updatedAt: string;
    meals: number;
    max: number;
    percent: number;
}
