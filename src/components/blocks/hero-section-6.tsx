import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Grid, Phone, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { HeroContent } from '../../types';

interface HeroSectionProps {
  setCurrentPage?: (page: string) => void;
  hero: HeroContent;
}

function useSafeUrl(url: string) {
  const [safeUrl, setSafeUrl] = useState(url);

  useEffect(() => {
    if (url && url.startsWith('data:image/')) {
      try {
        const parts = url.split(',');
        const byteString = atob(parts[1]);
        const mimeString = parts[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: mimeString });
        const blobUrl = URL.createObjectURL(blob);
        setSafeUrl(blobUrl);
        return () => {
          URL.revokeObjectURL(blobUrl);
        };
      } catch (e) {
        console.error("Failed to convert base64 to blob URL", e);
        setSafeUrl(url);
      }
    } else {
      setSafeUrl(url);
    }
  }, [url]);

  return safeUrl;
}

interface SafeImageProps {
  src: string;
  alt?: string;
  className?: string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "auto" | "sync";
}

function SafeImage({ src, alt, className, loading, decoding }: SafeImageProps) {
  const safeSrc = useSafeUrl(src);
  return (
    <img
      src={safeSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding={decoding}
    />
  );
}

export function HeroSection({ setCurrentPage, hero }: HeroSectionProps) {
  // Panel kanan — foto produk/alat
  const slides = hero.slides.length > 0 ? hero.slides : [{
    id: 1,
    src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80',
    alt: 'Surveyors di lapangan',
    caption: 'Layanan Survey',
  }];

  // Background full-screen — foto berbeda (konstruksi, lapangan, dll)
  const bgSlides = hero.bgSlides && hero.bgSlides.length > 0 ? hero.bgSlides : [
    {
      id: 101,
      src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1600&q=80',
      alt: 'Konstruksi gedung bertingkat',
      caption: '',
    },
    {
      id: 102,
      src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&q=80',
      alt: 'Surveyor di lapangan',
      caption: '',
    },
    {
      id: 103,
      src: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=1600&q=80',
      alt: 'Drone mapping',
      caption: '',
    },
  ];

  // State panel kanan
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const currentRef = useRef(current);
  const isTransitioningRef = useRef(isTransitioning);
  const slidesLengthRef = useRef(slides.length);
  const INTERVAL_MS = 5000;

  // State background
  const [bgCurrent, setBgCurrent] = useState(0);
  const bgCurrentRef = useRef(0);
  const bgSlidesLengthRef = useRef(bgSlides.length);
  const BG_INTERVAL_MS = 7000;

  // Keep refs in sync
  useEffect(() => { currentRef.current = current; }, [current]);
  useEffect(() => { isTransitioningRef.current = isTransitioning; }, [isTransitioning]);
  useEffect(() => { slidesLengthRef.current = slides.length; }, [slides.length]);
  useEffect(() => { bgCurrentRef.current = bgCurrent; }, [bgCurrent]);
  useEffect(() => { bgSlidesLengthRef.current = bgSlides.length; }, [bgSlides.length]);

  // Reset to first slide when slide data changes (e.g., Supabase data replaces defaults)
  useEffect(() => {
    setCurrent(0);
    setIsTransitioning(false);
    setProgress(0);
  }, [slides.length, slides[0]?.src]);

  const navigate = (page: string) => {
    if (setCurrentPage) setCurrentPage(page);
  };

  const goTo = useCallback((index: number) => {
    if (isTransitioningRef.current) return;
    setIsTransitioning(true);
    setProgress(0);
    setCurrent(index);
    setTimeout(() => setIsTransitioning(false), 600);
  }, []);

  const prev = useCallback(() => {
    const len = slidesLengthRef.current;
    goTo((currentRef.current - 1 + len) % len);
  }, [goTo]);

  const next = useCallback(() => {
    const len = slidesLengthRef.current;
    goTo((currentRef.current + 1) % len);
  }, [goTo]);

  // Stable auto-slide interval
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      if (!isPaused) {
        const len = slidesLengthRef.current;
        goTo((currentRef.current + 1) % len);
      }
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, goTo]);

  // Progress bar animation
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    setProgress(0);
    const startTime = Date.now();
    const raf = requestAnimationFrame(function tick() {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / INTERVAL_MS) * 100, 100);
      setProgress(pct);
      if (pct < 100) requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [current, isPaused, slides.length]);

  // Stable background auto-slide interval
  useEffect(() => {
    if (bgSlides.length <= 1) return;
    const timer = setInterval(() => {
      const len = bgSlidesLengthRef.current;
      setBgCurrent((prev) => (prev + 1) % len);
    }, BG_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [bgSlides.length]);

  return (
    <section
      className="relative min-h-[72vh] flex items-center overflow-hidden"
    >

      {/* Background slideshow — crossfade auto-slide */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {bgSlides.length > 0 ? (
          bgSlides.map((slide, i) => (
            <div
              key={slide.id}
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
              style={{ opacity: i === bgCurrent ? 1 : 0 }}
            >
              <SafeImage
                src={slide.src}
                alt=""
                className="absolute w-full h-full object-cover object-center scale-[1.05]"
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
          ))
        ) : (
          <img
            src="/img/bg-hero.jpg"
            alt=""
            aria-hidden="true"
            className="absolute w-full h-full object-cover object-center"
          />
        )}
      </div>

      {/* Subtle dark vignette */}
      <div className="absolute inset-0 bg-brand-black/25 pointer-events-none z-[1]" />

      <div className="relative z-10 mx-auto max-w-7xl w-full px-6 sm:px-8 lg:px-10 xl:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* LEFT — text content */}
          <div className="flex flex-col items-start text-left lg:pr-4">

            {/* Headline */}
            <h1 className="font-geometr text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[4.25rem] text-white leading-[1.05] tracking-tight mb-5 mt-6">
              <span className="relative lg:whitespace-nowrap">
                {hero.headlineLine1}
              </span>
              {hero.headlineLine2 && (
                <span className="block mt-2 relative lg:whitespace-nowrap">
                  {hero.headlineLine2}
                </span>
              )}
            </h1>

            {/* Tagline */}
            <div className="border-l-4 border-white/50 pl-4 mt-6 mb-6">
              <p className="text-white/85 font-display font-bold text-sm sm:text-base uppercase tracking-[0.2em]">
                {hero.tagline}
              </p>
            </div>

            {/* Description */}
            <p className="text-white/90 text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl mb-10">
              {hero.description}
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <button
                onClick={() => navigate('product')}
                className={cn(
                  'bg-white hover:bg-brand-gray-5 text-brand-red',
                  'px-7 py-3 rounded-xl shadow-lg shadow-brand-black/20',
                  'font-display font-extrabold text-sm sm:text-base uppercase tracking-wider',
                  'flex items-center gap-2',
                  'transition-all duration-200 hover:-translate-y-0.5 cursor-pointer'
                )}>
                <Grid className="w-4 h-4 sm:w-5 sm:h-5" />
                Lihat Katalog
              </button>
              <button
                onClick={() => navigate('contact')}
                className={cn(
                  'border-2 border-white/60 hover:border-white hover:bg-white/10',
                  'text-white px-7 py-3 rounded-xl',
                  'font-display font-extrabold text-sm sm:text-base uppercase tracking-wider',
                  'flex items-center gap-2',
                  'transition-all duration-200 hover:-translate-y-0.5 cursor-pointer'
                )}>
                <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                Konsultasi Gratis
              </button>
            </div>

            {/* Address */}
            <div className="flex items-start gap-2.5 text-white/60 text-sm sm:text-base font-medium leading-relaxed">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5" />
              <span>Jl. Mekar No.6, RT.8/RW.4, Tj. Bar., Kec. Jagakarsa, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12530</span>
            </div>

          </div>

          {/* RIGHT — image slideshow */}
          <div
            className="relative flex flex-col items-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >

            {/* Glassmorphism frame wrapper */}
            <div
              className="relative w-full max-w-[28rem] mx-auto p-3 rounded-3xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 60%, rgba(255,255,255,0.12) 100%)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.25)',
                boxShadow: '0 8px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(255,255,255,0.08)',
              }}
            >
              {/* Subtle inner shimmer top edge */}
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent rounded-full" />

            {/* Slide container */}
            <div className="relative w-full rounded-2xl shadow-xl shadow-brand-black/40 overflow-hidden bg-brand-black">



              {slides.map((slide, i) => (
                <div
                  key={slide.id}
                  className={cn(
                    'w-full transition-all duration-700 ease-in-out',
                    i === current
                      ? 'opacity-100 scale-100 z-10 relative'
                      : 'opacity-0 scale-105 z-0 absolute inset-0'
                  )}>
                  <SafeImage
                    src={slide.src}
                    alt={slide.alt}
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="sync"
                  />
                  {slide.caption && (
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-brand-black/75 to-transparent px-5 py-4">
                      <p className="text-white font-display font-bold text-sm uppercase tracking-wider">
                        {slide.caption}
                      </p>
                    </div>
                  )}
                </div>
              ))}

              {/* Nav arrows */}
              {slides.length > 1 && (
                <>
                  <button
                    onClick={prev}
                    aria-label="Previous slide"
                    className={cn(
                      'absolute left-3 top-1/2 -translate-y-1/2 z-20',
                      'w-9 h-9 rounded-full bg-brand-black/35 hover:bg-brand-black/60 backdrop-blur-sm',
                      'flex items-center justify-center text-white border border-white/20',
                      'transition-all duration-200 cursor-pointer'
                    )}>
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    onClick={next}
                    aria-label="Next slide"
                    className={cn(
                      'absolute right-3 top-1/2 -translate-y-1/2 z-20',
                      'w-9 h-9 rounded-full bg-brand-black/35 hover:bg-brand-black/60 backdrop-blur-sm',
                      'flex items-center justify-center text-white border border-white/20',
                      'transition-all duration-200 cursor-pointer'
                    )}>
                    <ChevronRight className="size-4" />
                  </button>
                </>
              )}
            </div>

            {/* Progress bar */}
            {slides.length > 1 && (
              <div className="w-full h-0.5 bg-white/20 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-none"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {/* Dot indicators — inside glass frame */}
            {slides.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-3 pb-1">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={cn(
                      'rounded-full transition-all duration-300 cursor-pointer',
                      i === current
                        ? 'w-7 h-2 bg-white'
                        : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                    )}
                  />
                ))}
              </div>
            )}

            </div>{/* end glassmorphism wrapper */}

          </div>

        </div>
      </div>

    </section>
  );
}