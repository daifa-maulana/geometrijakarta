import {
  SiteSettings,
  ServiceDetail,
  Branch,
  Project,
  CategoryItem,
} from '../types';
import { BRANDS, PARTNERS, SERVICES, BRANCHES, PORTFOLIO } from '../data';

export const STORAGE_KEYS = {
  products: 'geometri_products',
  articles: 'geometri_articles',
  services: 'geometri_services',
  branches: 'geometri_branches',
  portfolio: 'geometri_portfolio',
  siteSettings: 'geometri_site_settings',
  categories: 'geometri_categories',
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
    headlineLine1: 'Geometri Jakarta',
    headlineLine2: '',
    tagline: '#TemanSurveyor Indonesia',
    description:
      'Geometri Jakarta siap melayani Anda di Jakarta & sekitarnya. Jual Alat Bergaransi · Sewa & Rental · Servis Tersertifikasi · Kalibrasi KAN · Jasa Mapping Udara.',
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
    bgSlides: [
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
        alt: 'Drone mapping udara',
        caption: '',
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
    whyTitle: 'Mengapa Pilih Geometri Jakarta (Cabang Jakarta)?',
    whySubtitle:
      'Kami hadir khusus di Jakarta sebagai mitra lapangan (#TemanSurveyor) yang paham kondisi geografis dan tantangan operasional di Jakarta & sekitarnya.',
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
      'Cabang kami di Jakarta siap menyuplai, servis kilat dan kalibrasi tuntas untuk instansi swasta lokal, perguruan tinggi, maupun instansi kedinasan di wilayah Jakarta.',
    ctaTitle: 'Butuh Penawaran Legal Resmi (Quotation)?',
    ctaSubtitle:
      'Hubungi Geometri Jakarta Cabang Jakarta untuk mendapatkan PDF penawaran dalam 15 menit.',
  },
  contact: {
    pageTitle: 'HUBUNGI JURU HUBUNG KAMI',
    pageSubtitle:
      'Tim sales dan teknisi kami siap merespons pertanyaan Anda secepat mungkin melalui WhatsApp, telepon, atau email resmi.',
    address: 'Jl. Mekar No.6, RT.8/RW.4, Tj. Bar., Kec. Jagakarsa, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12530',
    phone: '+62 851-8835-9992',
    email: 'geometrijakarta@gmail.com',
    website: 'https://geometrijakarta.com',
    whatsapp: '6285188359992',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.720273561501!2d106.8414306!3d-6.3004392!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69ed704d02690b%3A0x625726d8e84b0ae!2sGEOMETRI%20JAKARTA!5e0!3m2!1sid!2sid!4v1784603738063!5m2!1sid!2sid',
  },
  about: {
    pageTitle: 'TENTANG GEOMETRI JAKARTA — CABANG JAKARTA',
    pageSubtitle: '',
    companyDescription:
      'Geometri Indonesia adalah perusahaan yang bergerak di bidang survei dan pemetaan, berdiri sejak tahun 2019 di bawah naungan PT Geo Metri Indonesia. Sejak awal berdiri, kami berkomitmen untuk menyediakan solusi lengkap dalam perencanaan dan pelaksanaan survei dengan mengedepankan profesionalisme, ketepatan, dan efisiensi.\n\nDidukung oleh tim yang kompeten serta peralatan yang modern, Geometri Indonesia melayani berbagai kebutuhan survei, mulai dari penyediaan jasa survei dan pemetaan seperti survei terestris (ground survey), survei pengindraan jauh (remote sensing), hingga survei batimetri. Selain layanan jasa, kami juga melayani penyewaan, penjualan, pembelian, servis, dan kalibrasi alat-alat survei untuk mendukung kegiatan survei secara menyeluruh.\n\nDengan pengalaman dan dedikasi tinggi, kami siap menjadi mitra terpercaya bagi berbagai sektor yang membutuhkan layanan survei dan pemetaan di seluruh Indonesia.',
    vision:
      'Menjadikan PT GEO METRI INDONESIA sebagai perusahaan penyedia barang dan jasa di bidang pemetaan terbesar di Indonesia tahun 2030.',
    mission:
      'Memberikan value dan pelayanan terbaik, membentuk sistem untuk terciptanya sumber daya terbaik perusahaan, efektif dan efisien di berbagai kegiatan untuk mencapai keuntungan bersama.',
    timeline: [
      {
        year: '2019',
        title: 'Pendirian Cabang Jakarta',
        description:
          'Membuka operasional Cabang Jakarta sebagai distributor alat survey resmi dengan fokus pelayanan Jakarta dan sekitarnya.',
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
    pageTitle: 'SOLUSI SURVEY & GEOSPASIAL',
    pageSubtitle:
      'Dari penyediaan unit terjangkau, lab kalibrasi bersertifikasi hingga tim lapangan ahli survei batimetri dan kontur topografis.',
  },
  portfolioPage: {
    pageTitle: 'PORTOFOLIO PROYEK JASA PEMETAAN',
    pageSubtitle:
      'Kumpulan komitmen kerja nyata tim engineering & geodesi PT Geo Metri Indonesia dalam menyukseskan proyek infrastruktur bupati, BUMN, maupun industri swasta.',
  },
  brands: BRANDS.map(b => ({ ...b })),
  partners: PARTNERS.map(p => ({ ...p })),
  footer: {
    companyDescription: 'Cabang Jakarta — PT Geo Metri Indonesia melayani kebutuhan instrumen pemetaan orisinal, andal, dan bersertifikasi sejak 2019 untuk mendukung pembangunan infrastruktur di Jakarta.',
    services: [
      'Penjualan Alat Survey',
      'Sewa & Rental GPS/TS',
      'Servis Alat Presisi',
      'Sertifikasi Kalibrasi KAN',
      'Pemetaan Jasa Survey Udara',
    ],
    socialLinks: [
      { platform: 'YouTube', url: 'https://www.youtube.com/@geometrichannel', icon: 'Youtube' },
      { platform: 'Instagram', url: 'https://www.instagram.com/geometri.id/', icon: 'Instagram' },
      { platform: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61572071534432', icon: 'Facebook' },
      { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/geometri-indonesia/', icon: 'Linkedin' },
    ],
  },
  blogTags: [
    'AlatSurvey', 'Pemetaan', 'TotalStation', 'Topografi',
    'Geospasial', 'GPSGeodetik', 'SurveyorIndonesia', 'Survey',
    'RemoteSensing', 'UAV', 'Drone', 'GIS'
  ],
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
        (loaded.contact.mapEmbedUrl.includes('pb=') && !loaded.contact.mapEmbedUrl.includes('Geometri%20Jakarta') && !loaded.contact.mapEmbedUrl.includes('GEOMETRI%20JAKARTA')) ||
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

export const EMPTY_SITE_SETTINGS: SiteSettings = {
  hero: {
    headlineLine1: '',
    headlineLine2: '',
    tagline: '',
    description: '',
    slides: [],
    bgSlides: [],
  },
  home: {
    tickerItems: [],
    servicesTitle: '',
    servicesSubtitle: '',
    whyTitle: '',
    whySubtitle: '',
    advantages: [],
    metricsTitle: '',
    metricsSubtitle: '',
    metrics: [],
    brandsTitle: '',
    productsTitle: '',
    productsSubtitle: '',
    branchesTitle: '',
    branchesNote: '',
    ctaTitle: '',
    ctaSubtitle: '',
  },
  contact: {
    pageTitle: '',
    pageSubtitle: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    whatsapp: '',
    mapEmbedUrl: '',
  },
  about: {
    pageTitle: '',
    pageSubtitle: '',
    companyDescription: '',
    vision: '',
    mission: '',
    timeline: [],
  },
  servicesPage: {
    pageTitle: '',
    pageSubtitle: '',
  },
  portfolioPage: {
    pageTitle: '',
    pageSubtitle: '',
  },
  brands: [],
  partners: [],
  footer: {
    companyDescription: '',
    services: [],
    socialLinks: [],
  },
};
