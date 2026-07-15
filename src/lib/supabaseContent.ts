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
  const STALE_PHONE_FRAGMENTS = ['6285135716279', '851-3571', 'Bandung', 'bandung', '40275'];
  const STALE_EMAIL_FRAGMENTS = ['geometriindonesia@', 'geometribandung@', 'geometripapua@'];
  const STALE_WEBSITE_FRAGMENTS = ['geo-metri.com', 'geometripapua.com'];
  const phone = (c.phone ?? '') + (c.whatsapp ?? '');
  const email = c.email ?? '';
  const website = c.website ?? '';
  const mapEmbedUrl = c.mapEmbedUrl ?? '';

  // Stale if it uses the old maps coordinates or doesn't have the official place name embedded
  const isStaleMap = mapEmbedUrl.includes('pb=') && !mapEmbedUrl.includes('Geometri%20Jakarta');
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
    hero: { ...fallback.hero, ...loaded.hero },
    home: { ...fallback.home, ...loaded.home },
    contact: contactData,
    about: { ...fallback.about, ...loaded.about },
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
      console.info('[Geometri] Stale contact detected — using Jakarta defaults. Login as admin and click "Reset Bawaan" to permanently sync Supabase.');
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

  // Use RPC function to aggregate counts in the database (avoids 1000-row limit)
  const { data, error } = await supabase
    .rpc('get_visitor_series', { days_back: days });

  if (error) {
    // Fallback: if RPC not found, try direct query with high limit
    console.warn('[Visitor] RPC not available, falling back to direct query:', error.message);
    const startISO = new Date(start).toISOString();
    const { data: rawData, error: rawError } = await supabase
      .from('page_views')
      .select('viewed_at')
      .gte('viewed_at', startISO)
      .limit(100000)
      .order('viewed_at', { ascending: true });

    if (rawError) {
      console.error('[Visitor] Error fetching page_views:', rawError.message);
      return points;
    }

    for (const row of rawData ?? []) {
      const localDate = new Date(row.viewed_at);
      const key = toLocalDateStr(localDate);
      const point = points.find((item) => item.date === key);
      if (point) point.count += 1;
    }

    return points;
  }

  // Merge RPC results into points array
  for (const row of data ?? []) {
    const point = points.find((item) => item.date === row.visit_date);
    if (point) {
      point.count = Number(row.visit_count);
    }
  }

  return points;
}
