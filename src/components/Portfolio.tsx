import React, { useState } from 'react';
import { Project, SiteSettings } from '../types';
import { Search } from 'lucide-react';
import BentoGallery, { BentoItem } from './ui/bento-gallery';

interface PortfolioProps {
  portfolio: Project[];
  siteSettings: SiteSettings;
}

export default function Portfolio({ portfolio, siteSettings }: PortfolioProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  // Extract unique categories dynamically from the portfolio projects list
  const uniqueCategories = Array.from(
    new Set(portfolio.map((p) => p.category).filter(Boolean))
  );
  const categories = ['Semua', ...uniqueCategories.sort()];

  const filteredProjects = portfolio.filter((p) => {
    if (!p) return false;
    const titleText = p.title || '';
    const catText = p.category || '';
    const locText = p.location || '';
    const clientText = p.client || '';

    const matchesSearch = (
      titleText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      catText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      locText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientText.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const matchesCategory = selectedCategory === 'Semua' || catText === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Map database/local projects dynamic content to Bento Items
  const bentoItems: BentoItem[] = filteredProjects.map((p, idx) => {
    // Generate organic span variation for a stunning bento grid layout
    let span = "";
    if (idx % 6 === 0) {
      span = "md:col-span-2 md:row-span-2 min-h-[16rem]";
    } else if (idx % 6 === 3) {
      span = "md:col-span-2 md:row-span-1 min-h-[16rem]";
    }

    const descText = p.description || '';
    const cleanDesc = descText.replace(/<[^>]*>/g, '');
    const shortDesc = cleanDesc.substring(0, 75) + (cleanDesc.length > 75 ? '...' : '');

    return {
      id: p.id || `proj-${idx}`,
      title: p.title || '',
      desc: shortDesc,
      url: p.image || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
      span,
      meta: {
        location: p.location || '',
        client: p.client || '',
        year: p.year || '',
        category: p.category || '',
        description: descText
      }
    };
  });

  return (
    <div className="w-full relative py-12 md:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active section-muted brand-pattern-subtle">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="border-b border-brand-gray-4 pb-8 mb-12 text-center space-y-4">
          <h1 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-none pt-4 uppercase">
            {siteSettings.portfolioPage.pageTitle}
          </h1>
          <p className="text-xs text-brand-gray-2 max-w-2xl leading-relaxed mx-auto">
            {siteSettings.portfolioPage.pageSubtitle}
          </p>
        </div>

        {/* Searching input bar */}
        <div className="bg-brand-gray-5 border border-brand-gray-4 rounded-xl p-4 mb-8 text-left">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder="Cari kata kunci proyek, klien, atau lokasi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-brand-gray-4 p-3 pl-10 text-xs rounded-lg focus:border-brand-red focus:outline-none"
            />
            <Search className="w-4 h-4 text-brand-gray-3 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {/* Category Filter - Horizontal Scroll Centered */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-10 no-scrollbar justify-start sm:justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider rounded-full cursor-pointer whitespace-nowrap transition-all border-2 ${
                selectedCategory === cat
                  ? 'bg-brand-red border-brand-red text-white'
                  : 'bg-white border-brand-gray-4 text-brand-gray-1 hover:border-brand-red hover:text-brand-red'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Bento Gallery Grid Showcase */}
        {bentoItems.length > 0 ? (
          <div className="mb-10">
            <BentoGallery
              key={`${selectedCategory}-${searchTerm}`}
              items={bentoItems}
            />
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-brand-gray-4 bg-brand-gray-5/40 rounded-xl space-y-4">
            <span className="text-4xl block">📊</span>
            <h4 className="font-display font-black text-lg text-brand-gray-1">
              {searchTerm 
                ? 'Tidak ada proyek pemetaan ditemukan' 
                : `Belum ada proyek di kategori ${selectedCategory}`}
            </h4>
            <p className="text-xs text-brand-gray-2 max-w-sm mx-auto">
              {searchTerm 
                ? `Tidak ada proyek yang cocok dengan kata kunci "${searchTerm}". Silakan coba kata kunci lainnya.`
                : `Saat ini belum ada dokumen portofolio proyek yang terdaftar untuk kategori "${selectedCategory}".`}
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('Semua');
              }}
              className="bg-brand-black hover:bg-brand-red text-white py-2 px-4 rounded text-xs font-bold transition-colors"
            >
              Tampilkan Semua Portofolio
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
