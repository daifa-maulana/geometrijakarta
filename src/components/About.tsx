import React, { useState } from 'react';
import { MapPin, Building, Milestone, Check, Globe } from 'lucide-react';
import { Branch, SiteSettings } from '../types';

interface AboutProps {
  siteSettings: SiteSettings;
  branches: Branch[];
}

function BranchImage({ src, name, type = 'thumbnail' }: { src?: string; name: string; type?: 'thumbnail' | 'large' }) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    if (type === 'thumbnail') {
      return (
        <div className="w-16 h-16 rounded-md overflow-hidden bg-gradient-to-br from-brand-gray-5 to-brand-gray-4 shrink-0 shadow-xs border border-brand-gray-4/40 flex flex-col items-center justify-center p-1 relative text-center leading-none">
          <Building className="w-4 h-4 text-brand-red opacity-80 mb-0.5" />
          <span className="text-[7px] font-black tracking-tighter text-brand-black uppercase block max-w-full truncate">
            {name}
          </span>
        </div>
      );
    } else {
      return (
        <div className="w-full min-h-[200px] rounded-lg overflow-hidden border border-brand-gray-4 bg-gradient-to-br from-brand-gray-5 via-brand-gray-4 to-brand-gray-3/30 relative select-none flex flex-col items-center justify-center p-6 text-center shadow-inner">
          <div className="p-3 bg-brand-red-pale border border-brand-red-light rounded-full text-brand-red mb-2 shadow-xs">
            <Building className="w-6 h-6 animate-pulse" />
          </div>
          <p className="text-xs font-black tracking-widest text-[#111] uppercase">
            KANTOR GEOMETRI {name}
          </p>
          <p className="text-[9px] text-brand-gray-2 uppercase font-black tracking-wider mt-0.5">
            Layanan Kalibrasi & Penjualan Alat Survey
          </p>
          <div className="absolute top-3 left-3 bg-brand-black/75 backdrop-blur-xs text-white text-[9px] font-black tracking-widest uppercase px-2 py-1 rounded border border-white/10 shadow-sm">
            Fasilitas Geometri {name}
          </div>
        </div>
      );
    }
  }

  return (
    <div className={type === 'thumbnail' ? "w-16 h-16 rounded-md overflow-hidden bg-brand-gray-4 shrink-0 shadow-xs border border-brand-gray-4/40 relative" : "w-full rounded-lg overflow-hidden border border-brand-gray-4 bg-brand-gray-5 relative select-none"}>
      <img
        src={src}
        alt={`Geometri ${name}`}
        className="w-full object-contain max-h-[400px]"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
      />
      {type === 'large' && (
        <div className="absolute top-3 left-3 bg-brand-black/75 backdrop-blur-xs text-white text-[9px] font-black tracking-widest uppercase px-2 py-1 rounded border border-white/15">
          Fasilitas Geometri {name}
        </div>
      )}
    </div>
  );
}

