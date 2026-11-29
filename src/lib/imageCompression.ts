const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AllowedImageMime = (typeof ALLOWED_MIME_TYPES)[number];

const MAX_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB

export interface CompressedImageResult {
  base64Data: string;
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/webp';
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  exifStripped: true;
}

export function validateImageFile(file: File): { valid: true } | { valid: false; reason: 'type' | 'size' } {
  if (!ALLOWED_MIME_TYPES.includes(file.type as AllowedImageMime)) {
    return { valid: false, reason: 'type' };
  }
  if (file.size > MAX_INPUT_BYTES) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

/**
 * Re-renders the image onto an offscreen HTML5 Canvas, which strips all EXIF
 * metadata (including GPS coordinates and device tags) and compresses it to <= 1280px.
 */
export async function compressAndStripExif(
  fileOrBlob: Blob,
  maxDimension = 1280,
  quality = 0.84,
): Promise<CompressedImageResult> {
  const originalBytes = fileOrBlob.size;

  const bitmapUrl = URL.createObjectURL(fileOrBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = bitmapUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const targetMime: 'image/jpeg' = 'image/jpeg';
    const dataUrl = canvas.toDataURL(targetMime, quality);
    const base64Data = dataUrl.split(',')[1] ?? '';
    const compressedBytes = Math.round((base64Data.length * 3) / 4);

    return {
      base64Data,
      dataUrl,
      mimeType: targetMime,
      originalBytes,
      compressedBytes,
      width,
      height,
      exifStripped: true,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
