import { ARTICLES, BRANCHES, PORTFOLIO, PRODUCTS, SERVICES } from '../data';
import { Article, BrandItem, Branch, Partner, Product, Project, ServiceDetail, SiteSettings, CategoryItem } from '../types';
import { DEFAULT_SITE_SETTINGS, DEFAULT_CATEGORIES } from './siteContent';
import { isSupabaseConfigured, supabase } from './supabase';

type ContentKey =
  | 'products'
  | 'articles'
  | 'siteSettings'
  | 'services'
  | 'branches'
  | 'portfolio'
  | 'brands'
  | 'partners'
  | 'categories';

interface ContentBundle {
  products: Product[];
  articles: Article[];
  siteSettings: SiteSettings;
  services: ServiceDetail[];
  branches: Branch[];
  portfolio: Project[];
  brands: BrandItem[];
  partners: Partner[];
  categories: CategoryItem[];
}

export interface VisitorPoint {
  date: string;
  count: number;
}

const DEFAULT_CONTENT: ContentBundle = {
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

function getDefaultContent(): ContentBundle {
  return {
    products: structuredClone(DEFAULT_CONTENT.products),
    articles: structuredClone(DEFAULT_CONTENT.articles),
    siteSettings: structuredClone(DEFAULT_CONTENT.siteSettings),
    services: structuredClone(DEFAULT_CONTENT.services),
    branches: structuredClone(DEFAULT_CONTENT.branches),
    portfolio: structuredClone(DEFAULT_CONTENT.portfolio),
    brands: structuredClone(DEFAULT_CONTENT.brands),
    partners: structuredClone(DEFAULT_CONTENT.partners),
    categories: structuredClone(DEFAULT_CONTENT.categories),
  };
}

async function upsertContentRecord<T>(key: ContentKey, payload: T): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from('site_content')
    .upsert({ key, payload }, { onConflict: 'key' });

  if (error) {
    throw error;
  }
}

// Detects if stored siteSettings still contains stale contact data
function isStaleContactData(loaded: Partial<SiteSettings> | undefined | null): boolean {
  if (!loaded?.contact) return false;
  const c = loaded.contact as { phone?: string; email?: string; whatsapp?: string; website?: string; mapEmbedUrl?: string };
  const STALE_PHONE_FRAGMENTS = ['6282262865676', '62822-6286', 'Bandung', 'bandung', '40275', '6281315124895', '813-1512-4895'];
  const STALE_EMAIL_FRAGMENTS = ['geometriindonesia@', 'geometribandung@'];
  const STALE_WEBSITE_FRAGMENTS = ['geo-metri.com'];
  const phone = (c.phone ?? '') + (c.whatsapp ?? '');
  const email = c.email ?? '';
  const website = c.website ?? '';
  const mapEmbedUrl = c.mapEmbedUrl ?? '';

  // Stale if it uses the old maps coordinates or doesn't have the official place name embedded
  const isStaleMap = mapEmbedUrl.includes('pb=') && !mapEmbedUrl.includes('Geometri%20Jakarta') && !mapEmbedUrl.includes('GEOMETRI%20JAKARTA');
  const isStaleOldQueryMap = mapEmbedUrl.includes('maps?q=-2.592186');

  return (
    STALE_PHONE_FRAGMENTS.some((f) => phone.includes(f)) ||
    STALE_EMAIL_FRAGMENTS.some((f) => email.includes(f)) ||
    STALE_WEBSITE_FRAGMENTS.some((f) => website.includes(f)) ||
    isStaleMap ||
    isStaleOldQueryMap
  );
}