export default function About({ siteSettings, branches }: AboutProps) {
  const { about } = siteSettings;
  const [regionFilter, setRegionFilter] = useState<string>('Semua');

  const baseRegions = ['Semua', 'Papua', 'DKI Jakarta', 'Jawa Barat', 'Jawa Timur', 'Jawa Tengah', 'DIY', 'Sumatera', 'Sulawesi', 'Kalimantan', 'Bali'];

  // Check if a branch region is already covered by a base region group
  const isCoveredByBaseRegion = (branchRegion: string) => {
    return baseRegions.some(reg => {
      if (reg === 'Semua') return false;
      if (reg === 'Sumatera') return branchRegion.includes('Sumatera') || branchRegion.includes('Riau');
      if (reg === 'Sulawesi') return branchRegion.includes('Sulawesi');
      if (reg === 'Kalimantan') return branchRegion.includes('Kalimantan');
      return branchRegion === reg;
    });
  };

  // Get all unique branch regions that are not covered by any base region group
  const extraRegions = Array.from(new Set(
    branches
      .map(b => b.region)
      .filter(reg => reg && !isCoveredByBaseRegion(reg))
  ));

  // Combine base regions and extra regions
  const regions = [...baseRegions, ...extraRegions];

  // Check if a region contains any branch
  const hasBranchesInRegion = (reg: string) => {
    return branches.some(b => {
      if (reg === 'Sumatera') {
        return b.region.includes('Sumatera') || b.region.includes('Riau');
      }
      if (reg === 'Sulawesi') {
        return b.region.includes('Sulawesi');
      }
      if (reg === 'Kalimantan') {
        return b.region.includes('Kalimantan');
      }
      return b.region === reg;
    });
  };

  // Only show region filters that actually have registered branches
  const availableRegions = regions.filter(reg => {
    if (reg === 'Semua') return true;
    return hasBranchesInRegion(reg);
  });

  const filteredBranches = branches.filter(b => {
    if (regionFilter === 'Semua') return true;
    if (regionFilter === 'Sumatera') {
      return b.region.includes('Sumatera') || b.region.includes('Riau');
    }
    if (regionFilter === 'Sulawesi') {
      return b.region.includes('Sulawesi');
    }
    if (regionFilter === 'Kalimantan') {
      return b.region.includes('Kalimantan');
    }
    return b.region === regionFilter;
  });

  return (
    <div className="w-full relative py-12 md:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active section-muted brand-pattern-subtle">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Head */}
        <div className="border-b border-brand-gray-4 pb-8 mb-12 text-center">
          <h1 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-none pt-4 uppercase">
            {about.pageTitle}
          </h1>
        </div>

        {/* Brand Core History Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20 text-left">
          
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-geometr text-2xl text-brand-black tracking-tight border-l-4 border-brand-red pl-4">
              Puncak Komitmen Sejak 2019
            </h2>
            <p className="text-sm text-brand-gray-1 leading-relaxed whitespace-pre-line">
              {about.companyDescription}
            </p>
            

          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-geometr text-xl text-brand-black uppercase tracking-wide">
              Visi & Misi
            </h3>
            
            <div className="space-y-3">
              <div className="bg-white border border-brand-gray-4 rounded-xl p-5 hover:border-brand-red transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-brand-red rounded-lg flex items-center justify-center">
                    <Milestone className="w-4 h-4 text-white" />
                  </div>
                  <strong className="text-sm font-bold text-brand-black uppercase tracking-wider">Visi</strong>
                </div>
                <p className="text-xs text-brand-gray-1 leading-relaxed pl-10">
                  {about.vision}
                </p>
              </div>

              <div className="bg-white border border-brand-gray-4 rounded-xl p-5 hover:border-brand-red transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-brand-red rounded-lg flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <strong className="text-sm font-bold text-brand-black uppercase tracking-wider">Misi</strong>
                </div>
                <p className="text-xs text-brand-gray-1 leading-relaxed pl-10">
                  {about.mission}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* BRANCH LOCATOR - CARD GRID DESIGN */}
        <section className="mb-20">
          
          <div className="max-w-2xl mx-auto mb-10 space-y-3 text-center">
            <h2 className="font-geometr text-2xl sm:text-3xl text-brand-black tracking-tight leading-none">
              Jaringan {branches.length} Kantor Cabang Resmi
            </h2>
            <p className="text-sm text-brand-gray-2 leading-relaxed">
              Kami bagian dari jaringan nasional PT Geo Metri Indonesia. Pilih cabang terdekat atau langsung kunjungi Cabang Jakarta sebagai kantor utama layanan kami di Jakarta.
            </p>
          </div>

          {/* Region Filter - Horizontal Scroll */}
          <div className="flex gap-3 overflow-x-auto pb-4 mb-8 no-scrollbar justify-start sm:justify-center">
            {availableRegions.map((reg) => (
              <button
                key={reg}
                onClick={() => setRegionFilter(reg)}
                className={`px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider rounded-full cursor-pointer whitespace-nowrap transition-all border-2 ${
                  regionFilter === reg
                    ? 'bg-brand-red border-brand-red text-white'
                    : 'bg-white border-brand-gray-4 text-brand-gray-1 hover:border-brand-red hover:text-brand-red'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          {/* Branch Grid - Cards with Action Buttons */}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
            {filteredBranches.map((br) => {
              const isHQ = br.isHQ;
              return (
                <div 
                  key={br.id}
                  className={`group rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-[0_20px_40px_-10px_rgba(220,38,38,0.2)] hover:-translate-y-2 flex flex-col items-center justify-center p-3.5 sm:p-6 relative bg-white/50 backdrop-blur-xl border border-white shadow-xl w-[calc(50%-6px)] sm:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] min-w-[130px] max-w-[280px] ${
                    isHQ ? 'ring-2 ring-brand-red/50 shadow-[0_0_30px_rgba(220,38,38,0.15)]' : ''
                  }`}
                >
                  {/* Glass highlight effect */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/40 via-white/0 to-white/20 pointer-events-none"></div>

                  {/* Logo Image */}
                  <div className="w-full h-16 sm:h-24 mb-2 sm:mb-4 relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-brand-red/10 blur-[20px] rounded-full scale-50 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700"></div>
                    
                    {br.image ? (
                      <img 
                        src={br.image} 
                        alt={br.name}
                        className="h-14 sm:h-20 w-auto object-contain relative z-10 transition-transform duration-700 group-hover:scale-110 drop-shadow-sm"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <MapPin className="w-6 h-6 sm:w-8 sm:h-8 text-brand-gray-3 relative z-10" />
                    )}
                  </div>
                  
                  {/* Branch Name */}
                  <span className="font-display font-black text-[12px] sm:text-[15px] text-brand-black mb-3 sm:mb-5 text-center line-clamp-1 relative z-10 tracking-wide">
                    {br.name.toLowerCase().includes('geometri') ? br.name : `Geometri ${br.name}`}
                  </span>

                  {/* Action Buttons - Frosted Pills */}
                  <div className="flex items-center gap-1.5 sm:gap-2.5 mt-auto relative z-10">
                    {br.phone && br.phone.trim() !== '' && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${br.phone.replace(/\D/g, '')}`, '_blank'); }}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/80 border border-brand-gray-4 flex items-center justify-center text-brand-black hover:bg-brand-red hover:border-brand-red hover:text-white hover:shadow-[0_0_15px_rgba(220,38,38,0.3)] hover:-translate-y-1 transition-all duration-300"
                        title="WhatsApp"
                      >
                        <svg className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                      </button>
                    )}
                    {br.address && br.address.trim() !== '' && (
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          const url = br.address.startsWith('http') ? br.address : `https://maps.google.com/?q=${encodeURIComponent(br.address)}`;
                          window.open(url, '_blank'); 
                        }}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/80 border border-brand-gray-4 flex items-center justify-center text-brand-black hover:bg-brand-red hover:border-brand-red hover:text-white hover:shadow-[0_0_15px_rgba(220,38,38,0.3)] hover:-translate-y-1 transition-all duration-300"
                        title="Maps"
                      >
                        <MapPin className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                      </button>
                    )}
                    {br.website && br.website.trim() !== '' && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); window.open(br.website, '_blank'); }}
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/80 border border-brand-gray-4 flex items-center justify-center text-brand-black hover:bg-brand-red hover:border-brand-red hover:text-white hover:shadow-[0_0_15px_rgba(220,38,38,0.3)] hover:-translate-y-1 transition-all duration-300"
                        title="Website"
                      >
                        <Globe className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBranches.length === 0 && (
            <div className="p-12 text-center bg-white border-2 border-dashed border-brand-gray-4 rounded-xl">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-brand-gray-5 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-brand-gray-3" />
              </div>
              <p className="text-sm font-semibold text-brand-gray-2">Belum ada cabang</p>
              <p className="text-xs text-brand-gray-3 mt-0.5">Tidak ada cabang terdaftar di filter wilayah ini.</p>
            </div>
          )}

        </section>

      </div>
    </div>
  );
}
