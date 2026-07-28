import React from 'react';
import { Mail, Phone, Globe, MapPin, CheckCircle } from 'lucide-react';
import { SiteSettings } from '../types';

interface ContactProps {
  siteSettings: SiteSettings;
}

export default function Contact({ siteSettings }: ContactProps) {
  const { contact } = siteSettings;

  return (
    <div className="w-full relative py-12 md:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active section-muted brand-pattern-subtle">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="border-b border-brand-gray-4 pb-8 mb-12 text-center space-y-4">
          <h1 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-none pt-4 uppercase">
            {contact.pageTitle}
          </h1>
          <p className="text-xs text-brand-gray-2 max-w-2xl leading-relaxed mx-auto">
            {contact.pageSubtitle}
          </p>
        </div>

        {/* Contact Split layout */}
        <div className="max-w-3xl mx-auto mb-16 text-left">
          
          {/* Physical Items */}
          <div className="space-y-6">
            <h2 className="font-display font-black text-xl text-brand-black uppercase tracking-wide">
              Kontak Utama Cabang Jakarta
            </h2>
            <p className="text-xs text-brand-gray-2 leading-relaxed">
              Anda dipersilakan berkunjung langsung guna melakukan uji coba unit (demo unit), menyerahkan registrasi instrumen untuk kalibrasi, maupun mencetak tagihan penawaran.
            </p>

            <div className="space-y-3.5 text-xs text-brand-gray-1">
              <a href={`https://maps.google.com/?q=${encodeURIComponent(contact.address)}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 card-elevated hover:bg-brand-red-pale/20 rounded-lg transition-colors cursor-pointer text-left">
                <div className="w-10 h-10 bg-brand-red text-white flex items-center justify-center rounded flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <strong className="text-brand-gray-2 block uppercase text-[10px] tracking-wide font-black">Alamat Cabang:</strong>
                  <span className="text-brand-black font-semibold">{contact.address}</span>
                </div>
              </a>

              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="flex items-center gap-4 p-4 card-elevated hover:bg-brand-red-pale/20 rounded-lg transition-colors cursor-pointer text-left">
                <div className="w-10 h-10 bg-brand-red text-white flex items-center justify-center rounded flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <strong className="text-brand-gray-2 block uppercase text-[10px] tracking-wide font-black">Layanan Hotline WA:</strong>
                  <span className="text-brand-black font-semibold">{contact.phone}</span>
                </div>
              </a>

              <a href={`mailto:${contact.email}`} className="flex items-center gap-4 p-4 card-elevated hover:bg-brand-red-pale/20 rounded-lg transition-colors cursor-pointer text-left">
                <div className="w-10 h-10 bg-brand-red text-white flex items-center justify-center rounded flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <strong className="text-brand-gray-2 block uppercase text-[10px] tracking-wide font-black">Surat Elektronik (Email):</strong>
                  <span className="text-brand-black font-semibold">{contact.email}</span>
                </div>
              </a>

              <a href={contact.website} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 card-elevated hover:bg-brand-red-pale/20 rounded-lg transition-colors cursor-pointer text-left">
                <div className="w-10 h-10 bg-brand-red text-white flex items-center justify-center rounded flex-shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <strong className="text-brand-gray-2 block uppercase text-[10px] tracking-wide font-black">Situs Web Utama:</strong>
                  <span className="text-brand-black font-semibold">{contact.website.replace(/^https?:\/\//, '')}</span>
                </div>
              </a>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-emerald-800 leading-relaxed flex gap-2.5 items-start">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>Tim kami berkantor secara fisik dari <strong>Senin sampai Sabtu (08:30 - 17:00 WIB)</strong>. Diluar jam kerja tersebut, sapaan chat WhatsApp Anda tetap ditangani oleh asisten siaga AI kustom kami.</span>
            </div>
          </div>

        </div>

        {/* 3. NATIVE INTEGRATION GOOGLE MAPS EMBED IFRAME */}
        <section className="space-y-4 text-left">
          <h3 className="font-geometr text-xl text-brand-black uppercase">
            Letak Koordinat Cabang Jakarta
          </h3>
          <p className="text-xs text-brand-gray-2 leading-relaxed">
            Peta referensi letak Jl. Mekar No.6, Tanjung Barat, Jagakarsa. Sesuai navigasi GPS maupun Google Maps Mobile, Anda dapat mengetik kata kunci penunjuk arah pencarian <strong>"GEOMETRI JAKARTA"</strong>.
          </p>

          <div className="border border-brand-gray-3 rounded-2xl overflow-hidden shadow-md">
            <iframe
              src={contact.mapEmbedUrl}
              width="100%"
              height="390"
              style={{ border: 0, display: 'block' }}
              allowFullScreen={true}
              loading="lazy"
              title="GEOMETRI JAKARTA - Jl. Mekar No.6, Jagakarsa, Jakarta Selatan"
            ></iframe>
          </div>
        </section>

      </div>
    </div>
  );
}
