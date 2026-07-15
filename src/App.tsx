/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/Home';
import About from './components/About';
import Services from './components/Services';
import Products from './components/Products';
import Portfolio from './components/Portfolio';
import Blog from './components/Blog';
import Contact from './components/Contact';
import Admin from './components/Admin';
import { Product, Article, SiteSettings, ServiceDetail, Branch, Project, BrandItem, Partner, CategoryItem } from './types';
import { PRODUCTS, ARTICLES, SERVICES, BRANCHES, PORTFOLIO } from './data';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_CATEGORIES,
} from './lib/siteContent';
import { loadAllContent, trackPageVisit } from './lib/supabaseContent';

export default function App() {
  const [currentPage, setCurrentPageInternal] = useState<string>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoaderActive, setIsLoaderActive] = useState<boolean>(true);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [isContentLoading, setIsContentLoading] = useState<boolean>(true);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [articles, setArticles] = useState<Article[]>(ARTICLES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceDetail[]>(SERVICES);
  const [branches, setBranches] = useState<Branch[]>(BRANCHES);
  const [portfolio, setPortfolio] = useState<Project[]>(PORTFOLIO);
  const [brands, setBrands] = useState<BrandItem[]>(DEFAULT_SITE_SETTINGS.brands ?? []);
  const [partners, setPartners] = useState<Partner[]>(DEFAULT_SITE_SETTINGS.partners ?? []);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    let isMounted = true;

    const initContent = async () => {
      try {
        const content = await loadAllContent();
        if (!isMounted) {
          return;
        }

        setProducts(content.products);
        setArticles(content.articles);
        setSiteSettings(content.siteSettings);
        setServices(content.services);
        setBranches(content.branches);
        setPortfolio(content.portfolio);
        setBrands(content.brands);
        setPartners(content.partners);
        setCategories(content.categories);
      } catch (error) {
        console.error('Failed to initialize app content:', error);
        // Ensure we still set default content even if Supabase fails
        const fallback = {
          products: PRODUCTS,
          articles: ARTICLES,
          siteSettings: DEFAULT_SITE_SETTINGS,
          services: SERVICES,
          branches: BRANCHES,
          portfolio: PORTFOLIO,
          brands: DEFAULT_SITE_SETTINGS.brands ?? [],
          partners: DEFAULT_SITE_SETTINGS.partners ?? [],
          categories: DEFAULT_CATEGORIES,
        };
        if (isMounted) {
          setProducts(fallback.products);
          setArticles(fallback.articles);
          setSiteSettings(fallback.siteSettings);
          setServices(fallback.services);
          setBranches(fallback.branches);
          setPortfolio(fallback.portfolio);
          setBrands(fallback.brands);
          setPartners(fallback.partners);
          setCategories(fallback.categories);
        }
      } finally {
        if (isMounted) {
          setIsContentLoading(false);
        }
      }
    };

    initContent();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fallback: Always ensure content is loaded even if async fails
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      setIsContentLoading(false);
    }, 3000); // 3 second timeout
    return () => clearTimeout(fallbackTimer);
  }, []);

  // Initialize page state based on current URL hash and bind hashchange listener
  useEffect(() => {
    const handleHashChange = () => {
      // Allow direct route match for /admin pathname block as well as #admin hash
      const pathname = window.location.pathname;
      const hash = window.location.hash.replace('#', '');
      
      const validPages = ['home', 'about', 'service', 'product', 'portfolio', 'blog', 'contact', 'admin'];
      
      if (pathname === '/admin' || pathname === 'admin' || hash === 'admin') {
        setCurrentPageInternal('admin');
        if (window.location.hash !== '#admin') {
          window.history.replaceState(null, '', '#admin');
        }
      } else if (validPages.includes(hash) || hash.startsWith('blog-')) {
        setCurrentPageInternal(hash.startsWith('blog-') ? 'blog' : hash);
      } else if (!hash) {
        // Default to home hash if empty
        window.history.replaceState(null, '', '#home');
        setCurrentPageInternal('home');
      }
    };

    // Run on initial mount
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update browser document.title dynamically on page change (Genuine Multi-page experience)
  useEffect(() => {
    const titles: Record<string, string> = {
      home: 'Geometri Jakarta | Jual, Sewa, Servis & Kalibrasi Alat Survey',
      about: 'Tentang Kami - Geometri Jakarta',
      service: 'Layanan Survey & Geospasial - Geometri Jakarta',
      product: 'Katalog Alat Survey Bergaransi - Geometri Jakarta',
      portfolio: 'Portofolio Proyek - Geometri Jakarta',
      blog: 'Edukasi & Blog Surveyor - Geometri Jakarta',
      contact: 'Hubungi Geometri Jakarta',
      admin: 'Sistem Manajemen Konten | Admin Geometri Jakarta',
    };
    document.title = titles[currentPage] || 'Geometri Jakarta | Jual, Sewa, Servis & Kalibrasi Alat Survey';
  }, [currentPage]);

  // Setter function passed to components to change page smoothly with hash update
  const setCurrentPage = (page: string) => {
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Initialize and close loader on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaderActive(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Ensure loader is always removed after a maximum timeout
  useEffect(() => {
    const maxLoadingTimer = setTimeout(() => {
      setIsContentLoading(false);
    }, 5000); // Maximum 5 seconds loading time
    return () => clearTimeout(maxLoadingTimer);
  }, []);

  useEffect(() => {
    if (currentPage === 'admin') {
      return;
    }

    trackPageVisit(currentPage);
  }, [currentPage]);

  // Monitor scroll for "Back to Top" button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home
            setCurrentPage={setCurrentPage}
            setSelectedProduct={setSelectedProduct}
            products={products}
            articles={articles}
            siteSettings={siteSettings}
            services={services}
            branches={branches}
            brands={brands}
            partners={partners}
          />
        );
      case 'about':
        return <About siteSettings={siteSettings} branches={branches} />;
      case 'service':
        return <Services services={services} siteSettings={siteSettings} />;
      case 'product':
        return (
          <Products
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            products={products}
            categories={categories}
          />
        );
      case 'portfolio':
        return <Portfolio portfolio={portfolio} siteSettings={siteSettings} />;
      case 'blog':
        return <Blog articles={articles} siteSettings={siteSettings} categories={categories} />;
      case 'contact':
        return <Contact siteSettings={siteSettings} />;
      case 'admin':
        return (
        <Admin
            products={products}
            setProducts={setProducts}
            articles={articles}
            setArticles={setArticles}
            siteSettings={siteSettings}
            setSiteSettings={setSiteSettings}
            services={services}
            setServices={setServices}
            branches={branches}
            setBranches={setBranches}
            portfolio={portfolio}
            setPortfolio={setPortfolio}
            brands={brands}
            setBrands={setBrands}
            partners={partners}
            setPartners={setPartners}
            categories={categories}
            setCategories={setCategories}
            setCurrentPage={setCurrentPage}
          />
        );
      default:
        return (
          <Home
            setCurrentPage={setCurrentPage}
            setSelectedProduct={setSelectedProduct}
            products={products}
            siteSettings={{ ...siteSettings, brands, partners }}
            services={services}
            branches={branches}
          />
        );
    }
  };

  return (
    <div className="min-h-screen page-surface brand-pattern-subtle text-brand-gray-1 font-sans flex flex-col justify-between selection:bg-brand-red selection:text-white">
      
      {/* 1. INITIAL MOUNT BRAND LOADER */}
      {(isLoaderActive || isContentLoading) && (
        <div 
          className="fixed inset-0 bg-white z-9999 flex flex-col items-center justify-center gap-5 transition-opacity duration-300"
          id="global-loader"
        >
          <div className="w-14 h-14 border-4 border-brand-gray-4 border-t-brand-red rounded-full animate-spin"></div>
          <span className="font-display font-black text-xs text-brand-gray-2 uppercase tracking-[0.2em] animate-pulse">
            Memuat Geometri Jakarta...
          </span>
        </div>
      )}

      {/* 2. PERSISTENT FLOATING QUICK ACTIONS */}
      {currentPage !== 'admin' && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
          {showBackToTop && (
            <button
              onClick={scrollToTop}
              title="Kembali ke atas"
              className="w-11 h-11 bg-brand-red hover:bg-brand-red-hover text-white rounded-full flex items-center justify-center shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border border-brand-red-light focus:outline-none"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
          <a
            href="https://wa.me/6282262865676?text=Halo%20Geometri%20Jakarta,%20saya%20tertarik%20dengan%20layanan%20alat%20survey."
            target="_blank"
            rel="noreferrer"
            title="Hubungi via WhatsApp"
            className="w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border-2 border-white focus:outline-none"
          >
            <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.77-.724 2.018-1.413.247-.69.247-1.28.173-1.405-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.458h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </a>
        </div>
      )}

      {/* 3. CORE LAYOUT WRAPPERS */}
      <div>
        {currentPage !== 'admin' && <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />}
        <main className="w-full">
          {renderPage()}
        </main>
      </div>

      {currentPage !== 'admin' && <Footer setCurrentPage={setCurrentPage} siteSettings={siteSettings} services={services} />}
    </div>
  );
}

