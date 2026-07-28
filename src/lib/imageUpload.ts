import { supabase } from './supabase';

/**
 * Resizes an image file and converts it to a WebP base64 string.
 * Used as a fallback when Supabase Storage is not available.
 */
export function resizeImageToBase64(
  file: File,
  maxWidth = 800,
  quality = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mimeType = 'image/webp';
        resolve(canvas.toDataURL(mimeType, quality));
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas'));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an image to WebP using canvas, then returns a Blob.
 */
function compressToWebP(file: File, maxWidth = 1200, quality = 0.80): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxWidth / img.width, 1);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Gagal mengkonversi ke WebP'));
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas'));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image to Supabase Storage (bucket: "site-images") after compressing
 * it to WebP. Returns the public URL of the uploaded image.
 *
 * Falls back to base64 if Supabase Storage is unavailable.
 */
export async function uploadImageToStorage(
  file: File,
  folder = 'uploads',
  maxWidth = 1200,
  quality = 0.80
): Promise<string> {
  if (!supabase) {
    // Fallback: convert to base64 WebP
    return resizeImageToBase64(file, maxWidth, quality);
  }

  // Compress to WebP blob
  const webpBlob = await compressToWebP(file, maxWidth, quality);

  // Generate a unique filename
  const ext = 'webp';
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 8);
  const filename = `${folder}/${timestamp}-${random}.${ext}`;

  // Upload to Supabase Storage
  const { error } = await supabase.storage
    .from('site-images')
    .upload(filename, webpBlob, {
      contentType: 'image/webp',
      upsert: false,
    });

  if (error) {
    console.warn('Supabase Storage upload failed, falling back to base64:', error.message);
    // Fallback to base64 if upload fails (e.g., bucket not created yet)
    return resizeImageToBase64(file, maxWidth, quality);
  }

  // Get the public URL
  const { data } = supabase.storage.from('site-images').getPublicUrl(filename);
  return data.publicUrl;
}
