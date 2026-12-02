export const GRID = 1000;                          // logikai pixelek soronként/oszloponként
export const PRICE = 40;                           // Ft / pixel

export const SIDE_UNIT = 5;                        // minimum oldalhossz, és x, y, szélesség, magasság ennek többszöröse
export const MIN_PIXELS = SIDE_UNIT * SIDE_UNIT;   // 25 pixel
export const MIN_PRICE = MIN_PIXELS * PRICE;
export const RESERVATION_TTL_MS = 10 * 60 * 1000;

export const MAX_IMAGE_MB = 2;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES: readonly string[] = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export const Z_INDEX = {
    drawer: 30,
    boardOverlay: 20,
} as const;
