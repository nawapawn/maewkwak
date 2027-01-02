/**
 * Slip image preprocessor inspired by DogSearch's local OCR pipeline:
 * 1. Scale down to target bounds (fast pass 720x1700, detailed pass 960x2200)
 * 2. Tile-based background normalization (40px tiles) -> dark/colored slips become black text on white
 * 3. Soft-edge contrast stretch (preserves Thai vowels & tone marks)
 * 4. Optional square dense-ink block removal (QR codes & logos) on fast pass
 */

export interface SlipPrepOptions {
  maxWidth: number;
  maxHeight: number;
  removeQrAndLogos: boolean;
}

export const FAST_PREP_OPTIONS: SlipPrepOptions = {
  maxWidth: 720,
  maxHeight: 1700,
  removeQrAndLogos: true,
};

export const DETAIL_PREP_OPTIONS: SlipPrepOptions = {
  maxWidth: 960,
  maxHeight: 2200,
  removeQrAndLogos: false,
};

export async function prepareSlipCanvas(file: Blob, opts: SlipPrepOptions): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, opts.maxWidth / bitmap.width, opts.maxHeight / bitmap.height);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    bitmap.close();
    return canvas;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const gray = new Uint8Array(w * h);

  // Convert to luminance
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }

  // Tile-based background estimation (40px tiles) to handle colored/gradient/dark slips
  const tileSize = 40;
  const tilesX = Math.ceil(w / tileSize);
  const tilesY = Math.ceil(h / tileSize);
  const tileBg = new Uint8Array(tilesX * tilesY);

  for (let ty = 0; ty < tilesY; ty++) {
    const y0 = ty * tileSize;
    const y1 = Math.min(h, y0 + tileSize);
    for (let tx = 0; tx < tilesX; tx++) {
      const x0 = tx * tileSize;
      const x1 = Math.min(w, x0 + tileSize);
      const hist = new Uint16Array(32);
      for (let y = y0; y < y1; y += 2) {
        const row = y * w;
        for (let x = x0; x < x1; x += 2) {
          hist[gray[row + x] >> 3]++;
        }
      }
      let bestBin = 31;
      let bestCount = -1;
      for (let b = 0; b < 32; b++) {
        if (hist[b] > bestCount) {
          bestCount = hist[b];
          bestBin = b;
        }
      }
      tileBg[ty * tilesX + tx] = Math.min(255, bestBin * 8 + 4);
    }
  }

  // Normalize each pixel relative to its tile background (preserve soft anti-aliased Thai diacritics)
  const outGray = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const ty = Math.floor(y / tileSize);
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const tx = Math.floor(x / tileSize);
      const bg = tileBg[ty * tilesX + tx];
      const v = gray[row + x];
      const isDarkBg = bg < 128;
      const diff = isDarkBg ? v - bg : bg - v;
      // Soft ramp: diff <= 14 -> white (255), diff >= 75 -> black (0)
      let norm = 255;
      if (diff > 14) {
        const t = Math.min(1, (diff - 14) / 62);
        norm = Math.round(255 * (1 - t));
      }
      outGray[row + x] = norm;
    }
  }

  // Optional fast-pass QR / large square logo whiting-out
  if (opts.removeQrAndLogos) {
    const block = 24;
    const bxCount = Math.floor(w / block);
    const byCount = Math.floor(h / block);
    const dense = new Uint8Array(bxCount * byCount);
    for (let by = 0; by < byCount; by++) {
      for (let bx = 0; bx < bxCount; bx++) {
        let dark = 0;
        const total = block * block;
        for (let y = by * block; y < (by + 1) * block; y++) {
          const row = y * w;
          for (let x = bx * block; x < (bx + 1) * block; x++) {
            if (outGray[row + x] < 150) dark++;
          }
        }
        if (dark / total > 0.32) dense[by * bxCount + bx] = 1;
      }
    }
    // Find >= 3x3 dense square clusters (typical QR code size) and paint white
    for (let by = 0; by <= byCount - 3; by++) {
      for (let bx = 0; bx <= bxCount - 3; bx++) {
        let allDense = true;
        for (let dy = 0; dy < 3 && allDense; dy++) {
          for (let dx = 0; dx < 3; dx++) {
            if (!dense[(by + dy) * bxCount + (bx + dx)]) {
              allDense = false;
              break;
            }
          }
        }
        if (allDense) {
          for (let y = by * block; y < Math.min(h, (by + 3) * block); y++) {
            const row = y * w;
            for (let x = bx * block; x < Math.min(w, (bx + 3) * block); x++) {
              outGray[row + x] = 255;
            }
          }
        }
      }
    }
  }

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const v = outGray[p];
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}
