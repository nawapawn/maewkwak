import type { Worker } from 'tesseract.js';
import { DETAIL_PREP_OPTIONS, FAST_PREP_OPTIONS, prepareSlipCanvas } from './slipImage';
import { parseSlipText, type ParsedAutoTx } from './slipParser';
import type { CategoryId } from './types';

let workerPromise: Promise<Worker> | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleIdleCleanup() {
  if (idleTimer) clearTimeout(idleTimer);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  idleTimer = setTimeout(async () => {
    if (workerPromise) {
      try {
        const w = await workerPromise;
        await w.terminate();
      } catch {
        // ignore
      }
      workerPromise = null;
    }
  }, isMobile ? 45_000 : 180_000);
}

async function getOcrWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker(['tha', 'eng']);
      return worker;
    })();
  }
  scheduleIdleCleanup();
  return workerPromise;
}

export async function recognizeSlipImage(
  file: File | Blob,
  merchantMemory?: Record<string, CategoryId>,
  onProgress?: (stage: 'prep' | 'fast' | 'detail', pct: number) => void
): Promise<ParsedAutoTx> {
  const fallbackMs = file instanceof File && file.lastModified ? file.lastModified : Date.now();
  onProgress?.('prep', 15);
  const fastCanvas = await prepareSlipCanvas(file, FAST_PREP_OPTIONS);

  onProgress?.('fast', 40);
  const worker = await getOcrWorker();
  const fastRes = await worker.recognize(fastCanvas);
  const parsedFast = parseSlipText(fastRes.data.text || '', fallbackMs, merchantMemory);

  if (parsedFast.amount !== null) {
    onProgress?.('fast', 100);
    scheduleIdleCleanup();
    return parsedFast;
  }

  // Pass 2: Detailed pass (higher resolution, no QR/logo removal) if amount wasn't found
  onProgress?.('detail', 68);
  const detailCanvas = await prepareSlipCanvas(file, DETAIL_PREP_OPTIONS);
  const detailRes = await worker.recognize(detailCanvas);
  const parsedDetail = parseSlipText(detailRes.data.text || '', fallbackMs, merchantMemory);
  onProgress?.('detail', 100);
  scheduleIdleCleanup();
  return parsedDetail;
}
