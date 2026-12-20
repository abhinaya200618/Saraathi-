import { createWorker } from 'tesseract.js';
import { getLanguageMeta, LanguageCode } from '../types/saarthi';

export interface ExtractedDocumentResult {
  text: string;
  method: 'text-file' | 'tesseract-ocr';
  languageUsed: string;
}

/**
 * Extracts text locally inside the browser from plain-text files or images (via Tesseract.js OCR).
 * Zero files or images are ever uploaded to external servers.
 */
export async function extractLocalDocumentText(
  file: File,
  language: LanguageCode,
  onProgress?: (message: string, progress: number) => void
): Promise<ExtractedDocumentResult> {
  const name = file.name.toLowerCase();
  const isTextFile =
    file.type.startsWith('text/') ||
    name.endsWith('.txt') ||
    name.endsWith('.md') ||
    name.endsWith('.csv') ||
    name.endsWith('.json');

  if (isTextFile) {
    onProgress?.('Reading document locally…', 50);
    const raw = await file.text();
    const trimmed = raw.trim().slice(0, 6000);
    onProgress?.('Document ready', 100);
    return {
      text: trimmed,
      method: 'text-file',
      languageUsed: 'auto',
    };
  }

  if (file.type.startsWith('image/')) {
    const langMeta = getLanguageMeta(language);
    const ocrLang = langMeta.tesseractCode === 'eng' ? 'eng' : `${langMeta.tesseractCode}+eng`;
    onProgress?.(`Loading local OCR engine (${ocrLang})…`, 15);

    const worker = await createWorker(ocrLang, 1, {
      logger: (m) => {
        if (typeof m.progress === 'number') {
          onProgress?.(
            m.status === 'recognizing text'
              ? 'Extracting text from image locally…'
              : `Preparing local OCR (${m.status})…`,
            Math.round(m.progress * 100)
          );
        }
      },
    });

    try {
      const result = await worker.recognize(file);
      const cleaned = (result.data?.text || '').trim().slice(0, 5000);
      return {
        text: cleaned,
        method: 'tesseract-ocr',
        languageUsed: ocrLang,
      };
    } finally {
      await worker.terminate();
    }
  }

  throw new Error(
    `Unsupported file format (${file.type || file.name}). Upload an image (JPG/PNG/WebP), take a camera photo, or upload a text document (.txt, .md, .csv, .json).`
  );
}