function mergeSiteSettings(loaded: Partial<SiteSettings> | undefined | null, fallback: SiteSettings): SiteSettings {
  if (!loaded) return fallback;
  // If Supabase still has stale Bandung contact, force fallback (Jakarta) contact data
  const contactData = isStaleContactData(loaded) ? fallback.contact : { ...fallback.contact, ...loaded.contact };
  return {
    hero: {
      headlineLine1: loaded.hero?.headlineLine1 || fallback.hero.headlineLine1,
      headlineLine2: loaded.hero?.headlineLine2 || fallback.hero.headlineLine2,
      tagline: loaded.hero?.tagline || fallback.hero.tagline,
      description: loaded.hero?.description || fallback.hero.description,
      slides: loaded.hero?.slides && loaded.hero.slides.length > 0 ? loaded.hero.slides : fallback.hero.slides,
      bgSlides: loaded.hero?.bgSlides && loaded.hero.bgSlides.length > 0 ? loaded.hero.bgSlides : fallback.hero.bgSlides,
    },
    home: { ...fallback.home, ...loaded.home },
    contact: contactData,
    about: {
      pageTitle: loaded.about?.pageTitle || fallback.about.pageTitle,
      pageSubtitle: loaded.about?.pageSubtitle || fallback.about.pageSubtitle,
      companyDescription: loaded.about?.companyDescription || fallback.about.companyDescription,
      vision: loaded.about?.vision || fallback.about.vision,
      mission: loaded.about?.mission || fallback.about.mission,
      timeline: loaded.about?.timeline && loaded.about.timeline.length > 0 ? loaded.about.timeline : fallback.about.timeline,
    },
    servicesPage: { ...fallback.servicesPage, ...loaded.servicesPage },
    portfolioPage: { ...fallback.portfolioPage, ...loaded.portfolioPage },
    brands: loaded.brands ?? fallback.brands,
    partners: loaded.partners ?? fallback.partners,
    footer: isStaleContactData(loaded) ? fallback.footer : (loaded.footer ?? fallback.footer),
  };
}

export async function loadAllContent(): Promise<ContentBundle> {
  const fallback = getDefaultContent();

  if (!isSupabaseConfigured || !supabase) {
    console.info('Supabase not configured, using default content');
    return fallback;
  }

  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('key,payload')
      .in('key', ['products', 'articles', 'siteSettings', 'services', 'branches', 'portfolio', 'brands', 'partners', 'categories']);

    if (error) {
      console.error('Failed to load content from Supabase:', error.message);
      return fallback;
    }

    const lookup = new Map((data ?? []).map((row) => [row.key as ContentKey, row.payload]));

    // Check if siteSettings in Supabase has stale/Bandung contact data — override with Jakarta defaults.
    // The reseed write to Supabase may fail if the user is not authenticated (RLS), which is fine —
    // the correct local defaults will still be used for display. After admin login + "Reset Bawaan",
    // Supabase will be permanently updated.
    const rawSiteSettings = lookup.get('siteSettings') as Partial<SiteSettings> | undefined;
    if (isStaleContactData(rawSiteSettings)) {
      console.info('[Geometri] Stale Bandung contact detected — using Jakarta defaults. Login as admin and click "Reset Bawaan" to permanently sync Supabase.');
      // Always override the lookup so correct defaults are used for rendering
      lookup.set('siteSettings', fallback.siteSettings as unknown as Record<string, unknown>);
      // Attempt reseed silently — will succeed only if user is authenticated (admin)
      upsertContentRecord('siteSettings', fallback.siteSettings).catch(() => {
        // RLS may block unauthenticated writes — this is expected. Admin login will fix permanently.
      });
    }

    const merged: ContentBundle = {
      products: (lookup.get('products') as Product[]) ?? fallback.products,
      articles: (lookup.get('articles') as Article[]) ?? fallback.articles,
      siteSettings: mergeSiteSettings(lookup.get('siteSettings') as Partial<SiteSettings> | undefined, fallback.siteSettings),
      services: (lookup.get('services') as ServiceDetail[]) ?? fallback.services,
      branches: (lookup.get('branches') as Branch[]) ?? fallback.branches,
      portfolio: (lookup.get('portfolio') as Project[]) ?? fallback.portfolio,
      brands: (lookup.get('brands') as BrandItem[]) ?? fallback.brands,
      partners: (lookup.get('partners') as Partner[]) ?? fallback.partners,
      categories: (lookup.get('categories') as CategoryItem[]) ?? fallback.categories,
    };

    const missingKeys = (['products', 'articles', 'siteSettings', 'services', 'branches', 'portfolio', 'brands', 'partners', 'categories'] as ContentKey[])
      .filter((key) => !lookup.has(key));

    if (missingKeys.length > 0) {
      await Promise.all(
        missingKeys.map((key) => upsertContentRecord(key, merged[key as keyof ContentBundle]))
      );
    }

    return merged;
  } catch (error) {
    console.error('Unexpected error loading content:', error);
    return fallback;
  }
}

