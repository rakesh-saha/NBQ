const MAX_DIMENSION = 1600;
const MIN_DIMENSION = 640;
const TARGET_MAX_BYTES = 500 * 1024;
const WEBP_QUALITIES = [0.75, 0.62, 0.5];
const SUPPORTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function encodeWebp(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob?.type === 'image/webp') resolve(blob);
        else if (blob) reject(new Error('Your browser does not support WebP compression.'));
        else reject(new Error('Your browser could not compress this image.'));
      },
      'image/webp',
      quality
    );
  });
}

export async function compressImage(file: File): Promise<File> {
  if (!SUPPORTED_TYPES.has(file.type)) {
    throw new Error(`${file.name}: Choose a JPEG, PNG, or WebP image.`);
  }

  const bitmap = await createImageBitmap(file);
  try {
    const originalLongestEdge = Math.max(bitmap.width, bitmap.height);
    if (file.size <= TARGET_MAX_BYTES && originalLongestEdge <= MAX_DIMENSION) {
      return file;
    }

    let longestEdge = Math.min(MAX_DIMENSION, originalLongestEdge);
    while (true) {
      const scale = longestEdge / originalLongestEdge;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not prepare this image for compression.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of WEBP_QUALITIES) {
        const blob = await encodeWebp(canvas, quality);
        if (blob.size <= TARGET_MAX_BYTES) {
          const name = file.name.replace(/\.[^.]+$/, '') || 'image';
          return new File([blob], `${name}.webp`, {
            type: 'image/webp',
            lastModified: file.lastModified,
          });
        }
      }

      if (longestEdge <= MIN_DIMENSION) break;
      longestEdge = Math.max(MIN_DIMENSION, Math.round(longestEdge * 0.8));
    }

    throw new Error(`${file.name}: Could not compress this image below 500 KB.`);
  } finally {
    bitmap.close();
  }
}
