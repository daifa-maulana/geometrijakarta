import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Heading1, Heading2, Heading3, List, ListOrdered, Eraser, Link, Image, Video,
  Table, Quote, Code, Minus, Indent, Outdent, Highlighter, Palette, Upload,
  X, Trash2, MoveHorizontal, MoveVertical, Scissors,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

// ── Input modal ───────────────────────────────────────────────────────────────
function InputModal({ title, placeholder, secondPlaceholder, onConfirm, onCancel }: {
  title: string;
  placeholder: string;
  secondPlaceholder?: string;
  onConfirm: (a: string, b?: string) => void;
  onCancel: () => void;
}) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4 border border-brand-gray-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-display font-black text-brand-black text-base mb-4">{title}</h3>
        <input
          autoFocus type="text" value={a} onChange={e => setA(e.target.value)}
          placeholder={placeholder}
          className="w-full border border-brand-gray-4 rounded-lg px-3 py-2 text-xs mb-2 focus:outline-none focus:border-brand-red"
          onKeyDown={e => { if (e.key === 'Enter' && !secondPlaceholder) onConfirm(a); if (e.key === 'Escape') onCancel(); }}
        />
        {secondPlaceholder && (
          <input
            type="text" value={b} onChange={e => setB(e.target.value)}
            placeholder={secondPlaceholder}
            className="w-full border border-brand-gray-4 rounded-lg px-3 py-2 text-xs mb-2 focus:outline-none focus:border-brand-red"
            onKeyDown={e => { if (e.key === 'Enter') onConfirm(a, b); if (e.key === 'Escape') onCancel(); }}
          />
        )}
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={() => onConfirm(a, b)} className="flex-1 bg-brand-red text-white text-xs font-black rounded-lg py-2 hover:bg-brand-red/90 transition-colors cursor-pointer">Tambahkan</button>
          <button type="button" onClick={onCancel} className="flex-1 bg-brand-gray-5 text-brand-gray-1 text-xs font-bold rounded-lg py-2 hover:bg-brand-gray-4 transition-colors cursor-pointer">Batal</button>
        </div>
      </div>
    </div>
  );
}

