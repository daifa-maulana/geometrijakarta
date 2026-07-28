import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, ZoomIn, MapPin, User, Calendar, Tag } from "lucide-react";

export type BentoItem = {
  id: number | string;
  title: string;
  desc: string;
  url: string;
  span?: string;
  meta?: {
    location?: string;
    client?: string;
    year?: string;
    category?: string;
    description?: string;
  };
};

interface BentoGalleryProps {
  items: BentoItem[];
  title?: string;
  description?: string;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
};

const ItemModal = ({
  item,
  isPortrait,
  onClose,
  onZoom,
}: {
  item: BentoItem;
  isPortrait: boolean;
  onClose: () => void;
  onZoom: (url: string) => void;
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm p-4 flex items-start justify-center"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.88, y: 28 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.88, y: 28 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={`relative w-full bg-white rounded-2xl overflow-hidden shadow-2xl sm:my-8 my-4 transition-all duration-300 ${
        isPortrait ? 'max-w-md' : 'max-w-3xl'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Red accent top bar */}
      <div className="h-1 w-full bg-brand-red" />

      {/* Image */}
      <div 
        onClick={() => onZoom(item.url)}
        className="relative w-full bg-brand-gray-5 flex items-center justify-center overflow-hidden max-h-[40vh] cursor-zoom-in group select-none"
        title="Klik untuk memperbesar gambar"
      >
        <img
          src={item.url}
          alt={item.title}
          className="w-full h-auto max-h-[40vh] object-contain block group-hover:scale-102 transition-transform duration-300"
        />
        {/* Category badge */}
        {item.meta?.category && (
          <span className="absolute top-3 left-3 bg-brand-red text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full shadow z-20">
            {item.meta.category}
          </span>
        )}
      </div>

      {/* Detail content */}
      <div className="p-5 sm:p-6 space-y-4 text-left">
        <div>
          <h3 className="font-display font-black text-brand-black text-xl sm:text-2xl leading-tight tracking-tight">
            {item.title}
          </h3>
          {item.meta?.description && (
            <p className="mt-2 text-xs text-brand-gray-2 leading-relaxed">
              {item.meta.description}
            </p>
          )}
        </div>

        {/* Meta grid */}
        {item.meta && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-brand-gray-4">
            {item.meta.location && (
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-red mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] text-brand-gray-3 uppercase tracking-wider font-bold">Lokasi</p>
                  <p className="text-xs text-brand-gray-1 font-semibold mt-0.5">{item.meta.location}</p>
                </div>
              </div>
            )}
            {item.meta.client && (
              <div className="flex items-start gap-2">
                <User className="w-3.5 h-3.5 text-brand-red mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] text-brand-gray-3 uppercase tracking-wider font-bold">Klien</p>
                  <p className="text-xs text-brand-gray-1 font-semibold mt-0.5">{item.meta.client}</p>
                </div>
              </div>
            )}
            {item.meta.year && (
              <div className="flex items-start gap-2">
                <Calendar className="w-3.5 h-3.5 text-brand-red mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] text-brand-gray-3 uppercase tracking-wider font-bold">Tahun</p>
                  <p className="text-xs text-brand-gray-1 font-semibold mt-0.5">{item.meta.year}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Close button inside modal card */}
      <button
        onClick={onClose}
        className="absolute right-3 top-3 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 hover:bg-brand-red text-white transition-colors shadow-md z-30"
        aria-label="Tutup"
      >
        <X size={15} />
      </button>
    </motion.div>
  </motion.div>
);

const BentoGallery: React.FC<BentoGalleryProps> = ({ items, title, description }) => {
  const [selectedItem, setSelectedItem] = useState<BentoItem | null>(null);
  const [activeLightboxImage, setActiveLightboxImage] = useState<string | null>(null);
  const [aspectRatios, setAspectRatios] = useState<Record<string | number, 'portrait' | 'landscape'>>({});

  useEffect(() => {
    items.forEach((item) => {
      if (!item.url) return;
      const img = new Image();
      img.src = item.url;
      img.onload = () => {
        const isPort = img.naturalHeight > img.naturalWidth;
        setAspectRatios((prev) => ({
          ...prev,
          [item.id]: isPort ? 'portrait' : 'landscape'
        }));
      };
    });
  }, [items]);


  return (
    <section className="relative w-full overflow-hidden">
      {/* Optional sub-header */}
      {(title || description) && (
        <div className="mb-6 text-left">
          {title && (
            <h2 className="font-geometr text-xl sm:text-2xl text-brand-black tracking-tight">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1.5 text-xs text-brand-gray-2 max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      {/* Grid container with standard Bento horizontal layout */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
      >
        {items.map((item) => {
          const isPortrait = aspectRatios[item.id] === 'portrait';
          const cardSpan = isPortrait
            ? "md:col-span-1 md:row-span-2"
            : "md:col-span-1 md:row-span-1";

          const aspectStyle = aspectRatios[item.id]
            ? { aspectRatio: isPortrait ? '3/4' : '3/2' }
            : { minHeight: isPortrait ? '380px' : '190px' };

          return (
            <motion.div
              key={item.id}
              variants={itemVariants}
              className={[
                "group relative flex items-end w-full overflow-hidden rounded-xl",
                "border border-brand-gray-4 bg-brand-gray-5 cursor-pointer",
                "shadow-sm hover:shadow-xl hover:border-brand-red",
                "transition-all duration-300 ease-in-out",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red",
                cardSpan
              ].join(" ")}
              style={aspectStyle}
              whileHover={{ scale: 1.015 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              onClick={() => setSelectedItem(item)}
              onKeyDown={(e) => e.key === "Enter" && setSelectedItem(item)}
              tabIndex={0}
              aria-label={`Lihat detail ${item.title}`}
            >
              {/* Background image */}
              <img
                src={item.url}
                alt={item.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                draggable={false}
              />

              {/* Gradient Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent opacity-80 transition-opacity duration-400 group-hover:opacity-100" />

              {/* Red bottom bar */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-brand-red scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-20" />

              {/* Zoom icon in the center */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-brand-red text-white opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg scale-90 group-hover:scale-100 z-10">
                <ZoomIn size={16} />
              </div>

              {/* Category chip */}
              {item.meta?.category && (
                <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <Tag size={9} />
                  {item.meta.category}
                </div>
              )}

              {/* Caption overlayed at bottom */}
              <div className="relative z-10 p-4 w-full translate-y-1 opacity-90 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 text-left">
                <h3 className="font-display font-black text-xs md:text-sm text-white leading-tight tracking-wide">
                  {item.title}
                </h3>
                <p className="mt-1 text-[10px] md:text-[11px] text-white/80 leading-snug line-clamp-2">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {typeof document !== 'undefined' && document.body && createPortal(
        <AnimatePresence>
          {selectedItem && (
            <ItemModal
              item={selectedItem}
              isPortrait={aspectRatios[selectedItem.id] === 'portrait'}
              onClose={() => setSelectedItem(null)}
              onZoom={setActiveLightboxImage}
            />
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Fullscreen Lightbox Zoom */}
      {activeLightboxImage && createPortal(
        <div 
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out select-none"
          onClick={() => setActiveLightboxImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white cursor-pointer transition-colors shadow focus:outline-none z-50"
            onClick={() => setActiveLightboxImage(null)}
            aria-label="Tutup perbesaran"
          >
            <X className="w-5.5 h-5.5" />
          </button>
          <img 
            src={activeLightboxImage} 
            alt="Zoomed view" 
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl transition-transform duration-300 animate-in fade-in zoom-in-95 duration-200"
          />
        </div>,
        document.body
      )}
    </section>
  );
};

export default BentoGallery;
