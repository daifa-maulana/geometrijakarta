import React, { useState } from 'react';
import { uploadImageToStorage } from '../../lib/imageUpload';
import { Loader2 } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onUploadSuccess?: () => void;
  onUploadError?: (message: string) => void;
  maxWidth?: number;
  folder?: string;
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  onUploadSuccess,
  onUploadError,
  maxWidth = 1200,
  folder = 'uploads',
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (isUploading) return;
    setIsUploading(true);
    try {
      const url = await uploadImageToStorage(file, folder, maxWidth);
      onChange(url);
      onUploadSuccess?.();
    } catch (err) {
      onUploadError?.(err instanceof Error ? err.message : 'Gagal mengunggah gambar');
    } finally {
      setIsUploading(false);
    }
  };

  const isBase64 = value?.startsWith('data:');

  return (
    <div className="space-y-2">
      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider">
        {label}
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">
            Opsi A: Tulis Link / URL Gambar
          </span>
          <input
            type="text"
            placeholder="https://... atau kosongkan"
            value={isBase64 ? '' : (value || '')}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
          />
        </div>
        <div>
          <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">
            Opsi B: Unggah dari Perangkat (→ Tersimpan di CDN)
          </span>
          <div className={`relative flex items-center justify-center border border-dashed rounded-lg p-2 h-[46px] transition-colors overflow-hidden ${isUploading ? 'border-brand-red bg-brand-red/5' : 'border-brand-gray-3 hover:border-brand-red bg-brand-gray-5'}`}>
            {!isUploading && (
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFile(e.target.files[0]);
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
            )}
            {isUploading ? (
              <div className="flex items-center gap-2 text-brand-red">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-[11px] font-bold">Mengompresi & Mengunggah...</span>
              </div>
            ) : (
              <div className="text-[11px] font-bold text-brand-gray-1">
                Pilih / Tarik Gambar Ke Sini
              </div>
            )}
          </div>
        </div>
      </div>
      {value && (
        <div className="mt-2 text-left flex items-center gap-3 bg-brand-gray-5/50 border border-brand-gray-4 p-2.5 rounded-xl">
          <div className="w-14 h-14 rounded-lg overflow-hidden border border-brand-gray-4 bg-white shrink-0 shadow-xs flex items-center justify-center">
            <img src={value} alt="Preview" className="max-w-full max-h-full object-contain" />
          </div>
          <div className="text-xs flex-1 min-w-0">
            <span className="text-[10px] font-black text-brand-gray-2 uppercase block">Preview Aktif</span>
            {isBase64 ? (
              <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">
                ⚠ Tersimpan sebagai base64 (besar) — unggah ulang untuk mengecilkan
              </span>
            ) : (
              <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5 truncate">
                ✓ CDN URL
              </span>
            )}
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-brand-red hover:underline font-extrabold text-[10px] uppercase cursor-pointer mt-1"
            >
              Hapus Foto
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