// ── Crop/Potong Gambar Modal ──────────────────────────────────────────────────
function CropModal({ src, onConfirm, onCancel }: {
  src: string;
  onConfirm: (dataUrl: string) => void;
  onCancel: () => void;
}) {
  const [cropLeft, setCropLeft] = useState(0);
  const [cropRight, setCropRight] = useState(0);
  const [cropTop, setCropTop] = useState(0);
  const [cropBottom, setCropBottom] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Load image
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      imgRef.current = img;
      draw();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Redraw when sliders change
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = img.naturalWidth;
    const h = img.naturalHeight;

    const x = (cropLeft / 100) * w;
    const y = (cropTop / 100) * h;
    const cropW = w - x - ((cropRight / 100) * w);
    const cropH = h - y - ((cropBottom / 100) * h);

    canvas.width = Math.max(1, cropW);
    canvas.height = Math.max(1, cropH);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, x, y, cropW, cropH, 0, 0, canvas.width, canvas.height);
  }, [cropLeft, cropRight, cropTop, cropBottom]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onConfirm(croppedDataUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl border border-brand-gray-4 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        
        {/* Preview Canvas */}
        <div className="flex-1 flex flex-col items-center justify-center bg-brand-gray-5 rounded-xl p-4 border border-brand-gray-4 min-h-[250px]">
          <span className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-2">Pratinjau Hasil Potong</span>
          <canvas ref={canvasRef} className="max-w-full max-h-[40vh] object-contain rounded-lg shadow-md border border-brand-gray-4 bg-white" />
        </div>

        {/* Sliders Control */}
        <div className="w-full md:w-64 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-display font-black text-brand-black text-base uppercase tracking-tight">Potong Gambar</h3>
            <p className="text-[11px] text-brand-gray-2">Geser slider untuk memotong tepi gambar secara fleksibel.</p>
            
            {/* Top */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-1">
                <span>Atas</span>
                <span>{cropTop}%</span>
              </div>
              <input type="range" min={0} max={80} value={cropTop} onChange={e => setCropTop(Number(e.target.value))} className="w-full accent-brand-red cursor-pointer" />
            </div>

            {/* Bottom */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-1">
                <span>Bawah</span>
                <span>{cropBottom}%</span>
              </div>
              <input type="range" min={0} max={80} value={cropBottom} onChange={e => setCropBottom(Number(e.target.value))} className="w-full accent-brand-red cursor-pointer" />
            </div>

            {/* Left */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-1">
                <span>Kiri</span>
                <span>{cropLeft}%</span>
              </div>
              <input type="range" min={0} max={80} value={cropLeft} onChange={e => setCropLeft(Number(e.target.value))} className="w-full accent-brand-red cursor-pointer" />
            </div>

            {/* Right */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-1">
                <span>Kanan</span>
                <span>{cropRight}%</span>
              </div>
              <input type="range" min={0} max={80} value={cropRight} onChange={e => setCropRight(Number(e.target.value))} className="w-full accent-brand-red cursor-pointer" />
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button type="button" onClick={handleSave} className="flex-1 bg-brand-red text-white text-xs font-black rounded-lg py-2.5 hover:bg-brand-red/90 transition-colors cursor-pointer">Simpan Potongan</button>
            <button type="button" onClick={onCancel} className="flex-1 bg-brand-gray-5 text-brand-gray-1 text-xs font-bold rounded-lg py-2.5 hover:bg-brand-gray-4 transition-colors cursor-pointer">Batal</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Element resize / properties panel ────────────────────────────────────────
type ElType = 'img' | 'video' | 'iframe' | 'table' | 'cell';

function ElementEditor({ el, elType, onDelete, onCrop, onClose, onEmit }: {
  el: HTMLElement; elType: ElType;
  onDelete: () => void; onCrop: () => void; onClose: () => void; onEmit: () => void;
}) {
  const figure = el.closest('figure') as HTMLElement | null;
  const isCellType = elType === 'cell';

  const readUnit = (): '%' | 'px' => { const w = el.style.width || el.getAttribute('width') || ''; return w.includes('px') ? 'px' : '%'; };
  const readWidth = (): number => { const w = el.style.width || el.getAttribute('width') || ''; return parseInt(w) || (isCellType ? 0 : 100); };
  const readHeight = (): number => { const h = el.style.height || el.getAttribute('height') || ''; return parseInt(h) || (isCellType ? 0 : 315); };
  const readAlign = (): string => (figure?.style.textAlign) || 'center';

  const [unit, setUnit] = useState<'%' | 'px'>(isCellType ? 'px' : readUnit);
  const [width, setWidth] = useState<number>(readWidth);
  const [height, setHeight] = useState<number>(readHeight);
  const [align, setAlign] = useState<string>(readAlign);

  useEffect(() => {
    setUnit(isCellType ? 'px' : readUnit()); setWidth(readWidth()); setHeight(readHeight()); setAlign(readAlign());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [el]);

  const applyWidth = (w: number, u: '%' | 'px') => {
    const val = w > 0 ? `${w}${u}` : '';
    if (isCellType) { el.style.width = val; el.style.minWidth = w > 0 ? `${w}${u}` : ''; }
    else if (elType === 'img' || elType === 'video') { el.style.width = val; el.style.maxWidth = u === '%' ? val : 'none'; }
    else if (elType === 'iframe') { el.setAttribute('width', val); el.style.width = val; }
    else if (elType === 'table') { el.style.width = val; }
    onEmit();
  };
  const applyHeight = (h: number) => {
    const val = h > 0 ? `${h}px` : '';
    if (isCellType) { el.style.height = val; }
    else if (elType === 'video') { el.style.height = val; }
    else if (elType === 'iframe') { el.setAttribute('height', h > 0 ? String(h) : ''); el.style.height = val; }
    onEmit();
  };
  const applyAlign = (a: string) => {
    if (figure) { figure.style.textAlign = a; figure.style.marginLeft = a === 'right' ? 'auto' : a === 'left' ? '0' : 'auto'; figure.style.marginRight = a === 'left' ? 'auto' : a === 'right' ? '0' : 'auto'; }
    onEmit();
  };
  const handleUnitChange = (u: '%' | 'px') => { setUnit(u); const nW = u === 'px' ? Math.round(width * 8) : Math.min(100, Math.round(width / 8)); setWidth(nW); applyWidth(nW, u); };
  const handleWidthChange = (w: number) => { setWidth(w); applyWidth(w, unit); };
  const handleHeightChange = (h: number) => { setHeight(h); applyHeight(h); };
  const handleAlignChange = (a: string) => { setAlign(a); applyAlign(a); };

  const label = isCellType ? '▦ Cell Tabel' : elType === 'img' ? '🖼️ Gambar' : elType === 'video' ? '🎬 Video' : elType === 'iframe' ? '📺 Embed' : '📊 Tabel';

  return (
    <div className="fixed z-[300] bg-white border border-brand-gray-4 rounded-xl shadow-2xl p-3 w-64 text-xs" style={{ bottom: 24, right: 24 }} onMouseDown={e => e.preventDefault()}>
      <div className="flex items-center justify-between mb-3">
        <span className="font-black text-brand-black text-[10px] uppercase tracking-wider">{label}</span>
        <button type="button" onClick={onClose} className="p-0.5 hover:bg-brand-gray-4 rounded cursor-pointer text-brand-gray-3 hover:text-brand-black" onMouseDown={e => e.preventDefault()}><X className="w-3.5 h-3.5" /></button>
      </div>

      {/* Width */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider flex items-center gap-1"><MoveHorizontal className="w-3 h-3" /> {isCellType ? 'Lebar Cell' : 'Lebar'}</label>
          {!isCellType && (
            <div className="flex gap-1">
              {(['%', 'px'] as const).map(u => (
                <button key={u} type="button" onClick={() => handleUnitChange(u)} onMouseDown={e => e.preventDefault()}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black cursor-pointer transition-colors ${unit === u ? 'bg-brand-red text-white' : 'bg-brand-gray-5 text-brand-gray-2 hover:bg-brand-gray-4'}`}>{u}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input type="range" min={isCellType ? 0 : (unit === '%' ? 10 : 50)} max={isCellType ? 600 : (unit === '%' ? 100 : 1200)} step={isCellType ? 10 : (unit === '%' ? 5 : 10)} value={width}
            onChange={e => handleWidthChange(Number(e.target.value))} onMouseDown={e => e.stopPropagation()} className="flex-1 accent-brand-red cursor-pointer" />
          <input type="number" value={width} onChange={e => handleWidthChange(Number(e.target.value))} onMouseDown={e => e.stopPropagation()}
            className="w-14 border border-brand-gray-4 rounded px-1.5 py-0.5 text-center text-[11px] focus:outline-none focus:border-brand-red" />
        </div>
        {isCellType && <p className="text-[9px] text-brand-gray-3 mt-1">0 = auto (ikuti konten)</p>}
      </div>

      {/* Height */}
      {(elType === 'video' || elType === 'iframe' || isCellType) && (
        <div className="mb-3">
          <label className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider flex items-center gap-1 mb-1.5">
            <MoveVertical className="w-3 h-3" /> {isCellType ? 'Tinggi Cell (px)' : 'Tinggi (px)'}
          </label>
          <div className="flex items-center gap-2">
            <input type="range" min={0} max={isCellType ? 300 : 800} step={isCellType ? 5 : 10} value={height}
              onChange={e => handleHeightChange(Number(e.target.value))} onMouseDown={e => e.stopPropagation()} className="flex-1 accent-brand-red cursor-pointer" />
            <input type="number" value={height} onChange={e => handleHeightChange(Number(e.target.value))} onMouseDown={e => e.stopPropagation()}
              className="w-14 border border-brand-gray-4 rounded px-1.5 py-0.5 text-center text-[11px] focus:outline-none focus:border-brand-red" />
          </div>
          {isCellType && <p className="text-[9px] text-brand-gray-3 mt-1">0 = auto (tinggi default)</p>}
        </div>
      )}

      {/* Alignment for media */}
      {elType !== 'table' && elType !== 'cell' && figure && (
        <div className="mb-3">
          <label className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider mb-1.5 block">Posisi</label>
          <div className="flex gap-1">
            {[['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']].map(([val, lbl]) => (
              <button key={val} type="button" onClick={() => handleAlignChange(val)} onMouseDown={e => e.preventDefault()}
                className={`flex-1 py-1 rounded text-[10px] font-black cursor-pointer transition-colors ${align === val ? 'bg-brand-red text-white' : 'bg-brand-gray-5 text-brand-gray-2 hover:bg-brand-gray-4'}`}>{lbl}</button>
            ))}
          </div>
        </div>
      )}

      {/* Crop for image */}
      {elType === 'img' && (
        <button type="button" onClick={onCrop} onMouseDown={e => e.preventDefault()}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-brand-gray-5 text-brand-black hover:bg-brand-gray-4 font-black text-[10px] uppercase tracking-wider transition-colors cursor-pointer border border-brand-gray-4 mb-2">
          <Scissors className="w-3.5 h-3.5" /> Potong (Crop) Gambar
        </button>
      )}

      {/* Delete */}
      {!isCellType && (
        <button type="button" onClick={onDelete} onMouseDown={e => e.preventDefault()}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-red-50 text-brand-red hover:bg-brand-red hover:text-white font-black text-[10px] uppercase tracking-wider transition-colors cursor-pointer border border-brand-red/20">
          <Trash2 className="w-3 h-3" /> Hapus Elemen
        </button>
      )}
    </div>
  );
}

// ── Utilities ─────────────────────────────────────────────────────────────────
function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result as string); r.onerror = reject; r.readAsDataURL(file); });
}
function toEmbedUrl(url: string): string {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]+)/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
function sanitiseHtml(html: string): string {
  const div = document.createElement('div'); div.innerHTML = html;
  div.querySelectorAll('script,style,meta,link').forEach(el => el.remove());
  div.querySelectorAll('*').forEach(el => Array.from(el.attributes).forEach(a => { if (a.name.startsWith('on') || ['class','id'].includes(a.name)) el.removeAttribute(a.name); }));
  return div.innerHTML;
}

type ModalType = 'link' | 'image' | 'video' | 'table' | null;

// ── Main component ────────────────────────────────────────────────────────────
export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastSavedRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const filePickerRef = useRef<HTMLInputElement>(null);
  const dragCountRef = useRef(0);

  const [modal, setModal] = useState<ModalType>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedEl, setSelectedEl] = useState<HTMLElement | null>(null);
  const [elType, setElType] = useState<ElType | null>(null);
  // Overlay uses viewport-fixed coordinates
  const [overlayRect, setOverlayRect] = useState<DOMRect | null>(null);
  const [isResizingDrag, setIsResizingDrag] = useState(false);

  // Sync external value → DOM
  useEffect(() => {
    if (editorRef.current && value !== lastSavedRef.current) {
      editorRef.current.innerHTML = value || '';
      lastSavedRef.current = value || '';
    }
  }, [value]);

  const emit = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastSavedRef.current = html;
    onChange(html);
  }, [onChange]);

  const saveSelection = () => { const s = window.getSelection(); if (s && s.rangeCount > 0) savedRangeRef.current = s.getRangeAt(0).cloneRange(); };
  const restoreSelection = () => { const s = window.getSelection(); if (s && savedRangeRef.current) { s.removeAllRanges(); s.addRange(savedRangeRef.current); } };
  const execCmd = (command: string, arg = '') => { editorRef.current?.focus(); document.execCommand(command, false, arg); emit(); editorRef.current?.focus(); };
  const insertHTML = (html: string) => { editorRef.current?.focus(); document.execCommand('insertHTML', false, html); emit(); };
  const openModal = (type: ModalType) => { saveSelection(); setModal(type); };
  const closeModal = () => setModal(null);

  // Update overlay rect using getBoundingClientRect (viewport-fixed)
  const updateOverlay = useCallback(() => {
    if (!selectedEl) { setOverlayRect(null); return; }
    const rect = selectedEl.getBoundingClientRect();
    setOverlayRect(rect);
  }, [selectedEl]);

  useEffect(() => {
    updateOverlay();
    window.addEventListener('scroll', updateOverlay, true);
    window.addEventListener('resize', updateOverlay);
    return () => { window.removeEventListener('scroll', updateOverlay, true); window.removeEventListener('resize', updateOverlay); };
  }, [selectedEl, updateOverlay]);

  // Insert helpers
  const insertImgTag = (src: string, alt = '') => {
    insertHTML(`<figure style="margin:1em 0;text-align:center;"><img src="${src}" alt="${alt}" style="max-width:100%;width:100%;border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.12);" />${alt ? `<figcaption style="font-size:11px;color:#888;margin-top:4px;">${alt}</figcaption>` : ''}</figure><p><br></p>`);
  };
  const insertVideoEmbed = (src: string, isFile = false) => {
    if (isFile) { insertHTML(`<figure style="margin:1em 0;text-align:center;"><video controls style="max-width:100%;width:100%;border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.12);"><source src="${src}" /></video></figure><p><br></p>`); }
    else { insertHTML(`<figure style="margin:1em 0;text-align:center;"><iframe src="${toEmbedUrl(src)}" width="100%" height="315" frameborder="0" allowfullscreen style="border-radius:8px;max-width:640px;width:100%;"></iframe></figure><p><br></p>`); }
  };

  // Click detection
  const handleEditorClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const cell = target.closest('td, th') as HTMLElement | null;
    if (cell) { setSelectedEl(cell); setElType('cell'); return; }
    const img = target.closest('img') as HTMLElement | null;
    if (img) { setSelectedEl(img); setElType('img'); return; }
    const video = target.closest('video') as HTMLElement | null;
    if (video) { setSelectedEl(video); setElType('video'); return; }
    const iframe = target.closest('iframe') as HTMLElement | null;
    if (iframe) { setSelectedEl(iframe); setElType('iframe'); return; }
    const table = target.closest('table') as HTMLElement | null;
    if (table) { setSelectedEl(table); setElType('table'); return; }
    setSelectedEl(null); setElType(null);
  }, []);

  const deleteSelected = useCallback(() => {
    if (!selectedEl) return;
    (selectedEl.closest('figure') || selectedEl).remove();
    setSelectedEl(null); setElType(null); emit();
  }, [selectedEl, emit]);

  const handleCropped = (url: string) => {
    if (selectedEl && elType === 'img') { selectedEl.setAttribute('src', url); emit(); }
    setIsCropping(false);
  };

  // Paste
  const handlePaste = useCallback(async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData.items) as DataTransferItem[];
    const imgItem = items.find(it => it.type.startsWith('image/'));
    if (imgItem) { e.preventDefault(); const file = imgItem.getAsFile(); if (file) { const d = await readFileAsDataURL(file); insertImgTag(d); } return; }
    const htmlItem = items.find(it => it.type === 'text/html');
    if (htmlItem) { e.preventDefault(); htmlItem.getAsString(raw => insertHTML(sanitiseHtml(raw))); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drag & drop
  const handleDragEnter = (e: React.DragEvent) => { e.preventDefault(); dragCountRef.current++; setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); dragCountRef.current--; if (dragCountRef.current <= 0) { dragCountRef.current = 0; setIsDragging(false); } };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; };
  const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); dragCountRef.current = 0; setIsDragging(false);
    for (const file of Array.from(e.dataTransfer.files) as File[]) {
      if (file.type.startsWith('image/')) { const d = await readFileAsDataURL(file); insertImgTag(d, file.name.replace(/\.[^.]+$/, '')); }
      else if (file.type.startsWith('video/')) {
        if (file.size > 50 * 1024 * 1024) { alert('Video terlalu besar (maks 50 MB). Gunakan embed YouTube.'); continue; }
        const d = await readFileAsDataURL(file); insertVideoEmbed(d, true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // File picker
  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    for (const file of Array.from(e.target.files || []) as File[]) {
      if (file.type.startsWith('image/')) { const d = await readFileAsDataURL(file); insertImgTag(d, file.name.replace(/\.[^.]+$/, '')); }
      else if (file.type.startsWith('video/')) { if (file.size > 50 * 1024 * 1024) { alert('Maks 50 MB'); continue; } const d = await readFileAsDataURL(file); insertVideoEmbed(d, true); }
    }
    e.target.value = '';
  };

  // Modal handlers
  const doInsertLink = (url: string, text?: string) => {
    closeModal(); restoreSelection(); editorRef.current?.focus();
    if (!url) return;
    const href = url.startsWith('http') ? url : `https://${url}`;
    if (window.getSelection()?.toString()) { execCmd('createLink', href); }
    else { insertHTML(`<a href="${href}" target="_blank" rel="noopener noreferrer" style="color:#c8102e;text-decoration:underline;">${text || href}</a>`); }
  };
  const doInsertImage = (url: string, alt?: string) => { closeModal(); restoreSelection(); insertImgTag(url, alt || ''); };
  const doInsertVideo = (url: string) => { closeModal(); restoreSelection(); insertVideoEmbed(url, false); };
  const doInsertTable = (rows: string, cols?: string) => {
    closeModal(); restoreSelection();
    const r = Math.max(1, parseInt(rows) || 2); const c = Math.max(1, parseInt(cols || '3') || 3);
    const hCells = Array(c).fill(0).map((_,i) => `<th style="border:1px solid #d1d5db;padding:8px 10px;background:#f3f4f6;font-weight:700;text-align:left;min-width:80px;">Kolom ${i+1}</th>`).join('');
    const bRows = Array(r).fill(0).map(() => `<tr>${Array(c).fill(0).map(() => `<td style="border:1px solid #d1d5db;padding:8px 10px;min-width:80px;"> </td>`).join('')}</tr>`).join('');
    insertHTML(`<table style="border-collapse:collapse;width:100%;margin:1em 0;font-size:12px;"><thead><tr>${hCells}</tr></thead><tbody>${bRows}</tbody></table><p><br></p>`);
  };
  const insertDivider = () => insertHTML('<hr style="border:none;border-top:2px solid #e5e7eb;margin:1.5em 0;" /><p><br></p>');
  const insertCode = () => { const txt = window.getSelection()?.toString() || 'kode'; insertHTML(`<code style="background:#f3f4f6;border:1px solid #e5e7eb;border-radius:4px;padding:1px 5px;font-family:monospace;font-size:11px;">${txt}</code>`); };

  // Drag-to-resize handler
  const startDragResize = (e: React.MouseEvent) => {
    if (!selectedEl) return;
    e.preventDefault(); e.stopPropagation();
    setIsResizingDrag(true);
    const startX = e.clientX; const startY = e.clientY;
    const startW = selectedEl.getBoundingClientRect().width;
    const startH = selectedEl.getBoundingClientRect().height;
    const onMove = (mv: MouseEvent) => {
      const newW = Math.max(40, startW + mv.clientX - startX);
      const newH = Math.max(30, startH + mv.clientY - startY);
      selectedEl.style.width = `${newW}px`;
      selectedEl.style.maxWidth = 'none';
      if (elType === 'video' || elType === 'iframe') { selectedEl.style.height = `${newH}px`; selectedEl.setAttribute('height', String(newH)); }
      if (elType === 'cell') { selectedEl.style.width = `${newW}px`; selectedEl.style.minWidth = `${newW}px`; selectedEl.style.height = `${newH}px`; }
      updateOverlay();
    };
    const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); setIsResizingDrag(false); emit(); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const TB = ({ onClick, title, children, danger }: { onClick: () => void; title: string; children: React.ReactNode; danger?: boolean }) => (
    <button type="button" onClick={onClick} title={title}
      className={`p-1.5 rounded transition-colors cursor-pointer flex items-center justify-center ${danger ? 'hover:bg-red-50 text-brand-red' : 'hover:bg-brand-gray-4 text-brand-black'}`}>
      {children}
    </button>
  );
  const Sep = () => <div className="w-px h-5 bg-brand-gray-4 mx-0.5 self-center flex-shrink-0" />;

  return (
    <>
      {/* Modals */}
      {modal === 'link'  && <InputModal title="Tambah Link"     placeholder="https://..."             secondPlaceholder="Teks link (opsional)"     onConfirm={doInsertLink}  onCancel={closeModal} />}
      {modal === 'image' && <InputModal title="Sisipkan Gambar" placeholder="URL gambar https://..."   secondPlaceholder="Keterangan (opsional)"    onConfirm={doInsertImage} onCancel={closeModal} />}
      {modal === 'video' && <InputModal title="Embed Video"     placeholder="URL YouTube / link video"                                              onConfirm={doInsertVideo} onCancel={closeModal} />}
      {modal === 'table' && <InputModal title="Buat Tabel"      placeholder="Jumlah baris (misal: 3)" secondPlaceholder="Jumlah kolom (misal: 3)"  onConfirm={doInsertTable} onCancel={closeModal} />}

      {isCropping && selectedEl && <CropModal src={selectedEl.getAttribute('src') || ''} onConfirm={handleCropped} onCancel={() => setIsCropping(false)} />}
      {selectedEl && elType && (
        <ElementEditor el={selectedEl} elType={elType} onDelete={deleteSelected} onCrop={() => setIsCropping(true)}
          onClose={() => { setSelectedEl(null); setElType(null); }} onEmit={emit} />
      )}

      {/* Overlay: fixed, viewport-aligned */}
      {overlayRect && selectedEl && !isCropping && !modal && (
        <div
          style={{ position: 'fixed', top: overlayRect.top, left: overlayRect.left, width: overlayRect.width, height: overlayRect.height, border: '2px dashed #e11d48', pointerEvents: 'none', zIndex: 9000, boxSizing: 'border-box' }}
        >
          <div
            style={{ position: 'absolute', bottom: -7, right: -7, width: 14, height: 14, background: '#e11d48', border: '2px solid #fff', borderRadius: '50%', cursor: 'se-resize', pointerEvents: 'auto', zIndex: 9001 }}
            onMouseDown={startDragResize}
          />
          {isResizingDrag && (
            <div style={{ position: 'absolute', top: -24, left: 0, background: '#e11d48', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
              {Math.round(overlayRect.width)} × {Math.round(overlayRect.height)} px
            </div>
          )}
        </div>
      )}

      <input ref={filePickerRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFilePick} />

      <div className="border border-brand-gray-4 rounded-lg overflow-hidden bg-white text-left shadow-xs">
        {/* Toolbar */}
        <div className="flex flex-wrap gap-0.5 p-1.5 bg-brand-gray-5 border-b border-brand-gray-4 select-none">
          <TB onClick={() => execCmd('bold')}          title="Bold"><Bold          className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('italic')}        title="Italic"><Italic        className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('underline')}     title="Underline"><Underline     className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('strikeThrough')} title="Strikethrough"><Strikethrough className="w-4 h-4" /></TB>
          <Sep />
          <TB onClick={() => execCmd('formatBlock','<h1>')} title="H1"><Heading1 className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('formatBlock','<h2>')} title="H2"><Heading2 className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('formatBlock','<h3>')} title="H3"><Heading3 className="w-4 h-4" /></TB>
          <button type="button" onClick={() => execCmd('formatBlock','<p>')} title="Normal"
            className="px-2 py-1 hover:bg-brand-gray-4 rounded text-[10px] font-black text-brand-black uppercase tracking-wider transition-colors cursor-pointer self-center">Normal</button>
          <Sep />
          <TB onClick={() => execCmd('insertUnorderedList')} title="Bullet"><List        className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('insertOrderedList')}   title="Angka"> <ListOrdered className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('indent')}              title="Indent"><Indent      className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('outdent')}             title="Outdent"><Outdent    className="w-4 h-4" /></TB>
          <Sep />
          <TB onClick={() => execCmd('justifyLeft')}   title="Kiri">   <AlignLeft    className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('justifyCenter')} title="Tengah"> <AlignCenter  className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('justifyRight')}  title="Kanan">  <AlignRight   className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('justifyFull')}   title="Justify"><AlignJustify className="w-4 h-4" /></TB>
          <Sep />
          <label title="Warna Teks" className="p-1.5 hover:bg-brand-gray-4 rounded cursor-pointer flex items-center relative">
            <Palette className="w-4 h-4 text-brand-black" />
            <input type="color" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => execCmd('foreColor', e.target.value)} />
          </label>
          <label title="Warna Latar" className="p-1.5 hover:bg-brand-gray-4 rounded cursor-pointer flex items-center relative">
            <Highlighter className="w-4 h-4 text-brand-black" />
            <input type="color" defaultValue="#ffff00" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => execCmd('hiliteColor', e.target.value)} />
          </label>
          <Sep />
          <TB onClick={() => openModal('link')}               title="Link">           <Link   className="w-4 h-4" /></TB>
          <TB onClick={() => openModal('image')}              title="Gambar URL">     <Image  className="w-4 h-4" /></TB>
          <TB onClick={() => filePickerRef.current?.click()}  title="Upload file">    <Upload className="w-4 h-4" /></TB>
          <TB onClick={() => openModal('video')}              title="Embed YouTube">  <Video  className="w-4 h-4" /></TB>
          <TB onClick={() => openModal('table')}              title="Buat Tabel">     <Table  className="w-4 h-4" /></TB>
          <TB onClick={() => execCmd('formatBlock','<blockquote>')} title="Quote">    <Quote  className="w-4 h-4" /></TB>
          <TB onClick={insertCode}                            title="Kode">           <Code   className="w-4 h-4" /></TB>
          <TB onClick={insertDivider}                         title="Garis Pemisah">  <Minus  className="w-4 h-4" /></TB>
          <Sep />
          <TB onClick={() => execCmd('removeFormat')} title="Hapus Format" danger><Eraser className="w-4 h-4" /></TB>
        </div>

        {/* Editable area */}
        <div className={`relative transition-colors duration-200 ${isDragging ? 'bg-brand-red/5 ring-2 ring-inset ring-brand-red/40' : ''}`}>
          {isDragging && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
              <Upload className="w-10 h-10 text-brand-red/60 mb-2" />
              <p className="text-brand-red font-black text-sm">Lepaskan untuk menyisipkan</p>
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={emit}
            onClick={handleEditorClick}
            onPaste={handlePaste}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="p-4 min-h-[300px] max-h-[600px] overflow-y-auto focus:outline-none text-xs text-brand-black font-medium leading-relaxed"
            style={{ outline: 'none', userSelect: isResizingDrag ? 'none' : undefined }}
            data-placeholder={placeholder}
          />
        </div>

        {/* Hint */}
        <div className="px-4 py-2 bg-brand-gray-5 border-t border-brand-gray-4 text-[10px] text-brand-gray-3 flex flex-wrap gap-x-4 gap-y-0.5">
          <span>📋 Ctrl+V paste gambar / tabel</span>
          <span>🖱️ Drag &amp; drop gambar / video</span>
          <span>🖼️🎬📊 Klik elemen → drag ● merah di pojok untuk resize</span>
          <span>▦ Klik cell tabel → atur lebar &amp; tinggi per-cell</span>
        </div>
      </div>

      <style>{`
        [contenteditable] h1 { font-size:1.5rem; font-weight:900; margin:.75em 0 .25em }
        [contenteditable] h2 { font-size:1.25rem; font-weight:800; margin:.6em 0 .2em }
        [contenteditable] h3 { font-size:1.05rem; font-weight:700; margin:.5em 0 .15em }
        [contenteditable] blockquote { border-left:3px solid #c8102e; margin:.75em 0; padding:.5em 1em; background:#fef2f2; color:#555; font-style:italic; border-radius:0 6px 6px 0 }
        [contenteditable] table { border-collapse:collapse; width:100%; margin:1em 0; font-size:11px }
        [contenteditable] td, [contenteditable] th { border:1px solid #d1d5db; padding:6px 10px; min-width:60px; }
        [contenteditable] th { background:#f3f4f6; font-weight:700 }
        [contenteditable] td:hover, [contenteditable] th:hover { outline: 1px dashed #e11d48; }
        [contenteditable] a { color:#c8102e; text-decoration:underline }
        [contenteditable] ul { list-style:disc; padding-left:1.5em; margin:.5em 0 }
        [contenteditable] ol { list-style:decimal; padding-left:1.5em; margin:.5em 0 }
        [contenteditable] hr { border:none; border-top:2px solid #e5e7eb; margin:1.5em 0 }
        [contenteditable] img, [contenteditable] video, [contenteditable] iframe { max-width:100%; border-radius:8px; cursor:pointer }
        [contenteditable] figure { margin:1em 0; text-align:center }
        [contenteditable] figcaption { font-size:11px; color:#888; margin-top:4px }
        [contenteditable] code { background:#f3f4f6; border:1px solid #e5e7eb; border-radius:4px; padding:1px 5px; font-family:monospace; font-size:11px }
        [contenteditable]:empty:before { content:attr(data-placeholder); color:#9ca3af; pointer-events:none }
      `}</style>
    </>
  );
}
