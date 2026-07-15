
import React from 'react';
import { Mail, Phone, Globe, MapPin, Youtube, Instagram, Facebook, Linkedin } from 'lucide-react';
const brandLogoLight = '/web logo jakarta white.png';
import { SiteSettings, ServiceDetail } from '../types';

interface FooterProps {
  setCurrentPage: (page: string) => void;
  siteSettings: SiteSettings;
  services?: ServiceDetail[];
}

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  Youtube: <Youtube className="w-4.5 h-4.5" />,
  Instagram: <Instagram className="w-4.5 h-4.5" />,
  Facebook: <Facebook className="w-4.5 h-4.5" />,
  Linkedin: <Linkedin className="w-4.5 h-4.5" />,
  Whatsapp: (
    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.77-.724 2.018-1.413.247-.69.247-1.28.173-1.405-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.458h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  ),
  Tiktok: (
    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.97 1.22 2.37 2.05 3.94 2.32v3.86c-1.78-.02-3.53-.74-4.82-1.98-.28-.27-.54-.57-.77-.89v7.91c.07 2.24-.72 4.42-2.25 6.06-1.52 1.64-3.66 2.58-5.91 2.6-2.21.03-4.37-.8-5.96-2.33-1.6-1.53-2.52-3.67-2.56-5.89-.04-2.22.8-4.38 2.33-5.97 1.53-1.6 3.67-2.53 5.89-2.56.45-.01.9.03 1.35.1v3.84c-.45-.13-.92-.19-1.39-.18-1.21.02-2.37.54-3.19 1.45-.82.91-1.24 2.13-1.17 3.35.07 1.22.66 2.34 1.63 3.09.97.75 2.22.95 3.37.55 1.15-.4 2.02-1.32 2.36-2.48.11-.41.17-.83.17-1.26V.02z" />
    </svg>
  ),
  Twitter: (
    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
};

export default function Footer({ setCurrentPage, siteSettings, services }: FooterProps) {
  const handleNavClick = (id: string) => {
    setCurrentPage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();
  const contact = siteSettings?.contact;
  const footer = siteSettings?.footer;

  const servicesList = services && services.length > 0
    ? services.map(s => s.title)
    : (footer?.services ?? []);

  return (
    <footer 
      className="text-white border-t-4 border-brand-red pt-16 pb-8 relative overflow-hidden"
      style={{
        backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25)), url(/img/bg-hero.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Decorative top glow line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      {/* Narrow content container to keep it clean and focused */}
      <div className="max-w-5xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Column 1: Logo & Address */}
          <div className="flex flex-col items-start gap-4">
            <img
              src={brandLogoLight}
              alt="Geometri Jakarta"
              className="h-11 w-auto object-contain"
            />
            <div className="text-sm text-white/80 space-y-2 leading-relaxed font-normal">
              <p>{contact?.address}</p>
              <p>
                <strong className="text-white">Phone:</strong>{' '}
                <a href={`tel:${contact?.phone}`} className="hover:underline hover:text-white transition-colors">
                  {contact?.phone}
                </a>
              </p>
              <p>
                <strong className="text-white">Email:</strong>{' '}
                <a href={`mailto:${contact?.email}`} className="hover:underline hover:text-white transition-colors">
                  {contact?.email}
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Useful Links */}
          <div>
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-white border-l-2 border-white pl-3 mb-6">
              Navigasi Site
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <button onClick={() => handleNavClick('home')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left">
                  Beranda Utama
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('about')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left">
                  Profil & Cabang
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('service')} className="hover:underline hover:text-white transition-colors pointer-events-auto cursor-pointer text-left">
                  Layanan Survey
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('product')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left">
                  Katalog Alat Survey
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('portfolio')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left">
                  Portofolio Kerja
                </button>
              </li>
              <li>
                <button onClick={() => handleNavClick('blog')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left">
                  Blog & Edukasi
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-white border-l-2 border-white pl-3 mb-6">
              Layanan Utama
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              {servicesList.map((svc, i) => (
                <li key={i}>
                  <button onClick={() => handleNavClick('service')} className="hover:underline hover:text-white transition-colors cursor-pointer text-left font-normal">
                    {svc}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Social Media Icons */}
          <div>
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-white border-l-2 border-white pl-3 mb-6">
              Media Sosial
            </h3>
            <div className="flex items-center gap-2.5">
              {(footer?.socialLinks ?? []).map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 border border-white/20 hover:border-white hover:bg-white/10 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-all duration-200"
                  title={link.platform}
                >
                  {SOCIAL_ICONS[link.icon] || <Globe className="w-4.5 h-4.5" />}
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Separator row */}
        <div className="border-t border-white/10 pt-8 text-center text-xs text-white/60">
          <p>
            &copy; {currentYear !== 2026 ? `2019 - ${currentYear}` : '2019 - 2026'} <strong className="text-white font-black">PT Geo Metri Indonesia</strong>. All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
