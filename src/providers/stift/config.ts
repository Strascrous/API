import type { RGB } from "./models.js";

// Cases du menu (image 1200x675)
export const BOXES = [
    // Midi
    { left: 180, top: 230, width: 183, height: 225 },
    { left: 362, top: 230, width: 183, height: 225 },
    { left: 544, top: 230, width: 182, height: 225 },
    { left: 725, top: 230, width: 184, height: 225 },
    { left: 907, top: 230, width: 184, height: 225 },

    // Soir
    { left: 180, top: 454, width: 183, height: 215 },
    { left: 362, top: 454, width: 183, height: 215 },
    { left: 544, top: 454, width: 182, height: 215 },
    { left: 725, top: 454, width: 184, height: 215 },
];

export const TEXT_COLORS: { rgb: RGB; tolerance: number }[] = [
    { rgb: [255, 255, 255], tolerance: 170 }, // texte blanc sur fond bleu
    { rgb: [25, 40, 40], tolerance: 80 },     // texte foncé sur fond vert
];

// French characters whitelist
export const OCR_WHITELIST =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
    "abcdefghijklmnopqrstuvwxyz" +
    "ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ" +
    "àâäçéèêëîïôöùûüÿœæ" +
    "0123456789" +
    "'’,.;:!?()-/& ";