/**
 * Force-reseed ALL content to the current default values.
 * Use this from Admin panel to push latest defaults to Supabase.
 */
export async function forceReseedToDefault(): Promise<ContentBundle> {
  return resetAllContentToDefault();
}

export async function saveProducts(products: Product[]): Promise<void> {
  await upsertContentRecord('products', products);
}

export async function saveArticles(articles: Article[]): Promise<void> {
  await upsertContentRecord('articles', articles);
}

export async function saveSiteSettings(siteSettings: SiteSettings): Promise<void> {
  await upsertContentRecord('siteSettings', siteSettings);
}

export async function saveServices(services: ServiceDetail[]): Promise<void> {
  await upsertContentRecord('services', services);
}

export async function saveBranches(branches: Branch[]): Promise<void> {
  await upsertContentRecord('branches', branches);
}

export async function saveBrandsData(brands: BrandItem[]): Promise<void> {
  await upsertContentRecord('brands', brands);
}

export async function savePartnersData(partners: Partner[]): Promise<void> {
  await upsertContentRecord('partners', partners);
}

export async function savePortfolio(portfolio: Project[]): Promise<void> {
  await upsertContentRecord('portfolio', portfolio);
}

export async function saveCategories(categories: CategoryItem[]): Promise<void> {
  await upsertContentRecord('categories', categories);
}

export async function resetAllContentToDefault(): Promise<ContentBundle> {
  const defaults = getDefaultContent();

  await Promise.all([
    saveProducts(defaults.products),
    saveArticles(defaults.articles),
    saveSiteSettings(defaults.siteSettings),
    saveServices(defaults.services),
    saveBranches(defaults.branches),
    savePortfolio(defaults.portfolio),
    saveBrandsData(defaults.brands),
    savePartnersData(defaults.partners),
    saveCategories(defaults.categories),
  ]);

  return defaults;
}

export async function trackPageVisit(page: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from('page_views')
    .insert({ page, viewed_at: new Date().toISOString() });

  if (error) {
    console.error('Failed to track page visit:', error.message);
  }
}

// Helper function to bypass Supabase REST API 1000-row response limit using range pagination
async function fetchAllPageViewsSince(startISO: string): Promise<{ viewed_at: string }[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const results: { viewed_at: string }[] = [];
  const pageSize = 1000;
  let page = 0;
  let hasMore = true;

  while (hasMore) {
    const from = page * pageSize;
    const to = from + pageSize - 1;

    const { data, error } = await supabase
      .from('page_views')
      .select('viewed_at')
      .gte('viewed_at', startISO)
      .range(from, to);

    if (error || !data || data.length === 0) {
      hasMore = false;
    } else {
      results.push(...data);
      if (data.length < pageSize) {
        hasMore = false;
      } else {
        page++;
      }
    }
  }

  return results;
}

export async function getVisitorSeries(days = 7): Promise<VisitorPoint[]> {
  // Build the full date axis using local time (WIB)
  const toLocalDateStr = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);

  // Initialize all points with count 0
  const points: VisitorPoint[] = Array.from({ length: days }, (_, index) => {
    const d = new Date(start);
    d.setDate(start.getDate() + index);
    return { date: toLocalDateStr(d), count: 0 };
  });

  if (!isSupabaseConfigured || !supabase) {
    return points;
  }

  // Try RPC first for fast database-level aggregation
  const { data, error } = await supabase.rpc('get_visitor_series', { days_back: days });

  if (!error && data) {
    for (const row of data ?? []) {
      const point = points.find((item) => item.date === row.visit_date);
      if (point) {
        point.count = Number(row.visit_count);
      }
    }
    return points;
  }

  // Fallback: Paginated query without 1000-row limit
  const startISO = new Date(start).toISOString();
  const rawData = await fetchAllPageViewsSince(startISO);

  for (const row of rawData) {
    const localDate = new Date(row.viewed_at);
    const key = toLocalDateStr(localDate);
    const point = points.find((item) => item.date === key);
    if (point) point.count += 1;
  }

  return points;
}

