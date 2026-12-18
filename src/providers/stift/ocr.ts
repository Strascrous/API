import { createWorker, OEM, PSM } from "tesseract.js";
import { OCR_WHITELIST } from "./config.js";
import { startsWithUpperCase } from "../../helpers/text.js";

// Filtre les bruits
const MIN_CONFIDENCE = 70;
const MIN_LETTERS = 3;

function isNoise(text: string, confidence: number): boolean {
    const letters = text.match(/\p{L}/gu)?.length ?? 0;
    return confidence < MIN_CONFIDENCE && letters < MIN_LETTERS;
}

// Reconstruire les lignes en partant du principe qu'un nouvel élément du menu commence par une majuscule
function reconstructLines(strs: string[][]): string[][] {
    const blocks = [];

    for (const str of strs) {
        let lines = [];
        let currentText = "";
        for (const token of str) {
            let line = token.trim();
            if (!line) continue;

            if (startsWithUpperCase(line) && currentText) {
                lines.push(currentText.trim());
                currentText = "";
            }
            currentText += ` ${line}`;
        }

        if (currentText) lines.push(currentText.trim());
        blocks.push(lines);
    }

    return blocks;
}

export async function processOCR(bufs: Buffer[]) {
    const tessdata = process.env.TESSDATA_PATH;
    const worker = await createWorker("fra", OEM.LSTM_ONLY,
        tessdata ? { cachePath: tessdata, cacheMethod: "readOnly" } : {}
    );
    await worker.setParameters({
        tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
        tessedit_char_whitelist: OCR_WHITELIST,
        user_defined_dpi: "300",
    });

    let texts: string[][] = [];
    for (const buf of bufs) {
        let { data } = await worker.recognize(buf, {}, { blocks: true });

        let text: string[] = [];
        if (data.blocks) for (const block of data.blocks) {
            for (const paragraph of block.paragraphs) {
                for (const line of paragraph.lines) {
                    if (!isNoise(line.text, line.confidence)) text.push(line.text.trim());
                }
            }
        }

        texts.push(text)
    }

    await worker.terminate();
    return reconstructLines(texts);
}
