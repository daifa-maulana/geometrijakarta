import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PRODUCTS } from '../data';
import { Product, CategoryItem } from '../types';
import { Search, SlidersHorizontal, Info, CheckCircle, Tag, Phone, ShieldCheck, X, Filter, Sparkles } from 'lucide-react';

const CATEGORY_IMAGES: Record<string, string> = {
  'Total Station': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800',
  'GPS / GNSS': 'https://images.unsplash.com/photo-1580828343064-fde4fc206bc6?w=800',
  'Theodolite': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800',
  'Drone': 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=800',
  'Waterpass': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800',
  'Aksesoris': 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800'
};

interface ProductsProps {
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  products?: Product[];
  categories: CategoryItem[];
}

export default function Products({ selectedProduct, setSelectedProduct, products, categories }: ProductsProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [activeBrand, setActiveBrand] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<string>('default');
  const [activeLightboxImage, setActiveLightboxImage] = useState<string | null>(null);


  const productCategories = ['Semua', ...categories.filter((c) => c.type === 'product').map((c) => c.name)];

  const displayProducts = products !== undefined ? products : PRODUCTS;

  const availableBrands = ['Semua', ...Array.from(new Set(displayProducts.map((p) => p?.brand || ''))).filter(Boolean)];

  const filteredProducts = displayProducts.filter((p) => {
    if (!p) return false;
    const category = p.category || '';
    const brand = p.brand || '';
    const name = p.name || '';
    const description = p.description || '';

    const matchesCategory = activeCategory === 'Semua' || category === activeCategory;
    const matchesBrand = activeBrand === 'Semua' || brand.toLowerCase() === activeBrand.toLowerCase();
    
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      name.toLowerCase().includes(term) ||
      brand.toLowerCase().includes(term) ||
      category.toLowerCase().includes(term) ||
      description.toLowerCase().includes(term);
      
    return matchesCategory && matchesBrand && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const nameA = a?.name || '';
    const nameB = b?.name || '';
    if (sortBy === 'nameAsc') {
      return nameA.localeCompare(nameB);
    } else if (sortBy === 'nameDesc') {
      return nameB.localeCompare(nameA);
    }
    return 0;
  });

  const handleOpenModal = (p: Product) => {
    setSelectedProduct(p);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const handleSendWAOrder = (p: Product) => {
    const msg = `Halo Geometri Papua, saya mencari informasi harga dan ketersediaan unit alat survey melalui katalog website:\n\n` +
                `- Nama Alat: ${p.name}\n` +
                `- Kategori: ${p.category}\n` +
                `- Brand: ${p.brand}\n\n` +
                `Apakah unit ini ready di cabang terdekat atau perlu indent? Mohon dikirimkan harga nett beserta kelengkapan aksesorisnya. Terima kasih.`;
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/6285135716279?text=${encoded}`, '_blank');
  };

  return (
    <div className="bg-brand-surface relative py-12 md:py-20 px-4 sm:px-6 lg:px-8 xl:px-12 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <div className="text-center space-y-3.5 max-w-2xl mx-auto">
          <h1 className="font-geometr text-3xl md:text-4xl text-brand-black tracking-tight uppercase leading-none">
            Katalog Produk Geometri
          </h1>
          <p className="text-xs text-brand-gray-2 leading-relaxed">
            Menyediakan peralatan survey dan navigasi geospasial original dengan jaminan garansi resmi, sertifikat kalibrasi terakreditasi, dan dukungan teknis prima.
          </p>
        </div>

        <div className="bg-white border border-brand-gray-4 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative text-left w-full lg:max-w-md">
              <input
                type="text"
                placeholder="Cari tipe, nama seri, atau merk instrumen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3.5 pl-11 text-xs rounded-lg focus:border-brand-red focus:outline-none"
              />
              <Search className="w-4 h-4 text-brand-gray-3 absolute left-4 top-4" />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center w-full lg:w-auto">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider whitespace-nowrap">Merk:</span>
                <select
                  value={activeBrand}
                  onChange={(e) => setActiveBrand(e.target.value)}
                  className="w-full sm:w-auto bg-brand-gray-5 border border-brand-gray-4 py-2.5 px-4 rounded-md text-xs font-semibold focus:outline-none focus:border-brand-red cursor-pointer"
                >
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider whitespace-nowrap">Urut:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full sm:w-auto bg-brand-gray-5 border border-brand-gray-4 py-2.5 px-4 rounded-md text-xs font-semibold focus:outline-none focus:border-brand-red cursor-pointer"
                >
                  <option value="default">Rekomendasi</option>
                  <option value="nameAsc">Nama (A-Z)</option>
                  <option value="nameDesc">Nama (Z-A)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-brand-gray-4/70 text-left">
            <span className="block text-[10px] font-black uppercase text-brand-gray-2 tracking-wider mb-2.5">Kategori Utama</span>
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
              {productCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-2 px-4 rounded-md text-xs font-display font-extrabold uppercase tracking-wider cursor-pointer whitespace-nowrap border transition-colors ${
                    activeCategory === cat
                      ? 'bg-brand-red border-brand-red text-white font-black'
                      : 'bg-white border-brand-gray-4 text-brand-gray-1 hover:border-brand-red'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {sortedProducts.map((p) => (
              <div 
                key={p.id} 
                className="bg-white/30 backdrop-blur-lg border border-white/20 rounded-xl sm:rounded-2xl overflow-hidden hover:shadow-lg hover:border-brand-red/30 transition-all duration-300 group flex flex-col justify-between shadow-xs cursor-pointer"
                onClick={() => handleOpenModal(p)}
              >
                <div>
                  <div className="relative bg-white/10 aspect-square flex items-center justify-center p-2 sm:p-3 overflow-hidden border-b border-white/10">
                    <img 
                      src={p.image || (p.category ? CATEGORY_IMAGES[p.category] : '') || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800'} 
                      alt={p.name || ''} 
                      className="max-w-full max-h-full object-contain scale-[1.08] group-hover:scale-[1.14] transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-white/40 backdrop-blur-md border border-white/20 text-[8px] sm:text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded sm:rounded-md text-brand-black shadow-xs select-none">
                      {p.brand || ''}
                    </div>
                  </div>

                  <div className="p-3 sm:p-5 space-y-1 sm:space-y-2 text-left">
                    <span className="text-[9px] sm:text-[10px] font-bold text-brand-gray-2 uppercase tracking-wide block">{p.category || ''}</span>
                    <h3 className="font-display font-black text-xs sm:text-sm text-brand-black leading-tight group-hover:text-brand-red transition-colors line-clamp-1">
                      {p.name || ''}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-brand-gray-1 line-clamp-2 leading-relaxed">
                      {(p.description || '').replace(/<[^>]*>/g, '').trim()}
                    </p>
                  </div>
                </div>

                <div className="p-3 sm:p-5 pt-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenModal(p);
                    }}
                    className="w-full border border-brand-gray-4/50 hover:border-brand-red hover:text-brand-red hover:bg-brand-red-pale/50 text-brand-gray-1 font-display font-black text-[10px] sm:text-xs uppercase tracking-widest py-2 sm:py-3 rounded-md sm:rounded-lg transition-colors cursor-pointer"
                  >
                    Lihat Spesifikasi
                  </button>
                </div>
              </div>
            ))}

            {sortedProducts.length === 0 && (
              <div className="col-span-full text-center py-20 border border-dashed border-brand-gray-4 bg-brand-gray-5/40 rounded-xl space-y-4">
                <span className="text-4xl block">🔍</span>
                <h4 className="font-display font-black text-lg text-brand-gray-1">Tidak ada produk ditemukan</h4>
                <p className="text-xs text-brand-gray-2 max-w-sm mx-auto">Silakan kosongkan pencarian Anda atau gunakan filter kategori alternatif di panel atas.</p>
                <button 
                  onClick={() => { setSearchTerm(''); setActiveCategory('Semua'); setActiveBrand('Semua'); }}
                  className="bg-brand-black hover:bg-brand-red text-white py-2 px-4 rounded text-xs font-bold font-display uppercase tracking-wider cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>

        {selectedProduct && createPortal(
          <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity" onClick={handleCloseModal}></div>
            <div className="flex min-h-screen items-center justify-center p-4 text-center">
              <div className="relative transform overflow-hidden rounded-2xl bg-white border border-brand-gray-3 p-6 sm:p-8 text-left shadow-2xl transition-all my-8 max-w-2xl w-full">
                <button
                  onClick={handleCloseModal}
                  className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer z-10"
                  aria-label="Tutup"
                >
                  <X className="w-5.5 h-5.5" />
                </button>

                <div className="flex flex-col">
                  {/* Top: Full-Width Product Image */}
                  <div 
                    onClick={() => setActiveLightboxImage(selectedProduct.image || (selectedProduct.category ? CATEGORY_IMAGES[selectedProduct.category] : ''))}
                    className="w-full bg-brand-gray-5/30 border border-brand-gray-4/50 rounded-xl h-64 sm:h-80 flex flex-col justify-center items-center relative overflow-hidden p-6 cursor-zoom-in group select-none hover:shadow-inner mb-6"
                    title="Klik untuk memperbesar gambar"
                  >
                    <img 
                      src={selectedProduct.image || (selectedProduct.category ? CATEGORY_IMAGES[selectedProduct.category] : '') || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800'} 
                      alt={selectedProduct.name} 
                      className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                      <div className="bg-brand-black/70 text-white rounded-full p-2.5 opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 duration-300 shadow">
                        <Search className="w-4.5 h-4.5" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Details Stack */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-red">
                        <Tag className="w-3.5 h-3.5 text-brand-red" />
                        <span>Katalog &bull; {selectedProduct.category}</span>
                      </div>
                      <h2 className="font-display font-black text-2xl text-brand-black leading-tight border-b border-brand-gray-4 pb-2 text-left">
                        {selectedProduct.name}
                      </h2>
                    </div>

                    <div 
                      className="text-xs text-left leading-relaxed description-rich-text max-h-[350px] overflow-y-auto pr-1"
                      dangerouslySetInnerHTML={{ __html: selectedProduct.description }}
                    />

                    {selectedProduct.note && (
                      <div className="text-[11px] text-brand-gray-2/80 italic text-left leading-relaxed mt-2 whitespace-pre-line border-t border-brand-gray-4 pt-3">
                        {selectedProduct.note}
                      </div>
                    )}

                    <div className="bg-brand-red-pale border border-brand-red-light p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
                      <div>
                        <span className="text-[10px] font-bold text-brand-red uppercase tracking-wider block">Harga Jual &amp; Sewa Est:</span>
                        <span className="font-display font-black text-[15px] sm:text-[17px] text-brand-black leading-none block mt-1">
                          {selectedProduct.priceRange}
                        </span>
                      </div>

                      <button
                        onClick={() => handleSendWAOrder(selectedProduct)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-black uppercase tracking-wider px-5 py-3.5 rounded-md flex items-center gap-2 shadow cursor-pointer w-full sm:w-auto justify-center border border-emerald-500"
                      >
                        <Phone className="w-4 h-4 fill-white" />
                        Tanya Harga Nett &amp; Stok (WA)
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      </div>

      {activeLightboxImage && createPortal(
        <div 
          className="fixed inset-0 z-[100] bg-brand-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out select-none"
          onClick={() => setActiveLightboxImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white cursor-pointer transition-colors shadow focus:outline-none"
            onClick={() => setActiveLightboxImage(null)}
            aria-label="Tutup perbesaran"
          >
            <X className="w-5.5 h-5.5" />
          </button>
          <img 
            src={activeLightboxImage} 
            alt="Zoomed view" 
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl transition-transform duration-300 animate-in fade-in zoom-in-95 duration-200"
            referrerPolicy="no-referrer"
          />
        </div>,
        document.body
      )}
    </div>
  );
}
