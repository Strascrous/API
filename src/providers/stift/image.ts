import type { Sharp } from "sharp";
import type { RGB } from "./models.js";
import { BOXES, TEXT_COLORS } from "./config.js";
import sharp from "sharp";

const BLACK = 0;
const WHITE = 255;

function colorDistance([r1, g1, b1]: RGB, [r2, g2, b2]: RGB): number {
    return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
}

function isTextColor(color: RGB): boolean {
    return TEXT_COLORS
        .some(({ rgb, tolerance }) =>
            colorDistance(color, rgb) <= tolerance
        );
}

async function keepTextColors(image: Sharp): Promise<Sharp> {
    const { data: pixels, info } = await image
        .removeAlpha()
        .toColourspace("srgb")
        .raw()
        .toBuffer({ resolveWithObject: true });

    const { width, height } = info;

    const result = Buffer.alloc(width * height);

    let pixel = 0;
    for (let offset = 0; offset < pixels.length; offset += 3) {
        const color: RGB = [pixels[offset]!, pixels[offset + 1]!, pixels[offset + 2]!];
        result[pixel++] = isTextColor(color) ? BLACK : WHITE;
    }

    // Image only 1 channel
    return sharp(result, { raw: { width, height, channels: 1 } });
}

export async function cropImage(buf: Buffer): Promise<Buffer[]> {
    const bufs: Buffer[] = [];

    for (const box of BOXES) {
        const cell = sharp(buf)
            .extract(box)
            .resize({ width: box.width * 3 });

        let b = await (await keepTextColors(cell)).png().toBuffer();
        bufs.push(b);
    }

    return bufs;
}