export interface VisitorAnalyticsPoint {
  label: string;
  date: string;
  count: number;
}

export interface VisitorAnalyticsResult {
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly';
  points: VisitorAnalyticsPoint[];
  totalVisitors: number;
  peakCount: number;
  peakLabel: string;
  avgCount: number;
}

export async function getVisitorAnalytics(
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'daily'
): Promise<VisitorAnalyticsResult> {
  const today = new Date();

  if (timeframe === 'daily') {
    // 7 Days
    const rawPoints = await getVisitorSeries(7);
    const points: VisitorAnalyticsPoint[] = rawPoints.map((p) => {
      const d = new Date(p.date);
      const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
      return { label, date: p.date, count: p.count };
    });

    const totalVisitors = points.reduce((acc, p) => acc + p.count, 0);
    const peakObj = points.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), points[0] || { label: '-', count: 0 });
    const avgCount = Math.round(totalVisitors / (points.length || 1));

    return {
      timeframe,
      points,
      totalVisitors,
      peakCount: peakObj.count,
      peakLabel: peakObj.label,
      avgCount,
    };
  }

  if (timeframe === 'weekly') {
    // 28 Days (4 Weeks)
    const rawPoints = await getVisitorSeries(28);
    const weeks: VisitorAnalyticsPoint[] = [
      { label: 'Minggu 1', date: 'Mkt 1', count: 0 },
      { label: 'Minggu 2', date: 'Mkt 2', count: 0 },
      { label: 'Minggu 3', date: 'Mkt 3', count: 0 },
      { label: 'Minggu 4', date: 'Mkt 4', count: 0 },
    ];

    rawPoints.forEach((p, index) => {
      const weekIdx = Math.min(3, Math.floor(index / 7));
      weeks[weekIdx].count += p.count;
    });

    const totalVisitors = weeks.reduce((acc, p) => acc + p.count, 0);
    const peakObj = weeks.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), weeks[0] || { label: '-', count: 0 });
    const avgCount = Math.round(totalVisitors / weeks.length);

    return {
      timeframe,
      points: weeks,
      totalVisitors,
      peakCount: peakObj.count,
      peakLabel: peakObj.label,
      avgCount,
    };
  }

  if (timeframe === 'monthly') {
    // 12 Months - Fetch ALL views without 1000 cap
    const months: VisitorAnalyticsPoint[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
      const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({ label, date: yearMonth, count: 0 });
    }

    const startISO = new Date(today.getFullYear(), today.getMonth() - 11, 1).toISOString();
    const rawData = await fetchAllPageViewsSince(startISO);

    for (const row of rawData) {
      const localDate = new Date(row.viewed_at);
      const yearMonth = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}`;
      const match = months.find((m) => m.date === yearMonth);
      if (match) match.count += 1;
    }

    const totalVisitors = months.reduce((acc, p) => acc + p.count, 0);
    const peakObj = months.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), months[0] || { label: '-', count: 0 });
    const avgCount = Math.round(totalVisitors / months.length);

    return {
      timeframe,
      points: months,
      totalVisitors,
      peakCount: peakObj.count,
      peakLabel: peakObj.label,
      avgCount,
    };
  }

  // Yearly (5 Years) - Fetch ALL views without 1000 cap
  const years: VisitorAnalyticsPoint[] = [];
  const currentYear = today.getFullYear();
  for (let i = 4; i >= 0; i--) {
    const yr = currentYear - i;
    years.push({ label: String(yr), date: String(yr), count: 0 });
  }

  const startISO = new Date(currentYear - 4, 0, 1).toISOString();
  const rawData = await fetchAllPageViewsSince(startISO);

  for (const row of rawData) {
    const localDate = new Date(row.viewed_at);
    const yr = String(localDate.getFullYear());
    const match = years.find((y) => y.date === yr);
    if (match) match.count += 1;
  }

  const totalVisitors = years.reduce((acc, p) => acc + p.count, 0);
  const peakObj = years.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), years[0] || { label: '-', count: 0 });
  const avgCount = Math.round(totalVisitors / years.length);

  return {
    timeframe,
    points: years,
    totalVisitors,
    peakCount: peakObj.count,
    peakLabel: peakObj.label,
    avgCount,
  };
}
