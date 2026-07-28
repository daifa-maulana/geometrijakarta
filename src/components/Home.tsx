import React, { useState, useEffect } from 'react';
import { ArrowUpRight, MapPin, ShieldCheck, Zap, Eye, Award, Globe } from 'lucide-react';
import { ARTICLES } from '../data';
import { Article, SiteSettings, ServiceDetail, Branch, BrandItem, Product, Partner } from '../types';
import { HeroSection } from './blocks/hero-section-6';

const ARTICLE_FALLBACK_IMAGES: Record<string, string> = {
  'Tips': 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=800',
  'Teknologi': 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=800',
  'Edukasi': 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
  'Produk': 'https://images.unsplash.com/photo-1535813547-99c456a41d4a?w=800',
};

interface HomeProps {
  setCurrentPage: (page: string) => void;
  setSelectedProduct?: (product: Product | null) => void;
  products?: Product[];
  articles?: Article[];
  siteSettings: SiteSettings;
  services: ServiceDetail[];
  branches: Branch[];
  brands?: BrandItem[];
  partners?: Partner[];
}

export default function Home({ setCurrentPage, articles, siteSettings, services, branches, brands, partners }: HomeProps) {
  const { hero, home } = siteSettings;
  const displayBrands = brands || siteSettings.brands || [];
  const displayPartners = partners || siteSettings.partners || [];

  const displayArticles = articles && articles.length > 0 ? articles : ARTICLES;
  // Use exactly the 5 latest articles as requested
  const sliderArticles = displayArticles.slice(0, 5);
  const totalOriginal = sliderArticles.length;

  const [currentIndex, setCurrentIndex] = useState(totalOriginal);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync state if totalOriginal changes
  useEffect(() => {
    setCurrentIndex(totalOriginal);
  }, [totalOriginal]);

  // Triple repeat for infinite looping on both desktop and mobile
  const carouselItems = totalOriginal > 0 
    ? [...sliderArticles, ...sliderArticles, ...sliderArticles]
    : [];

  useEffect(() => {
    if (totalOriginal <= 0) return;

    const timer = setInterval(() => {
      if (!isTransitioning) return;
      setCurrentIndex((prev) => prev + 1);
    }, 4500);

    return () => clearInterval(timer);
  }, [totalOriginal, isTransitioning]);

  // Loop back seamlessly when reaching the end of the middle segment
  useEffect(() => {
    if (totalOriginal > 0 && currentIndex >= 2 * totalOriginal) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(totalOriginal);
      }, 500); // Wait for transition duration (500ms)
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, totalOriginal]);

  // Re-enable transition after resetting index
  useEffect(() => {
    if (!isTransitioning) {
      const timeout = setTimeout(() => {
        setIsTransitioning(true);
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [isTransitioning]);

  const activeDot = totalOriginal > 0 ? currentIndex % totalOriginal : 0;

  // Sort branches to match the user's reference example layout sequence
  const exampleOrder = [
    'jakarta',
    'samarinda',
    'jambi',
    'banjarbaru',
    'jogja',
    'makassar',
    'surabaya',
    'bali',
    'kendari',
    'balikpapan',
    'palangkaraya',
    'pekanbaru',
    'bandung',
    'papua',
    'palembang',
    'sangatta',
    'palu'
  ];

  const sortedBranches = [...branches].sort((a, b) => {
    const getNameKey = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.includes('jayapura') || lower.includes('papua')) return 'papua';
      if (lower.includes('denpasar') || lower.includes('bali')) return 'bali';
      if (lower.includes('yogyakarta') || lower.includes('jogja')) return 'jogja';
      for (const key of exampleOrder) {
        if (lower.includes(key)) return key;
      }
      return lower;
    };

    const keyA = getNameKey(a.name);
    const keyB = getNameKey(b.name);
    const indexA = exampleOrder.indexOf(keyA);
    const indexB = exampleOrder.indexOf(keyB);
    const posA = indexA === -1 ? 999 : indexA;
    const posB = indexB === -1 ? 999 : indexB;

    return posA - posB;
  });

  return (
    <div className="w-full relative page-enter page-enter-active page-red-bg">
      
      {/* 1. HERO SECTION — new branded layout */}
      <HeroSection setCurrentPage={setCurrentPage} hero={hero} />



      {/* INFINITE TICKER MARQUEE - REMOVED */}

      {/* 2.5 TRUST BARRIER BANNER FOR BAPAK-BAPAK TARGET MARKET - REMOVED */}

      {/* 3. FOUR CORE SERVICES SECTION */}
      <section className="py-20 section-muted brand-pattern-subtle px-4 sm:px-6 lg:px-8 xl:px-12 border-b border-brand-gray-4">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-tight">
              {home.servicesTitle}
            </h2>
            <p className="text-sm text-brand-gray-2 leading-relaxed">
              {home.servicesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((svc) => (
              <div
                key={svc.id}
                onClick={() => setCurrentPage('service')}
                className="card-elevated p-8 rounded-xl relative overflow-hidden cursor-pointer hover:-translate-y-1.5 duration-200 group active:scale-[0.99] flex flex-col justify-between"
              >
                {/* Top border highlight on hover */}
                <div className="absolute top-0 left-0 w-full h-1 bg-brand-red transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                <span className="absolute top-4 right-5 font-display font-black text-4xl text-brand-gray-4 leading-none select-none">
                  {svc.num}
                </span>

                <div>
                  <div className="h-64 w-full rounded-lg overflow-hidden border border-brand-gray-4 bg-brand-gray-5 mb-5 relative select-none">
                    {svc.image ? (
                      <img 
                        src={svc.image} 
                        alt={svc.title} 
                        className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-brand-red/10 text-brand-red">
                        {svc.iconName === 'ShoppingBag' && <ShieldCheck className="w-8 h-8" />}
                        {svc.iconName === 'RefreshCw' && <Zap className="w-8 h-8" />}
                        {svc.iconName === 'Wrench' && <Award className="w-8 h-8" />}
                        {svc.iconName === 'Map' && <Eye className="w-8 h-8" />}
                      </div>
                    )}
                  </div>

                  <h3 className="font-display font-extrabold text-lg text-brand-black mb-3">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-brand-gray-2 leading-relaxed mb-6">
                    {svc.description}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-xs font-extrabold text-brand-red uppercase tracking-wider mt-2 group-hover:gap-2 transition-all">
                  <span>Lihat Detil</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>



      {/* 5. DISTRIBUTED BRANDS LOGO MARQUEE */}
      <section className="py-12 section-muted border-y border-brand-gray-4 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
          <h2 className="font-geometr text-xl text-brand-black tracking-tight">
            {home.brandsTitle}
          </h2>
        </div>

        {/* Marquee Container */}
        <div className="marquee-container relative w-full overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)' }}>
          {/* Single track — items duplicated inside for seamless loop */}
          <div
            className="flex items-center gap-20 animate-marquee w-max"
            style={{ animationDuration: `${Math.max(25, displayBrands.length * 5)}s` }}
          >
            {/* Set 1 */}
            {displayBrands.map((br, idx) => (
              <div
                key={`a-${idx}`}
                className="flex flex-col items-center justify-center gap-1 cursor-pointer group shrink-0 px-4 py-2"
                onClick={() => setCurrentPage('product')}
                title={br.name}
              >
                {br.logo ? (
                  <img
                    src={br.logo}
                    alt={br.name}
                    className="h-20 w-auto max-w-[180px] object-contain grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                ) : (
                  <span className="font-display font-black text-3xl text-brand-gray-3 group-hover:text-brand-red transition-colors tracking-wider uppercase whitespace-nowrap">
                    {br.name}
                  </span>
                )}
              </div>
            ))}
            {/* Set 2 — duplicate for seamless loop */}
            {displayBrands.map((br, idx) => (
              <div
                key={`b-${idx}`}
                aria-hidden="true"
                className="flex flex-col items-center justify-center gap-1 cursor-pointer group shrink-0 px-4 py-2"
                onClick={() => setCurrentPage('product')}
                title={br.name}
              >
                {br.logo ? (
                  <img
                    src={br.logo}
                    alt={br.name}
                    className="h-20 w-auto max-w-[180px] object-contain grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                ) : (
                  <span className="font-display font-black text-3xl text-brand-gray-3 group-hover:text-brand-red transition-colors tracking-wider uppercase whitespace-nowrap">
                    {br.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BERITA & ARTIKEL TERUPDATE */}
      <section className="py-20 section-surface brand-pattern-subtle px-4 sm:px-6 lg:px-8 xl:px-12 border-y border-brand-red/10">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="font-geometr text-3xl text-brand-black tracking-tight leading-tight">
              Berita &amp; Artikel Terbaru
            </h2>
            <p className="text-xs text-brand-gray-2 leading-relaxed">
              Informasi terkini seputar alat survey, tips lapangan, dan edukasi geodesi
            </p>
          </div>

          {/* Responsive Auto-Sliding Carousel Wrapper */}
          <div className="relative w-full overflow-hidden pb-4">
            <div 
              className={`flex gap-6 ${isTransitioning ? 'transition-transform duration-500 ease-in-out' : ''}`}
              style={{ 
                transform: isMobile 
                  ? `translateX(calc(-${currentIndex} * (100% + 24px)))` 
                  : `translateX(calc(-${currentIndex} * (100% / 3 + 8px)))`
              }}
            >
              {carouselItems.map((art, idx) => (
                <article
                  key={`${art.id}-${idx}`}
                  onClick={() => setCurrentPage('blog')}
                  className="w-full md:w-[calc((100%-48px)/3)] flex-shrink-0 card-elevated rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 cursor-pointer group flex flex-col"
                >
                  <div className="w-full min-h-[220px] bg-brand-gray-5 relative border-b border-brand-gray-4 overflow-hidden flex items-center justify-center">
                    <img
                      src={art.image || ARTICLE_FALLBACK_IMAGES[art.category] || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'}
                      alt={art.title}
                      className="max-w-full max-h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-3 left-3 bg-brand-red text-white text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider">
                      {art.category}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[10px] font-bold text-brand-gray-3 uppercase tracking-wider mb-2">{art.date} · {art.author}</span>
                    <h3 className="font-display font-black text-brand-black text-base leading-tight mb-2 group-hover:text-brand-red transition-colors line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-brand-gray-2 leading-relaxed line-clamp-3 flex-grow">
                      {art.excerpt}
                    </p>
                    <div className="mt-4 flex items-center gap-1 text-xs font-black text-brand-red uppercase tracking-wider group-hover:gap-2 transition-all">
                      <span>Baca Selengkapnya</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Navigation Dots */}
          {totalOriginal > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8 select-none">
              {Array.from({ length: totalOriginal }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setIsTransitioning(true);
                    setCurrentIndex(idx);
                  }}
                  className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    activeDot === idx 
                      ? 'bg-brand-red w-5' 
                      : 'bg-brand-gray-3 hover:bg-brand-gray-2'
                  }`}
                  aria-label={`Buka slide ${idx + 1}`}
                />
              ))}
            </div>
          )}

        </div>
      </section>


      {/* 8. MITRA KAMI SECTION */}
      <section className="py-12 section-surface brand-pattern-subtle border-y border-brand-gray-4 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
          <h2 className="font-geometr text-xl text-brand-black tracking-tight">
            Mitra Kami
          </h2>
        </div>

        {/* Marquee Container - Same style as brands */}
        <div className="marquee-container relative w-full overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)' }}>
          {/* Single track — items duplicated inside for seamless loop */}
          <div
            className="flex items-center gap-20 animate-marquee w-max"
            style={{ animationDuration: `${Math.max(25, displayPartners.length * 5)}s` }}
          >
            {/* Set 1 */}
            {displayPartners.map((partner, idx) => (
              <div
                key={`a-${idx}`}
                className="flex flex-col items-center justify-center gap-1 cursor-pointer group shrink-0 px-4 py-2"
                onClick={() => setCurrentPage('contact')}
                title={partner.name}
              >
                {partner.logo ? (
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="h-20 w-auto max-w-[180px] object-contain grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                ) : (
                  <span className="font-display font-black text-3xl text-brand-gray-3 group-hover:text-brand-red transition-colors tracking-wider uppercase whitespace-nowrap">
                    {partner.name.slice(0,4)}
                  </span>
                )}
                {partner.category && (
                  <span className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    {partner.category}
                  </span>
                )}
              </div>
            ))}
            {/* Set 2 — duplicate for seamless loop */}
            {displayPartners.map((partner, idx) => (
              <div
                key={`b-${idx}`}
                aria-hidden="true"
                className="flex flex-col items-center justify-center gap-1 cursor-pointer group shrink-0 px-4 py-2"
                onClick={() => setCurrentPage('contact')}
                title={partner.name}
              >
                {partner.logo ? (
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="h-20 w-auto max-w-[180px] object-contain grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                ) : (
                  <span className="font-display font-black text-3xl text-brand-gray-3 group-hover:text-brand-red transition-colors tracking-wider uppercase whitespace-nowrap">
                    {partner.name.slice(0,4)}
                  </span>
                )}
                {partner.category && (
                  <span className="text-[10px] font-bold text-brand-gray-2 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    {partner.category}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NATIONAL NETWORK MAP PREVIEW */}
      <section className="py-20 section-muted px-4 sm:px-6 lg:px-8 xl:px-12 border-t border-brand-gray-4">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-tight">
              {home.branchesTitle}
            </h2>
            <p className="text-sm text-brand-gray-2 leading-relaxed">
              {home.branchesNote}
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-10 sm:gap-14 max-w-5xl mx-auto">
              {sortedBranches.map((br) => (
                <div 
                  key={br.id}
                  onClick={() => setCurrentPage('about')}
                  className="group cursor-pointer transition-all duration-300 transform hover:scale-110 hover:-translate-y-1.5 shrink-0 relative p-2"
                >
                  {/* Soft red glow on hover */}
                  <div className="absolute inset-0 bg-brand-red/25 blur-[15px] rounded-full scale-50 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 pointer-events-none"></div>

                  {br.image ? (
                    <img 
                      src={br.image} 
                      alt={br.name}
                      className="h-20 w-auto object-contain drop-shadow-md group-hover:drop-shadow-xl duration-300 relative z-10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-full bg-white border border-brand-gray-4 flex items-center justify-center shadow-md relative z-10">
                      <MapPin className="w-8 h-8 text-brand-red" />
                    </div>
                  )}
                </div>
              ))}
            </div>
        </div>
      </section>

    </div>
  );
}
