import {
  SiteSettings,
  ServiceDetail,
  Branch,
  Project,
  CategoryItem,
} from '../types';
import { BRANDS, PARTNERS, SERVICES, BRANCHES, PORTFOLIO } from '../data';

export const STORAGE_KEYS = {
  products: 'geometri_jakarta_products',
  articles: 'geometri_jakarta_articles',
  services: 'geometri_jakarta_services',
  branches: 'geometri_jakarta_branches',
  portfolio: 'geometri_jakarta_portfolio',
  siteSettings: 'geometri_jakarta_site_settings',
  categories: 'geometri_jakarta_categories',
} as const;

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  // Product Categories
  { id: 'cat-p1', name: 'Total Station', type: 'product' },
  { id: 'cat-p2', name: 'GPS / GNSS', type: 'product' },
  { id: 'cat-p3', name: 'Theodolite', type: 'product' },
  { id: 'cat-p4', name: 'Drone', type: 'product' },
  { id: 'cat-p5', name: 'Waterpass', type: 'product' },
  { id: 'cat-p6', name: 'Aksesoris', type: 'product' },
  
  // Blog Categories
  { id: 'cat-b1', name: 'Teknologi', type: 'blog' },
  { id: 'cat-b2', name: 'Tips', type: 'blog' },
  { id: 'cat-b3', name: 'Edukasi', type: 'blog' },
  { id: 'cat-b4', name: 'Produk', type: 'blog' },
  
  // Project Categories
  { id: 'cat-proj1', name: 'Pengukuran Topografis', type: 'project' },
  { id: 'cat-proj2', name: 'Pemetaan Drone UAV', type: 'project' },
  { id: 'cat-proj3', name: 'Hidrografi & Batimetri', type: 'project' },
  { id: 'cat-proj4', name: 'Konstruksi & Sipil Presisi', type: 'project' }
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  hero: {
    headlineLine1: 'Solusi Alat Survey',
    headlineLine2: 'Terpercaya Indonesia',
    tagline: '#TemanSurveyor Indonesia',
    description:
      'Geometri Jakarta hadir untuk memenuhi kebutuhan survey profesional. Jual Alat Bergaransi · Sewa & Rental · Servis Tersertifikasi · Kalibrasi KAN · Jasa Mapping Udara.',
    slides: [
      {
        id: 1,
        src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80',
        alt: 'Surveyors di lapangan konstruksi',
        caption: 'Layanan Jasa Pengukuran Lapangan',
      },
      {
        id: 2,
        src: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&q=80',
        alt: 'Total Station profesional',
        caption: 'Total Station Bergaransi Resmi',
      },
      {
        id: 3,
        src: 'https://images.unsplash.com/photo-1580828343064-fde4fc206bc6?w=1200&q=80',
        alt: 'GPS RTK Geodetis',
        caption: 'GPS / GNSS RTK Presisi Tinggi',
      },
      {
        id: 4,
        src: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=1200&q=80',
        alt: 'Drone mapping udara',
        caption: 'Drone Mapping & Fotogrametri',
      },
      {
        id: 5,
        src: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1200&q=80',
        alt: 'Pengukuran presisi di lapangan',
        caption: 'Kalibrasi Standar KAN Terakreditasi',
      },
    ],
  },
  home: {
    tickerItems: [
      'Total Station',
      'GPS Geodetis RTK',
      'Digital Theodolite',
      'Penyewaan Alat',
      'Servis Resmi',
      'Laboratorium Kalibrasi',
      'Automatic Level',
      'Drone Mapping',
      'Tim Jasa Pemetaan',
    ],
    servicesTitle: 'Layanan Penilaian Presisi Tinggi',
    servicesSubtitle:
      'Kami mendukung penuh operasional konstruksi dan survei kadastral Anda di mana pun di Indonesia dengan komitmen efisiensi tingkat tinggi.',
    whyTitle: 'Mengapa Pilih Geometri Jakarta?',
    whySubtitle:
      'Kami hadir sebagai mitra lapangan (#TemanSurveyor) yang paham kebutuhan teknis dan tantangan operasional di Jakarta & sekitarnya.',
    advantages: [
      {
        title: 'Jaminan Alat Orisinal Bergaransi',
        description:
          'Setiap modul alat (Total Station/GPS RTK) yang kami distribusikan disertai dengan nomor serial terverifikasi dan garansi resmi pabrikan selama 12 bulan penuh.',
      },
      {
        title: 'Uji Kalibrasi & Laboratorium Kolimasi Standar KAN',
        description:
          'Kami memiliki fasilitas laboratorium uji internal dengan alat berskala mikrometer. Setiap hasil kalibrasi sah untuk konsultan pengawas dan dokumen tender.',
      },
      {
        title: 'Dukungan Pelatihan Juru Ukur Pemula',
        description:
          'Setiap pembelian unit alat di Jakarta menyertakan kelas bimbingan pengoperasian (free training) hingga surveyor Anda mahir merekam koordinat pertama di lapangan.',
      },
    ],
    metricsTitle: 'Angka Kepatuhan & Jangkauan',
    metricsSubtitle:
      'Audit kualitas komprehensif Geometri Indonesia berskala nasional',
    metrics: [
      {
        value: '99.7%',
        description:
          'Akurasi Presisi Alat Terjaga berdasarkan data kalibrasi tahunan klien kami.',
        highlighted: true,
      },
      {
        value: '1.200+',
        description:
          'Sertifikat Kalibrasi Terbit untuk Total Station & Waterpass per tahun secara legal.',
      },
      {
        value: '15+',
        description:
          'Tahun Pengalaman Kolektif tim teknisi bersertifikasi brand Leica & Topcon Jepang.',
        highlighted: true,
      },
    ],
    brandsTitle: 'Distributor & Vendor Resmi Global',
    productsTitle: 'Instrumen Terlaris Minggu Ini',
    productsSubtitle:
      'Peralatan penunjang pengukuran tanah yang paling dominan dioperasikan di lokasi konstruksi Jakarta & sekitarnya.',
    branchesTitle: 'Geometri Jakarta & Jaringan Nasional Kami',
    branchesNote:
      'Geometri Jakarta siap menyuplai, servis kilat dan kalibrasi tuntas untuk instansi swasta, perguruan tinggi, maupun instansi kedinasan di wilayah Jakarta & DKI Jakarta.',
    ctaTitle: 'Butuh Penawaran Legal Resmi (Quotation)?',
    ctaSubtitle:
      'Hubungi Geometri Jakarta untuk mendapatkan PDF penawaran dalam 15 menit.',
  },
  contact: {
    pageTitle: 'Hubungi Juru Hubung Kami',
    pageSubtitle:
      'Tim sales dan teknisi kami siap merespons pertanyaan Anda secepat mungkin melalui WhatsApp, telepon, atau email resmi.',
    address: 'Kawasan Bisnis Kelapa Gading Raya, Jakarta Utara',
    phone: '+62 822-6286-5676',
    email: 'geometrijakarta@gmail.com',
    website: 'https://geometrijakarta.com',
    whatsapp: '6282262865676',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Kawasan%20Bisnis%20Kelapa%20Gading%20Raya,%20Jakarta%20Utara&t=&z=17&ie=UTF8&iwloc=&output=embed',
  },
  about: {
    pageTitle: 'Tentang Geometri Jakarta',
    pageSubtitle:
      'Kami bagian dari jaringan nasional PT Geo Metri Indonesia, hadir melayani Jakarta dan seluruh wilayah DKI Jakarta sejak 2019.',
    companyDescription:
      'PT Geo Metri Indonesia — Geometri Jakarta beroperasi sejak 2019 sebagai pusat distribusi alat survey orisinal di wilayah Jakarta. Kami melayani penjualan, sewa, servis, kalibrasi, dan jasa pemetaan untuk instansi pemerintah, BUMN, kontraktor, dan perguruan tinggi di wilayah DKI Jakarta.',
    vision:
      'Menjadi mitra geospasial terdepan di Indonesia yang menghadirkan solusi pengukuran presisi, terjangkau, dan terpercaya bagi setiap juru ukur.',
    mission:
      'Mendistribusikan instrumen survey berkualitas internasional, menyediakan layanan kalibrasi bersertifikat, serta mendampingi surveyor Indonesia melalui pelatihan dan dukungan teknis berkelanjutan.',
    timeline: [
      {
        year: '2019',
        title: 'Pendirian Geometri Jakarta',
        description:
          'Membuka operasional Geometri Jakarta sebagai distributor alat survey resmi dengan fokus pelayanan Jakarta dan DKI Jakarta.',
      },
      {
        year: '2021',
        title: 'Ekspansi Jaringan Nasional',
        description:
          'Membuka cabang di kota-kota strategis untuk mendekatkan layanan ke pelanggan di seluruh Indonesia.',
      },
      {
        year: '2024',
        title: 'Laboratorium Kalibrasi & Jasa Pemetaan',
        description:
          'Meluncurkan fasilitas kalibrasi internal dan tim jasa pemetaan drone & topografi profesional.',
      },
    ],
  },
  servicesPage: {
    pageTitle: 'Solusi Survey & Geospasial',
    pageSubtitle:
      'Dari penyediaan unit terjangkau, lab kalibrasi bersertifikasi hingga tim lapangan ahli survei batimetri dan kontur topografis.',
  },
  portfolioPage: {
    pageTitle: 'Portofolio Proyek Jasa Pemetaan',
    pageSubtitle:
      'Kumpulan komitmen kerja nyata tim engineering & geodesi PT Geo Metri Indonesia dalam menyukseskan proyek infrastruktur bupati, BUMN, maupun industri swasta.',
  },
  brands: BRANDS.map(b => ({ ...b })),
  partners: PARTNERS.map(p => ({ ...p })),
  footer: {
    companyDescription: 'Geometri Jakarta — PT Geo Metri Indonesia melayani kebutuhan instrumen pemetaan orisinal, andal, dan bersertifikasi sejak 2019 untuk mendukung pembangunan infrastruktur di DKI Jakarta.',
    services: [
      'Penjualan Alat Survey',
      'Sewa & Rental GPS/TS',
      'Servis Alat Presisi',
      'Sertifikasi Kalibrasi KAN',
      'Pemetaan Jasa Survey Udara',
    ],
    socialLinks: [
      { platform: 'YouTube', url: 'https://www.youtube.com/@geometrichannel', icon: 'Youtube' },
      { platform: 'Instagram', url: 'https://www.instagram.com/geometri_jakarta/', icon: 'Instagram' },
      { platform: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61572071534432', icon: 'Facebook' },
      { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/geometri-indonesia/', icon: 'Linkedin' },
    ],
  },
};

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function loadSiteSettings(): SiteSettings {
  const loaded = loadFromStorage<SiteSettings>(STORAGE_KEYS.siteSettings, DEFAULT_SITE_SETTINGS);
  let updated = false;
  if (loaded && loaded.contact) {
    if (loaded.contact.website && loaded.contact.website.includes('geo-metri.com')) {
      loaded.contact.website = DEFAULT_SITE_SETTINGS.contact.website;
      updated = true;
    }
    if (loaded.contact.mapEmbedUrl) {
      const needsUpdate = 
        (loaded.contact.mapEmbedUrl.includes('pb=') && !loaded.contact.mapEmbedUrl.includes('Geometri%20Jakarta')) ||
        loaded.contact.mapEmbedUrl.includes('maps?q=-2.592186');
      if (needsUpdate) {
        loaded.contact.mapEmbedUrl = DEFAULT_SITE_SETTINGS.contact.mapEmbedUrl;
        updated = true;
      }
    }
  }
  if (updated) {
    saveToStorage(STORAGE_KEYS.siteSettings, loaded);
  }
  return loaded;
}

export function loadServices(): ServiceDetail[] {
  return loadFromStorage(STORAGE_KEYS.services, SERVICES);
}

export function loadBranches(): Branch[] {
  return loadFromStorage(STORAGE_KEYS.branches, BRANCHES);
}

export function loadPortfolio(): Project[] {
  return loadFromStorage(STORAGE_KEYS.portfolio, PORTFOLIO);
}

export function resetAllContent(): void {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}
