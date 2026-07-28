import React, { useEffect, useMemo, useState } from 'react';
import { Product, Article, SiteSettings, ServiceDetail, Branch, Project, BrandItem, Partner, CategoryItem } from '../types';
import AdminSiteContent from './admin/AdminSiteContent';
import RichTextEditor from './admin/RichTextEditor';
import { supabase } from '../lib/supabase';
import { uploadImageToStorage } from '../lib/imageUpload';
import {
  getVisitorAnalytics,
  VisitorAnalyticsResult,
  resetAllContentToDefault,
  saveArticles,
  saveProducts,
  saveCategories,
  saveBrandsData,
  savePortfolio,
  saveSiteSettings,
} from '../lib/supabaseContent';
import { 
  Plus, Edit, Trash2, Tag, BookOpen, AlertCircle, RefreshCw, CheckCircle, Check, 
  ArrowLeft, Search, User, X, Sparkles, Save, LayoutDashboard, Menu, LogOut, Globe, Settings, Briefcase, ChevronDown, ChevronRight
} from 'lucide-react';
import AdminPortfolio from './admin/AdminPortfolio';
import { createPortal } from 'react-dom';

const stripHtml = (htmlStr: string): string => {
  if (!htmlStr) return '';
  return htmlStr
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
};

interface AdminProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  siteSettings: SiteSettings;
  setSiteSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  services: ServiceDetail[];
  setServices: React.Dispatch<React.SetStateAction<ServiceDetail[]>>;
  branches: Branch[];
  setBranches: React.Dispatch<React.SetStateAction<Branch[]>>;
  portfolio: Project[];
  setPortfolio: React.Dispatch<React.SetStateAction<Project[]>>;
  brands: BrandItem[];
  setBrands: React.Dispatch<React.SetStateAction<BrandItem[]>>;
  partners: Partner[];
  setPartners: React.Dispatch<React.SetStateAction<Partner[]>>;
  categories: CategoryItem[];
  setCategories: React.Dispatch<React.SetStateAction<CategoryItem[]>>;
  setCurrentPage: (page: string) => void;
}

export default function Admin({
  products, setProducts, articles, setArticles,
  siteSettings, setSiteSettings, services, setServices,
  branches, setBranches, portfolio, setPortfolio,
  brands, setBrands, partners, setPartners,
  categories, setCategories,
  setCurrentPage,
}: AdminProps) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState<boolean>(false);
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [visitorAnalytics, setVisitorAnalytics] = useState<VisitorAnalyticsResult | null>(null);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;

    const bootstrapAuth = async () => {
      if (!supabase) {
        setLoginError('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
        setIsCheckingSession(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!mounted) {
        return;
      }

      setIsLoggedIn(Boolean(data.session));
      setIsCheckingSession(false);
    };

    bootstrapAuth();

    const { data: authListener } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          if (!mounted) {
            return;
          }
          setIsLoggedIn(Boolean(session));
        })
      : { data: { subscription: { unsubscribe: () => undefined } } };

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const fetchAnalytics = async (tf: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    setIsAnalyticsLoading(true);
    setAnalyticsTimeframe(tf);
    const res = await getVisitorAnalytics(tf);
    setVisitorAnalytics(res);
    setIsAnalyticsLoading(false);
  };

  useEffect(() => {
    if (!isLoggedIn) {
      return;
    }

    fetchAnalytics(analyticsTimeframe);
  }, [isLoggedIn, analyticsTimeframe]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!supabase) {
      setLoginError('Supabase belum dikonfigurasi.');
      return;
    }

    setIsAuthSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (!error) {
      setLoginError('');
      showNotif('Login berhasil! Selamat datang di dashboard admin.');
    } else {
      setLoginError(error.message || 'Email atau password salah.');
    }

    setIsAuthSubmitting(false);
  };

  const handleLogout = async () => {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'articles' | 'portfolio' | 'categories' | 'site'>('overview');
  const [isSiteDropdownOpen, setIsSiteDropdownOpen] = useState<boolean>(true);
  const [activeSiteTab, setActiveSiteTab] = useState<'beranda' | 'layanan' | 'cabang' | 'kontak' | 'brands'>('beranda');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [productSearch, setProductSearch] = useState<string>('');
  const [productFilterBrand, setProductFilterBrand] = useState<string>('');
  const [productFilterCategory, setProductFilterCategory] = useState<string>('');
  const [articleSearch, setArticleSearch] = useState<string>('');
  const [categorySearch, setCategorySearch] = useState<string>('');
  
  // Brand Form holds
  const [editingBrand, setEditingBrand] = useState<BrandItem | null>(null);
  const [isBrandFormOpen, setIsBrandFormOpen] = useState<boolean>(false);
  const [brandForm, setBrandForm] = useState<BrandItem>({
    name: '',
    origin: '',
    logo: ''
  });
  const [originalBrandName, setOriginalBrandName] = useState<string>('');
  
  // Category Form holds
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState<boolean>(false);
  const [catForm, setCatForm] = useState<{
    id: string;
    name: string;
    type: 'product' | 'blog' | 'project';
  }>({
    id: '',
    name: '',
    type: 'product'
  });

  // Product Form holds
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [prodForm, setProdForm] = useState<{
    id: string;
    name: string;
    brand: string;
    category: string;
    image: string;
    description: string;
    priceRange: string;
    note: string;
  }>({
    id: '',
    name: '',
    brand: 'Topcon',
    category: 'Total Station',
    image: '',
    description: '',
    priceRange: 'Hubungi Sales',
    note: ''
  });

  // Article Form holds
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(false);
  const [artForm, setArtForm] = useState<{
    id: string;
    title: string;
    category: string;
    date: string;
    excerpt: string;
    content: string;
    emoji: string;
    image: string;
    author: string;
    tags: string;
  }>({
    id: '',
    title: '',
    category: 'Teknologi',
    date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    excerpt: '',
    content: '',
    emoji: '',
    image: '',
    author: 'Tim Geometri Indonesia',
    tags: ''
  });

  // Global Blog Tags state & handlers
  const defaultBlogTags = ['AlatSurvey', 'Pemetaan', 'TotalStation', 'Topografi', 'Geospasial', 'GPSGeodetik', 'SurveyorIndonesia', 'Survey', 'RemoteSensing', 'UAV', 'Drone', 'GIS'];
  const [tagsList, setTagsList] = useState<string[]>(siteSettings.blogTags || defaultBlogTags);
  const [newTagInput, setNewTagInput] = useState<string>('');

  useEffect(() => {
    if (siteSettings.blogTags && siteSettings.blogTags.length > 0) {
      setTagsList(siteSettings.blogTags);
    }
  }, [siteSettings.blogTags]);

  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    const added = newTagInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    
    if (added.length === 0) return;
    const updated = Array.from(new Set([...tagsList, ...added]));
    setTagsList(updated);
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagsList(tagsList.filter(t => t !== tagToRemove));
  };

  const handleSaveTags = async () => {
    const updatedSettings: SiteSettings = {
      ...siteSettings,
      blogTags: tagsList
    };
    setSiteSettings(updatedSettings);
    try {
      await saveSiteSettings(updatedSettings);
      showNotif('Daftar Tag Sidebar Blog berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan tag ke Supabase.', 'error');
    }
  };

  const [notif, setNotif] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotif = (message: string, type: 'success' | 'error' = 'success') => {
    setNotif({ message, type });
    setTimeout(() => {
      setNotif(null);
    }, 4500);
  };

  const handleImageUpload = async (file: File, type: 'product' | 'article') => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotif('File harus berupa berkas gambar!', 'error');
      return;
    }
    showNotif('Mengompresi & mengunggah gambar...');
    try {
      const url = await uploadImageToStorage(file, type === 'product' ? 'products' : 'articles');
      if (type === 'product') {
        setProdForm(prev => ({ ...prev, image: url }));
        showNotif('Foto produk berhasil diunggah ke CDN!');
      } else {
        setArtForm(prev => ({ ...prev, image: url }));
        showNotif('Foto artikel berhasil diunggah ke CDN!');
      }
    } catch (err) {
      showNotif('Gagal mengunggah gambar, silakan coba lagi.', 'error');
    }
  };

  // CATEGORY ACTIONS
  const handleOpenAddCategory = (type?: 'product' | 'blog' | 'project') => {
    setEditingCategory(null);
    setCatForm({
      id: `cat-${Date.now()}`,
      name: '',
      type: type || 'product'
    });
    setIsCategoryFormOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCatForm({
      id: cat.id,
      name: cat.name,
      type: cat.type
    });
    setIsCategoryFormOpen(true);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus kategori "${name}"?`)) {
      const updated = categories.filter(c => c.id !== id);
      setCategories(updated);
      try {
        await saveCategories(updated);
        showNotif(`Kategori "${name}" berhasil dihapus.`);
      } catch {
        showNotif('Gagal menghapus kategori di Supabase.', 'error');
      }
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) {
      showNotif('Nama kategori wajib diisi!', 'error');
      return;
    }

    const payload: CategoryItem = {
      id: catForm.id,
      name: catForm.name.trim(),
      type: catForm.type
    };

    let updatedList: CategoryItem[];
    if (editingCategory) {
      updatedList = categories.map(c => c.id === editingCategory.id ? payload : c);
      showNotif('Kategori berhasil diperbarui!');
    } else {
      updatedList = [...categories, payload];
      showNotif('Kategori baru berhasil ditambahkan!');
    }

    setCategories(updatedList);
    try {
      await saveCategories(updatedList);
      setIsCategoryFormOpen(false);
      setEditingCategory(null);
    } catch {
      showNotif('Gagal menyimpan kategori ke Supabase.', 'error');
    }
  };

  // BRAND ACTIONS
  const handleOpenAddBrand = () => {
    setEditingBrand(null);
    setBrandForm({
      name: '',
      origin: '',
      logo: ''
    });
    setOriginalBrandName('');
    setIsBrandFormOpen(true);
  };

  const handleOpenEditBrand = (brand: BrandItem) => {
    setEditingBrand(brand);
    setBrandForm({
      name: brand.name,
      origin: brand.origin,
      logo: brand.logo
    });
    setOriginalBrandName(brand.name);
    setIsBrandFormOpen(true);
  };

  const handleDeleteBrand = async (name: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus brand "${name}"?`)) {
      const updated = brands.filter(b => b.name !== name);
      setBrands(updated);
      try {
        await saveBrandsData(updated);
        showNotif(`Brand "${name}" berhasil dihapus.`);
      } catch {
        showNotif('Gagal menghapus brand di Supabase.', 'error');
      }
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim()) {
      showNotif('Nama brand wajib diisi!', 'error');
      return;
    }

    const payload: BrandItem = {
      name: brandForm.name.trim(),
      origin: brandForm.origin.trim(),
      logo: brandForm.logo.trim() || 'https://images.unsplash.com/photo-1516216628859-9bccecad13ca?w=800'
    };

    let updatedList: BrandItem[];
    if (editingBrand) {
      updatedList = brands.map(b => b.name === originalBrandName ? payload : b);
      showNotif('Brand berhasil diperbarui!');
    } else {
      if (brands.some(b => b.name.toLowerCase() === payload.name.toLowerCase())) {
        showNotif('Brand dengan nama tersebut sudah terdaftar!', 'error');
        return;
      }
      updatedList = [...brands, payload];
      showNotif('Brand baru berhasil ditambahkan!');
    }

    setBrands(updatedList);
    try {
      await saveBrandsData(updatedList);
      setIsBrandFormOpen(false);
      setEditingBrand(null);
    } catch {
      showNotif('Gagal menyimpan brand ke Supabase.', 'error');
    }
  };

  // PRODUCT ACTIONS
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    const defaultBrand = brands[0]?.name || 'Topcon';
    const defaultCategory = categories.filter(c => c.type === 'product')[0]?.name || 'Total Station';
    setProdForm({
      id: `prod-${Date.now()}`,
      name: '',
      brand: defaultBrand,
      category: defaultCategory,
      image: '',
      description: '',
      priceRange: 'Hubungi Sales',
      note: `Note:
*Harga dapat berubah sewaktu-waktu tanpa pemberitahuan terlebih dahulu.
*Mohon tanya ketersediaan barang terlebih dahulu.
*Barang selalu kami cek terlebih dahulu sebelum dikirim.`
    });
    setIsProductFormOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProdForm({
      id: prod.id,
      name: prod.name,
      brand: prod.brand,
      category: prod.category,
      image: prod.image || '',
      description: prod.description,
      priceRange: prod.priceRange || 'Hubungi Sales',
      note: prod.note || `Note:
*Harga dapat berubah sewaktu-waktu tanpa pemberitahuan terlebih dahulu.
*Mohon tanya ketersediaan barang terlebih dahulu.
*Barang selalu kami cek terlebih dahulu sebelum dikirim.`
    });
    setIsProductFormOpen(true);
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus produk "${name}"?`)) {
      const updated = products.filter(p => p.id !== id);
      setProducts(updated);
      try {
        await saveProducts(updated);
        showNotif(`Produk "${name}" berhasil dihapus.`);
      } catch {
        showNotif('Gagal menghapus produk di Supabase.', 'error');
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) {
      showNotif('Nama alat wajib diisi!', 'error');
      return;
    }

    const payload: Product = {
      id: prodForm.id,
      name: prodForm.name.trim(),
      brand: prodForm.brand.trim(),
      category: prodForm.category,
      emoji: '🔭',
      image: prodForm.image.trim() || undefined,
      description: prodForm.description.trim(),
      priceRange: prodForm.priceRange.trim(),
      note: prodForm.note.trim()
    };

    let updatedList: Product[];
    if (editingProduct) {
      updatedList = products.map(p => p.id === editingProduct.id ? payload : p);
      showNotif('Perubahan produk berhasil disimpan!');
    } else {
      updatedList = [payload, ...products];
      showNotif('Produk baru berhasil ditambahkan!');
    }

    setProducts(updatedList);
    try {
      await saveProducts(updatedList);
      setIsProductFormOpen(false);
      setEditingProduct(null);
    } catch {
      showNotif('Gagal menyimpan produk ke Supabase.', 'error');
    }
  };

  // ARTICLE ACTIONS
  const handleOpenAddArticle = () => {
    setEditingArticle(null);
    setArtForm({
      id: `art-${Date.now()}`,
      title: '',
      category: 'Teknologi',
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      excerpt: '',
      content: '',
      emoji: '',
      image: '',
      author: 'Tim Geometri Indonesia',
      tags: ''
    });
    setIsArticleFormOpen(true);
  };

  const handleOpenEditArticle = (art: Article) => {
    setEditingArticle(art);
    setArtForm({
      id: art.id,
      title: art.title,
      category: art.category,
      date: art.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      excerpt: art.excerpt,
      content: art.content,
      emoji: art.emoji || '',
      image: art.image || '',
      author: art.author || 'Tim Geometri Indonesia',
      tags: art.tags || ''
    });
    setIsArticleFormOpen(true);
  };

  const handleDeleteArticle = async (id: string, title: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus artikel "${title}"?`)) {
      const updated = articles.filter(a => a.id !== id);
      setArticles(updated);
      try {
        await saveArticles(updated);
        showNotif(`Artikel "${title}" berhasil dihapus.`);
      } catch {
        showNotif('Gagal menghapus artikel di Supabase.', 'error');
      }
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artForm.title.trim()) {
      showNotif('Judul artikel wajib diisi!', 'error');
      return;
    }

    const payload: Article = {
      id: artForm.id,
      title: artForm.title.trim(),
      category: artForm.category,
      date: artForm.date.trim() || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      excerpt: artForm.excerpt.trim(),
      content: artForm.content.trim(),
      emoji: editingArticle?.emoji || artForm.emoji.trim(),
      image: artForm.image.trim() || undefined,
      author: artForm.author.trim(),
      tags: artForm.tags.trim()
    };

    let updatedList: Article[];
    if (editingArticle) {
      updatedList = articles.map(a => a.id === editingArticle.id ? payload : a);
      showNotif('Artikel berhasil diperbarui!');
    } else {
      updatedList = [payload, ...articles];
      showNotif('Artikel baru diterbitkan!');
    }

    setArticles(updatedList);
    try {
      await saveArticles(updatedList);
      setIsArticleFormOpen(false);
      setEditingArticle(null);
    } catch {
      showNotif('Gagal menyimpan artikel ke Supabase.', 'error');
    }
  };

  // Reset all to system defaults
  const handleFactoryReset = async () => {
    if (window.confirm('Peringatan: Semua data yang Anda kelola akan dihapus dan dikembalikan ke konten awal bawaan pabrikan. Lanjutkan?')) {
      try {
        const defaults = await resetAllContentToDefault();
        setProducts(defaults.products);
        setArticles(defaults.articles);
        setSiteSettings(defaults.siteSettings);
        setServices(defaults.services);
        setBranches(defaults.branches);
        setPortfolio(defaults.portfolio);
        setBrands(defaults.brands);
        setPartners(defaults.partners);
        setCategories(defaults.categories);
        showNotif('Semua data berhasil dikembalikan ke bawaan awal.');
      } catch {
        showNotif('Gagal reset data bawaan di Supabase.', 'error');
      }
    }
  };

  // Filter lists inside admin display
  const dispProducts = products.filter(p => {
    const matchSearch = 
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    const matchBrand = !productFilterBrand || p.brand.toLowerCase() === productFilterBrand.toLowerCase();
    const matchCategory = !productFilterCategory || p.category.toLowerCase() === productFilterCategory.toLowerCase();
    return matchSearch && matchBrand && matchCategory;
  });

  // Get unique brands and categories for filters
  const uniqueBrands = useMemo(() => 
    Array.from(new Set(products.map(p => p.brand))).sort(),
    [products]
  );

  const uniqueCategories = useMemo(() => 
    categories.filter(c => c.type === 'product').map(c => c.name),
    [categories]
  );

  const dispArticles = articles.filter(a => 
    a.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
    a.category.toLowerCase().includes(articleSearch.toLowerCase()) ||
    a.excerpt.toLowerCase().includes(articleSearch.toLowerCase())
  );

  const maxVisitors = useMemo(
    () => Math.max(...(visitorAnalytics?.points.map((point) => point.count) || [1]), 1),
    [visitorAnalytics]
  );

  if (!isLoggedIn) {
    if (isCheckingSession) {
      return (
        <div className="w-full relative py-16 md:py-24 px-4 sm:px-6 lg:px-8 xl:px-12 flex items-center justify-center min-h-[75vh]">
          <div className="w-14 h-14 border-4 border-brand-gray-4 border-t-brand-red rounded-full animate-spin"></div>
        </div>
      );
    }

    return (
      <div className="w-full relative py-16 md:py-24 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active flex items-center justify-center min-h-[75vh]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(224,36,36,0.10),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(17,24,39,0.06),transparent_35%)]" />
        <div className="relative max-w-md w-full bg-white/95 backdrop-blur border border-brand-gray-4 rounded-3xl shadow-[0_20px_70px_-20px_rgba(17,24,39,0.35)] overflow-hidden p-8 sm:p-10 text-left">
          
          <div className="text-center space-y-3 mb-8">
            <div className="w-12 h-12 bg-brand-red-pale rounded-full flex items-center justify-center mx-auto mb-2 text-brand-red">
              <User className="w-6 h-6" />
            </div>
            <div className="text-brand-red text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1">PT Geo Metri Indonesia</div>
            <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none pt-1">
              Login Administrator
            </h2>
            <p className="text-xs text-brand-gray-2 max-w-xs mx-auto">
              Silakan masukkan kredensial akun administrator Anda untuk mengelola produk, artikel, gambar, dan seluruh konten halaman website.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {loginError && (
              <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black uppercase text-brand-gray-2 tracking-wider mb-1">Email Admin</label>
              <input
                type="email"
                required
                placeholder="admin@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                id="login-email"
              />
            </div>

            <div className="relative">
              <label className="block text-[10px] font-black uppercase text-brand-gray-2 tracking-wider mb-1">Kata Sandi / Password</label>
              <input
                type="password"
                required
                placeholder="Kata sandi admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                id="login-password"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthSubmitting}
              className="w-full bg-brand-red hover:bg-brand-red-hover text-white py-3 px-4 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow transition-colors cursor-pointer mt-6"
              id="btn-login-submit"
            >
              {isAuthSubmitting ? 'Memproses...' : 'Masuk Dashboard'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-brand-gray-4/70 text-center">
            <span className="text-[10px] text-brand-gray-2 leading-relaxed block">
              Login menggunakan akun admin Supabase yang sudah dibuat di project Anda.
            </span>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setCurrentPage('home')}
              className="text-xs text-brand-gray-2 hover:text-brand-red hover:underline transition-colors flex items-center gap-1 justify-center mx-auto cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Beranda
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-surface flex flex-col lg:flex-row text-left font-sans selection:bg-brand-red selection:text-white w-full">
      
      {/* Notification Banner */}
      {notif && (
        <div className={`fixed top-6 right-6 p-4 rounded-xl shadow-xl border flex items-center gap-3 transition-all duration-300 transform translate-y-0 ${
          notif.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
            : 'bg-rose-50 border-rose-300 text-rose-800'
        }`} style={{ zIndex: 9999 }}>
          {notif.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />}
          <span className="text-xs font-semibold">{notif.message}</span>
        </div>
      )}

      {/* MOBILE HEADER BAR */}
      <header className="lg:hidden flex items-center justify-between bg-white border-b border-brand-gray-4 px-4 py-3.5 sticky top-0 z-40 w-full shadow-xs shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-red rounded-lg flex items-center justify-center text-white font-black text-sm">G</div>
          <div>
            <h1 className="font-display font-black text-sm text-brand-black tracking-tight leading-none">Geometri Jakarta</h1>
            <span className="text-[9px] text-brand-gray-2 uppercase font-black tracking-wider leading-none block mt-0.5">CMS Admin</span>
          </div>
        </div>
        <button
          onClick={() => setIsMobileSidebarOpen(true)}
          className="p-2 text-brand-gray-1 hover:text-brand-red transition-colors cursor-pointer"
          title="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* SIDEBAR CONTAINER (Desktop Sidebar & Mobile Drawer) */}
      <>
        {/* Backdrop for Mobile Sidebar Drawer */}
        {isMobileSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-brand-black/50 backdrop-blur-xs z-45 transition-opacity duration-300"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-brand-gray-4 flex flex-col justify-between transform transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen lg:sticky lg:top-0 shrink-0 ${
            isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Sidebar Top: Branding & Close Button on Mobile */}
          <div className="p-6 border-b border-brand-gray-4/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-lg shadow-xs">G</div>
              <div>
                <h2 className="font-display font-black text-base text-brand-black tracking-tight leading-none">Geometri Jakarta</h2>
                <span className="text-[10px] text-brand-gray-2 uppercase font-black tracking-wider mt-1 block leading-none">Admin Panel</span>
              </div>
            </div>
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 hover:bg-brand-gray-5 rounded-lg text-brand-gray-2 hover:text-brand-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sidebar Navigation Options */}
          <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto no-scrollbar">
            <button
              onClick={() => { setActiveTab('overview'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                activeTab === 'overview'
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => { setActiveTab('products'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                activeTab === 'products'
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
              }`}
            >
              <Tag className="w-4 h-4 shrink-0" />
              <span className="flex-1">Kelola Produk</span>
              <span className={`px-2 py-0.5 text-[9px] font-black rounded-full leading-none ${
                activeTab === 'products' ? 'bg-white/20 text-white' : 'bg-brand-gray-4 text-brand-gray-2'
              }`}>{products.length}</span>
            </button>

            <button
              onClick={() => { setActiveTab('articles'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                activeTab === 'articles'
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="flex-1">Kelola Artikel</span>
              <span className={`px-2 py-0.5 text-[9px] font-black rounded-full leading-none ${
                activeTab === 'articles' ? 'bg-white/20 text-white' : 'bg-brand-gray-4 text-brand-gray-2'
              }`}>{articles.length}</span>
            </button>

            <button
              onClick={() => { setActiveTab('portfolio'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                activeTab === 'portfolio'
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
              }`}
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span className="flex-1">Kelola Portofolio</span>
              <span className={`px-2 py-0.5 text-[9px] font-black rounded-full leading-none ${
                activeTab === 'portfolio' ? 'bg-white/20 text-white' : 'bg-brand-gray-4 text-brand-gray-2'
              }`}>{portfolio.length}</span>
            </button>

            <button
              onClick={() => { setActiveTab('categories'); setIsMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                activeTab === 'categories'
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="flex-1">Kelola Kategori</span>
              <span className={`px-2 py-0.5 text-[9px] font-black rounded-full leading-none ${
                activeTab === 'categories' ? 'bg-white/20 text-white' : 'bg-brand-gray-4 text-brand-gray-2'
              }`}>{categories.length}</span>
            </button>

            <div className="space-y-1">
              <button
                onClick={() => {
                  setIsSiteDropdownOpen(!isSiteDropdownOpen);
                  if (activeTab !== 'site') {
                    setActiveTab('site');
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-display font-extrabold transition-all cursor-pointer text-left ${
                  activeTab === 'site'
                    ? 'bg-brand-red text-white shadow-xs'
                    : 'bg-transparent text-brand-gray-2 hover:bg-brand-gray-5 hover:text-brand-black'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span className="flex-1">Konten Website</span>
                {isSiteDropdownOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-brand-gray-2" />
                )}
              </button>

              {isSiteDropdownOpen && (
                <div className="pl-6 pr-1 py-1 space-y-1 bg-brand-gray-5/20 rounded-xl mt-1 border border-brand-gray-4/10">
                  {(['beranda', 'layanan', 'cabang', 'brands', 'kontak'] as const).map((tabId) => {
                    const labels = {
                      beranda: 'Beranda',
                      layanan: 'Layanan',
                      cabang: 'Cabang',
                      brands: 'Brand & Mitra',
                      kontak: 'Kontak & Tentang',
                    };
                    const isSubActive = activeTab === 'site' && activeSiteTab === tabId;
                    return (
                      <button
                        key={tabId}
                        onClick={() => {
                          setActiveTab('site');
                          setActiveSiteTab(tabId);
                          setIsMobileSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 py-2 px-3.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer text-left ${
                          isSubActive
                            ? 'text-brand-red font-extrabold bg-brand-red-pale/50'
                            : 'text-brand-gray-2 hover:text-brand-black hover:bg-brand-gray-5/50'
                        }`}
                      >
                        <span className={`w-1 h-1 rounded-full shrink-0 ${isSubActive ? 'bg-brand-red' : 'bg-brand-gray-2/50'}`} />
                        <span>{labels[tabId]}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Sidebar Footer: Quick Actions */}
          <div className="p-4 border-t border-brand-gray-4/80 space-y-2 shrink-0">
            <button 
              onClick={() => { setCurrentPage('home'); setIsMobileSidebarOpen(false); }}
              className="w-full bg-white border border-brand-gray-4 hover:border-brand-black text-brand-gray-1 hover:text-brand-black py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Lihat Website
            </button>

            <button 
              onClick={() => { handleLogout(); setIsMobileSidebarOpen(false); }}
              className="w-full bg-brand-black hover:bg-brand-red text-white py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              title="Keluar dari sesi administrator"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Logout
            </button>
          </div>
        </aside>
      </>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-brand-surface brand-pattern-subtle overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 page-enter page-enter-active">
              <div>
                <div className="flex items-center gap-2 text-brand-red text-xs font-bold uppercase tracking-widest">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>Sistem Manajemen Konten</span>
                </div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-brand-black tracking-tight leading-none mt-1">
                  Dashboard Overview
                </h1>
                <p className="text-xs text-brand-gray-2 mt-1.5">
                  Selamat datang di panel admin Geometri Jakarta Cabang Jakarta. Pantau ringkasan data dan pengunjung website Anda di sini.
                </p>
              </div>

              {/* Dashboard Stat Counter Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="group bg-gradient-to-br from-white via-brand-gray-5/75 to-brand-red-pale/35 border border-brand-gray-4 p-6 rounded-2xl relative overflow-hidden hover:-translate-y-0.5 transition-all duration-200 shadow-xs">
                  <div className="absolute right-4 top-4 text-brand-red bg-brand-red-pale p-3 rounded-xl">
                    <Tag className="w-6 h-6" />
                  </div>
                  <span className="text-brand-gray-2 text-[10px] font-black uppercase tracking-widest block">Total Produk Aktif</span>
                  <span className="text-3xl font-display font-black text-brand-black mt-2 block">{products.length}</span>
                  <div className="text-[11px] text-brand-gray-2 mt-2 leading-none">
                    <span>Terdaftar di menu katalog</span>
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-white via-brand-gray-5/75 to-brand-red-pale/35 border border-brand-gray-4 p-6 rounded-2xl relative overflow-hidden hover:-translate-y-0.5 transition-all duration-200 shadow-xs">
                  <div className="absolute right-4 top-4 text-brand-red bg-brand-red-pale p-3 rounded-xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="text-brand-gray-2 text-[10px] font-black uppercase tracking-widest block">Artikel Edukasi</span>
                  <span className="text-3xl font-display font-black text-brand-black mt-2 block">{articles.length}</span>
                  <div className="text-[11px] text-brand-gray-2 mt-2 leading-none">
                    <span>Tips, berita, dan ulasan produk</span>
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-white via-brand-gray-5/75 to-brand-red-pale/35 border border-brand-gray-4 p-6 rounded-2xl relative overflow-hidden hover:-translate-y-0.5 transition-all duration-200 shadow-xs">
                  <div className="absolute right-4 top-4 text-brand-red bg-brand-red-pale p-3 rounded-xl">
                    <User className="w-6 h-6" />
                  </div>
                  <span className="text-brand-gray-2 text-[10px] font-black uppercase tracking-widest block">Status Sesi Admin</span>
                  <span className="text-base font-display font-black text-emerald-600 mt-3 inline-flex items-center gap-1.5 leading-none">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                    Sesi Aktif
                  </span>
                  <div className="text-[11px] text-brand-gray-2 mt-2 leading-none">
                    <span>Terhubung ke Supabase</span>
                  </div>
                </div>
              </div>

              {/* Advanced Interactive Visitor Analytics Chart Container */}
              <div className="bg-gradient-to-br from-white via-brand-gray-5/70 to-brand-red-pale/20 border border-brand-gray-4 p-6 rounded-3xl shadow-xs text-left space-y-5">
                {/* Header & Filter Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-brand-gray-4/80 pb-4">
                  <div>
                    <h3 className="font-display font-black text-lg text-brand-black tracking-tight flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-brand-red" />
                      Analitik Pengunjung Website
                    </h3>
                    <p className="text-xs text-brand-gray-2 mt-0.5">
                      Statistik perbandingan jumlah visitor berdasarkan rentang waktu harian, mingguan, bulanan, dan tahunan.
                    </p>
                  </div>

                  {/* Timeframe Filter Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-brand-gray-5 p-1 rounded-2xl border border-brand-gray-4 shrink-0">
                    {[
                      { id: 'daily', label: '7 Hari' },
                      { id: 'weekly', label: 'Mingguan' },
                      { id: 'monthly', label: 'Bulanan' },
                      { id: 'yearly', label: 'Tahunan' },
                    ].map((tf) => (
                      <button
                        key={tf.id}
                        type="button"
                        onClick={() => fetchAnalytics(tf.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border-0 ${
                          analyticsTimeframe === tf.id
                            ? 'bg-brand-red text-white shadow-2xs'
                            : 'bg-transparent text-brand-gray-2 hover:text-brand-black hover:bg-white/60'
                        }`}
                      >
                        {tf.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => fetchAnalytics(analyticsTimeframe)}
                      className="p-1.5 text-brand-gray-2 hover:text-brand-red rounded-xl hover:bg-white transition-colors cursor-pointer border-0 ml-1"
                      title="Refresh Data"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAnalyticsLoading ? 'animate-spin text-brand-red' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Performance Summary Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-2xl border border-brand-gray-4 shadow-2xs">
                    <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider block">Total Pengunjung</span>
                    <span className="text-xl font-display font-black text-brand-black block mt-1">
                      {visitorAnalytics?.totalVisitors ?? 0} <span className="text-xs font-semibold text-brand-gray-2">visitor</span>
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded-2xl border border-brand-gray-4 shadow-2xs">
                    <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider block">Puncak / Rekor Tertinggi</span>
                    <span className="text-xl font-display font-black text-brand-red block mt-1">
                      {visitorAnalytics?.peakCount ?? 0} <span className="text-xs font-semibold text-brand-gray-2">({visitorAnalytics?.peakLabel || '-'})</span>
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded-2xl border border-brand-gray-4 shadow-2xs">
                    <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider block">Rata-rata Per Titik</span>
                    <span className="text-xl font-display font-black text-brand-black block mt-1">
                      {visitorAnalytics?.avgCount ?? 0} <span className="text-xs font-semibold text-brand-gray-2">visitor</span>
                    </span>
                  </div>
                </div>

                {/* Dynamic Chart Container */}
                <div className="bg-white rounded-2xl p-4 border border-brand-gray-4 shadow-inner min-h-[240px] flex flex-col justify-end">
                  {isAnalyticsLoading ? (
                    <div className="h-48 flex flex-col items-center justify-center gap-2 text-brand-gray-3">
                      <RefreshCw className="w-6 h-6 animate-spin text-brand-red" />
                      <span className="text-xs font-semibold">Memuat statistik pengunjung...</span>
                    </div>
                  ) : (
                    <div
                      className={`grid gap-2 items-end h-52 w-full ${
                        visitorAnalytics?.points.length === 7
                          ? 'grid-cols-7'
                          : visitorAnalytics?.points.length === 4
                          ? 'grid-cols-4'
                          : visitorAnalytics?.points.length === 12
                          ? 'grid-cols-12'
                          : 'grid-cols-5'
                      }`}
                    >
                      {visitorAnalytics?.points.map((point, idx) => (
                        <div key={idx} className="flex flex-col items-center justify-end h-full gap-1.5 group">
                          <div className="text-[10px] font-black text-brand-gray-1 group-hover:text-brand-red transition-colors">
                            {point.count}
                          </div>
                          <div
                            className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-brand-red/80 to-brand-red hover:from-brand-red hover:to-rose-600 transition-all duration-300 shadow-2xs"
                            style={{ height: `${Math.max(12, (point.count / maxVisitors) * 140)}px` }}
                            title={`${point.label}: ${point.count} pengunjung`}
                          ></div>
                          <div className="text-[10px] font-bold text-brand-gray-2 truncate max-w-full group-hover:text-brand-black transition-colors">
                            {point.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: MANAGE PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6 page-enter page-enter-active">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none">
                    Kelola Katalog Produk
                  </h2>
                  <p className="text-xs text-brand-gray-2 mt-1.5">
                    Tambah, ubah, atau hapus produk alat survei dan pemetaan dari katalog website.
                  </p>
                </div>
                <div>
                  <button
                    onClick={handleOpenAddProduct}
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-4 rounded-xl text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Produk
                  </button>
                </div>
              </div>
              
              {/* Search and Filter Inputs for Administrator */}
              <div className="bg-white/90 border border-brand-gray-4 rounded-2xl p-4 sm:p-5 shadow-xs">
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                  <div className="relative max-w-md flex-1 text-left w-full">
                    <input
                      type="text"
                      placeholder="Cari produk berdasarkan nama, brand, atau kategori..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full bg-white border border-brand-gray-4 p-3 pl-11 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-gray-1 font-semibold"
                    />
                    <Search className="w-4.5 h-4.5 text-brand-gray-3 absolute left-4 top-3.5" />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    <select
                      value={productFilterBrand}
                      onChange={(e) => setProductFilterBrand(e.target.value)}
                      className="bg-white border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-gray-1 font-semibold cursor-pointer"
                    >
                      <option value="">Semua Brand</option>
                      {uniqueBrands.map(brand => (
                        <option key={brand} value={brand}>{brand}</option>
                      ))}
                    </select>
                    <select
                      value={productFilterCategory}
                      onChange={(e) => setProductFilterCategory(e.target.value)}
                      className="bg-white border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-gray-1 font-semibold cursor-pointer"
                    >
                      <option value="">Semua Kategori</option>
                      {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* List Table container */}
              <div className="bg-white border border-brand-gray-4 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-brand-gray-5 border-b border-brand-gray-4 text-brand-gray-2 text-[10px] font-black uppercase tracking-widest">
                        <th className="py-4 px-6">Nama Alat &amp; Seri</th>
                        <th className="py-4 px-6 w-32">Pabrikan</th>
                        <th className="py-4 px-6 w-36">Kategori</th>
                        <th className="py-4 px-6 w-40">Estimasi Jual / Sewa</th>
                        <th className="py-4 px-6 w-28 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-gray-4 text-xs font-medium text-brand-gray-1">
                      {dispProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-brand-red-pale/20 transition-colors">
                          <td className="py-4 px-6 max-w-xs sm:max-w-md overflow-hidden">
                            <span className="font-display font-black text-brand-black block text-sm line-clamp-1">{p.name}</span>
                            <span className="text-[10px] text-brand-gray-2 block mt-0.5 line-clamp-1 font-medium">
                              {stripHtml(p.description).length > 90
                                ? stripHtml(p.description).slice(0, 90) + '...'
                                : stripHtml(p.description)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="bg-brand-gray-5 border border-brand-gray-4 px-2.5 py-1 rounded text-[10px] font-extrabold uppercase text-brand-black">{p.brand}</span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-[10px] font-black uppercase text-brand-red tracking-wider">{p.category}</span>
                          </td>
                          <td className="py-4 px-6 font-semibold text-brand-black">
                            {p.priceRange || 'Hubungi Sales'}
                          </td>
                          <td className="py-4 px-6 flex justify-center items-center gap-2">
                            <button
                              onClick={() => handleOpenEditProduct(p)}
                              className="bg-brand-gray-5 hover:bg-brand-black text-brand-gray-1 hover:text-white p-2 border border-brand-gray-4 rounded-lg transition-colors cursor-pointer"
                              title="Edit data alat"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="bg-rose-50 hover:bg-brand-red text-brand-red hover:text-white p-2 border border-rose-100 rounded-lg transition-colors cursor-pointer"
                              title="Hapus alat dari katalog"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {dispProducts.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 px-6 text-center text-brand-gray-2 italic font-semibold">
                            Tidak ada produk survey ditemukan yang cocok dengan kriteria pencarian "{productSearch}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE ARTICLES */}
          {activeTab === 'articles' && (
            <div className="space-y-6 page-enter page-enter-active">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none">
                    Kelola Artikel Edukasi
                  </h2>
                  <p className="text-xs text-brand-gray-2 mt-1.5">
                    Tulis, edit, dan terbitkan artikel ilmiah, berita industri, serta tutorial teknis.
                  </p>
                </div>
                <div>
                  <button
                    onClick={handleOpenAddArticle}
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-4 rounded-xl text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Terbitkan Artikel
                  </button>
                </div>
              </div>

              {/* Search Input for Article */}
              <div className="bg-white/90 border border-brand-gray-4 rounded-2xl p-4 shadow-xs">
                <div className="relative max-w-md text-left w-full">
                  <input
                    type="text"
                    placeholder="Cari artikel ilmiah, tips, kategori..."
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                    className="w-full bg-white border border-brand-gray-4 p-3 pl-11 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-gray-1 font-semibold"
                  />
                  <Search className="w-4.5 h-4.5 text-brand-gray-3 absolute left-4 top-3.5" />
                </div>
              </div>

              {/* Table Container */}
              <div className="bg-white border border-brand-gray-4 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-brand-gray-5 border-b border-brand-gray-4 text-brand-gray-2 text-[10px] font-black uppercase tracking-widest">
                        <th className="py-4 px-6">Judul Artikel &amp; Blog</th>
                        <th className="py-4 px-6 w-36">Kategori</th>
                        <th className="py-4 px-6 w-32">Tanggal</th>
                        <th className="py-4 px-6 w-40">Penulis</th>
                        <th className="py-4 px-6 w-28 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-gray-4 text-xs font-medium text-brand-gray-1">
                      {dispArticles.map((a) => (
                        <tr key={a.id} className="hover:bg-brand-red-pale/20 transition-colors">
                          <td className="py-4 px-6 max-w-xs sm:max-w-md overflow-hidden">
                            <span className="font-display font-black text-brand-black block text-sm leading-snug line-clamp-1">{a.title}</span>
                            <span className="text-[10px] text-brand-gray-2 block mt-0.5 line-clamp-1 font-medium">
                              {stripHtml(a.excerpt).length > 90
                                ? stripHtml(a.excerpt).slice(0, 90) + '...'
                                : stripHtml(a.excerpt)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="bg-brand-red-pale text-brand-red px-2.5 py-1 rounded text-[10px] font-extrabold uppercase tracking-wider">{a.category}</span>
                          </td>
                          <td className="py-4 px-6 text-brand-gray-2">
                            {a.date}
                          </td>
                          <td className="py-4 px-6 font-semibold">
                            {a.author}
                          </td>
                          <td className="py-4 px-6 flex justify-center items-center gap-2">
                            <button
                              onClick={() => handleOpenEditArticle(a)}
                              className="bg-brand-gray-5 hover:bg-brand-black text-brand-gray-1 hover:text-white p-2 border border-brand-gray-4 rounded-lg transition-colors cursor-pointer"
                              title="Edit isi artikel"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteArticle(a.id, a.title)}
                              className="bg-rose-50 hover:bg-brand-red text-brand-red hover:text-white p-2 border border-rose-100 rounded-lg transition-colors cursor-pointer"
                              title="Hapus artikel"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {dispArticles.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 px-6 text-center text-brand-gray-2 italic font-semibold">
                            Tidak ada artikel yang cocok dengan pencarian "{articleSearch}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dedicated Tag Manager Card at the bottom of Articles Tab */}
              <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs space-y-4 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-gray-4 pb-4">
                  <div>
                    <h3 className="font-display font-black text-base text-brand-black flex items-center gap-2">
                      <Tag className="w-4.5 h-4.5 text-brand-red" />
                      Atur Tag Populer Sidebar Blog
                    </h3>
                    <p className="text-xs text-brand-gray-2 mt-0.5">
                      Kelola daftar kata kunci / tag populer yang tampil di sidebar seluruh artikel blog di sini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveTags}
                    className="bg-brand-red hover:bg-brand-black text-white px-4 py-2.5 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 border-0 shrink-0 self-start sm:self-auto"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Tag Sidebar</span>
                  </button>
                </div>

                {/* Active Tag Chips List */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider block">
                    Tag Aktif Saat Ini ({tagsList.length} Tag):
                  </span>
                  <div className="flex flex-wrap gap-2 min-h-[44px] p-3 bg-brand-gray-5/60 border border-brand-gray-4 rounded-xl items-center">
                    {tagsList.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-brand-gray-4 rounded-full text-xs font-bold text-brand-black shadow-2xs group"
                      >
                        <span>#{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="text-brand-gray-3 hover:text-brand-red p-0.5 rounded-full hover:bg-brand-red-pale transition-colors cursor-pointer border-0"
                          title={`Hapus #${tag}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {tagsList.length === 0 && (
                      <span className="text-xs text-brand-gray-2 italic">Belum ada tag disetting. Klik tambah tag di bawah.</span>
                    )}
                  </div>
                </div>

                {/* Quick Add Tag Form */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Ketik tag baru atau pisahkan koma (contoh: GIS, LiDAR, Topografi)..."
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                      className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-xl focus:border-brand-red focus:outline-none font-semibold text-brand-black"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="bg-brand-black hover:bg-brand-red text-white px-5 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border-0 shrink-0"
                  >
                    + Tambah Tag
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: MANAGE CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6 page-enter page-enter-active">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none">
                    Kelola Kategori Konten
                  </h2>
                  <p className="text-xs text-brand-gray-2 mt-1.5">
                    Kelola taksonomi kategori secara dinamis untuk Produk, Blog/Artikel, dan Portofolio.
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => handleOpenAddCategory('product')}
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-4 rounded-xl text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Kategori
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="bg-white/90 border border-brand-gray-4 rounded-2xl p-4 shadow-xs">
                <div className="relative max-w-md text-left w-full">
                  <input
                    type="text"
                    placeholder="Cari nama kategori..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="w-full bg-white border border-brand-gray-4 p-3 pl-11 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-gray-1 font-semibold"
                  />
                  <Search className="w-4.5 h-4.5 text-brand-gray-3 absolute left-4 top-3.5" />
                </div>
              </div>

              {/* Grouped Lists Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. PRODUCT CATEGORIES */}
                <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-brand-gray-4">
                      <h3 className="font-display font-black text-sm uppercase text-brand-black flex items-center gap-1.5">
                        <Tag className="w-4.5 h-4.5 text-brand-red" />
                        Kategori Produk
                      </h3>
                      <span className="bg-brand-red-pale text-brand-red text-[10px] font-black px-2 py-0.5 rounded-full">
                        {categories.filter(c => c.type === 'product').length}
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                      {categories
                        .filter(c => c.type === 'product' && c.name.toLowerCase().includes(categorySearch.toLowerCase()))
                        .map(c => (
                          <div key={c.id} className="flex items-center justify-between p-3 bg-brand-gray-5 border border-brand-gray-4 rounded-xl text-xs font-semibold">
                            <span className="text-brand-black">{c.name}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditCategory(c)}
                                className="text-brand-gray-1 hover:text-brand-black p-1 hover:bg-brand-gray-4 rounded transition-colors cursor-pointer"
                                title="Edit Kategori"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(c.id, c.name)}
                                className="text-brand-red hover:text-brand-red-hover p-1 hover:bg-brand-red-pale rounded transition-colors cursor-pointer"
                                title="Hapus Kategori"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenAddCategory('product')}
                    className="w-full mt-4 bg-brand-gray-5 hover:bg-brand-red hover:text-white border border-brand-gray-4 text-brand-gray-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    + Kategori Produk
                  </button>
                </div>

                {/* 2. BLOG CATEGORIES */}
                <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-brand-gray-4">
                      <h3 className="font-display font-black text-sm uppercase text-brand-black flex items-center gap-1.5">
                        <BookOpen className="w-4.5 h-4.5 text-brand-red" />
                        Kategori Blog
                      </h3>
                      <span className="bg-brand-red-pale text-brand-red text-[10px] font-black px-2 py-0.5 rounded-full">
                        {categories.filter(c => c.type === 'blog').length}
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                      {categories
                        .filter(c => c.type === 'blog' && c.name.toLowerCase().includes(categorySearch.toLowerCase()))
                        .map(c => (
                          <div key={c.id} className="flex items-center justify-between p-3 bg-brand-gray-5 border border-brand-gray-4 rounded-xl text-xs font-semibold">
                            <span className="text-brand-black">{c.name}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditCategory(c)}
                                className="text-brand-gray-1 hover:text-brand-black p-1 hover:bg-brand-gray-4 rounded transition-colors cursor-pointer"
                                title="Edit Kategori"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(c.id, c.name)}
                                className="text-brand-red hover:text-brand-red-hover p-1 hover:bg-brand-red-pale rounded transition-colors cursor-pointer"
                                title="Hapus Kategori"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenAddCategory('blog')}
                    className="w-full mt-4 bg-brand-gray-5 hover:bg-brand-red hover:text-white border border-brand-gray-4 text-brand-gray-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    + Kategori Blog
                  </button>
                </div>

                {/* 3. PROJECT CATEGORIES */}
                <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-brand-gray-4">
                      <h3 className="font-display font-black text-sm uppercase text-brand-black flex items-center gap-1.5">
                        <Globe className="w-4.5 h-4.5 text-brand-red" />
                        Kategori Proyek
                      </h3>
                      <span className="bg-brand-red-pale text-brand-red text-[10px] font-black px-2 py-0.5 rounded-full">
                        {categories.filter(c => c.type === 'project').length}
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                      {categories
                        .filter(c => c.type === 'project' && c.name.toLowerCase().includes(categorySearch.toLowerCase()))
                        .map(c => (
                          <div key={c.id} className="flex items-center justify-between p-3 bg-brand-gray-5 border border-brand-gray-4 rounded-xl text-xs font-semibold">
                            <span className="text-brand-black">{c.name}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditCategory(c)}
                                className="text-brand-gray-1 hover:text-brand-black p-1 hover:bg-brand-gray-4 rounded transition-colors cursor-pointer"
                                title="Edit Kategori"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(c.id, c.name)}
                                className="text-brand-red hover:text-brand-red-hover p-1 hover:bg-brand-red-pale rounded transition-colors cursor-pointer"
                                title="Hapus Kategori"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenAddCategory('project')}
                    className="w-full mt-4 bg-brand-gray-5 hover:bg-brand-red hover:text-white border border-brand-gray-4 text-brand-gray-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    + Kategori Proyek
                  </button>
                </div>

                {/* 4. BRAND / PABRIKAN LIST */}
                <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-brand-gray-4">
                      <h3 className="font-display font-black text-sm uppercase text-brand-black flex items-center gap-1.5">
                        <Settings className="w-4.5 h-4.5 text-brand-red" />
                        Brand &amp; Pabrikan
                      </h3>
                      <span className="bg-brand-red-pale text-brand-red text-[10px] font-black px-2 py-0.5 rounded-full">
                        {brands.length}
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 no-scrollbar text-left">
                      {brands
                        .filter(b => b.name.toLowerCase().includes(categorySearch.toLowerCase()))
                        .map(b => (
                          <div key={b.name} className="flex items-center justify-between p-3 bg-brand-gray-5 border border-brand-gray-4 rounded-xl text-xs font-semibold">
                            <div className="flex items-center gap-2 max-w-[70%]">
                              {b.logo && (
                                <img src={b.logo} alt={b.name} className="w-5 h-5 object-contain rounded bg-white p-0.5 border border-brand-gray-4" />
                              )}
                              <div className="truncate">
                                <span className="text-brand-black block truncate">{b.name}</span>
                                <span className="text-[9px] text-brand-gray-3 font-bold uppercase block leading-none mt-0.5">{b.origin || 'Internasional'}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleOpenEditBrand(b)}
                                className="text-brand-gray-1 hover:text-brand-black p-1 hover:bg-brand-gray-4 rounded transition-colors cursor-pointer"
                                title="Edit Brand"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteBrand(b.name)}
                                className="text-brand-red hover:text-brand-red-hover p-1 hover:bg-brand-red-pale rounded transition-colors cursor-pointer"
                                title="Hapus Brand"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  <button
                    onClick={handleOpenAddBrand}
                    className="w-full mt-4 bg-brand-gray-5 hover:bg-brand-red hover:text-white border border-brand-gray-4 text-brand-gray-1 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    + Brand / Pabrikan
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* TAB: MANAGE PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <AdminPortfolio
              portfolio={portfolio}
              onSave={async (updated) => {
                setPortfolio(updated);
                await savePortfolio(updated);
              }}
              showNotif={showNotif}
            />
          )}

          {/* TAB 3: MANAGE SITE CONTENT */}
          {activeTab === 'site' && (
            <div className="space-y-6 page-enter page-enter-active">
              <div>
                <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none">
                  Manajemen Konten Website
                </h2>
                <p className="text-xs text-brand-gray-2 mt-1.5">
                  Kelola profil bisnis, layanan survei, portofolio proyek, logo merek, dan kontak cabang kantor secara dinamis.
                </p>
              </div>

              <AdminSiteContent
                siteSettings={siteSettings}
                setSiteSettings={setSiteSettings}
                services={services}
                setServices={setServices}
                branches={branches}
                setBranches={setBranches}
                brands={brands}
                setBrands={setBrands}
                partners={partners}
                setPartners={setPartners}
                showNotif={showNotif}
                activeTab={activeSiteTab}
                setActiveTab={setActiveSiteTab}
              />
            </div>
          )}

        </div>
      </main>

      {/* MODAL 1: PRODUCT EDIT/ADD FORM */}
      {isProductFormOpen && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity" onClick={() => { setIsProductFormOpen(false); setEditingProduct(null); }}></div>
          
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-3xl w-full flex flex-col max-h-[90vh] rounded-3xl">
              
              <button
                onClick={() => { setIsProductFormOpen(false); setEditingProduct(null); }}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer z-10"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-2xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6 shrink-0">
                {editingProduct ? 'Edit Unit Alat Survey' : 'Tambah Unit Alat Baru'}
              </h2>

              <form onSubmit={handleSaveProduct} className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto pr-2 space-y-5 min-h-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Nama Alat &amp; Seri *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Contoh: Garmin GPSmap 65s GPS"
                        value={prodForm.name}
                        onChange={e => setProdForm({...prodForm, name: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                      />
                    </div>
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Brand / Pabrikan *</label>
                      <select 
                        required
                        value={prodForm.brand}
                        onChange={e => setProdForm({...prodForm, brand: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black cursor-pointer"
                      >
                        {brands.map(brand => (
                          <option key={brand.name} value={brand.name}>{brand.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Kategori Alat *</label>
                      <select 
                        required
                        value={prodForm.category}
                        onChange={e => setProdForm({...prodForm, category: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black cursor-pointer"
                      >
                        {categories.filter(c => c.type === 'product').map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Kisaran Harga / Info</label>
                      <input 
                        type="text" 
                        placeholder="Rp 45.000.000 atau Hubungi Sales"
                        value={prodForm.priceRange}
                        onChange={e => setProdForm({...prodForm, priceRange: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider">Foto Produk</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">Opsi A: Tulis Link / URL Gambar</span>
                        <input 
                          type="text" 
                          placeholder="Contoh: https://images.unsplash.com/photo-... atau kosongkan"
                          value={prodForm.image}
                          onChange={e => setProdForm({...prodForm, image: e.target.value})}
                          className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                        />
                      </div>
                      <div>
                        <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">Opsi B: Unggah Berkas dari Perangkat</span>
                        <div className="relative flex items-center justify-center border border-dashed border-brand-gray-3 hover:border-brand-red rounded-lg p-2 bg-brand-gray-5 h-[46px] transition-colors overflow-hidden">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={e => {
                              if (e.target.files && e.target.files[0]) {
                                handleImageUpload(e.target.files[0], 'product');
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                          />
                          <div className="text-[11px] font-bold text-brand-gray-1">
                            Pilih / Tarik Gambar Ke Sini
                          </div>
                        </div>
                      </div>
                    </div>
                    {prodForm.image && (
                      <div className="mt-2 text-left flex items-center gap-3 bg-brand-gray-5/50 border border-brand-gray-4 p-2.5 rounded-xl max-w-sm">
                        <div className="w-14 h-14 rounded-lg overflow-hidden border border-brand-gray-4 bg-white shrink-0 shadow-xs flex items-center justify-center">
                          <img src={prodForm.image} alt="Preview" className="max-w-full max-h-full object-contain" />
                        </div>
                        <div className="text-xs">
                          <span className="text-[10px] font-black text-brand-gray-2 uppercase block">Preview Aktif</span>
                          <button
                            type="button"
                            onClick={() => setProdForm({...prodForm, image: ''})}
                            className="text-brand-red hover:underline font-extrabold text-[10px] uppercase cursor-pointer block mt-1"
                          >
                            Hapus Foto
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Keterangan / Deskripsi Produk</label>
                      <RichTextEditor 
                        value={prodForm.description}
                        onChange={val => setProdForm({...prodForm, description: val})}
                        placeholder="Tuliskan detail barang, garansi, kondisi, dan kelengkapan unit di sini..."
                      />
                    </div>
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Catatan Tambahan (Note)</label>
                      <textarea 
                        rows={4}
                        placeholder="Note:&#10;*Harga dapat berubah sewaktu-waktu...&#10;*Mohon tanya ketersediaan barang..."
                        value={prodForm.note}
                        onChange={e => setProdForm({...prodForm, note: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-black font-semibold"
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => { setIsProductFormOpen(false); setEditingProduct(null); }}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-3 px-6 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4.5 h-4.5" />
                    Simpan Alat Survey
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL 2: ARTICLE EDIT/ADD FORM */}
      {isArticleFormOpen && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity" onClick={() => { setIsArticleFormOpen(false); setEditingArticle(null); }}></div>
          
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-3xl w-full flex flex-col max-h-[90vh] rounded-3xl">
              
              <button
                onClick={() => { setIsArticleFormOpen(false); setEditingArticle(null); }}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer z-10"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-2xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6 shrink-0">
                {editingArticle ? 'Edit Artikel Edukasi' : 'Tulis Artikel Komparasi / Baru'}
              </h2>

              <form onSubmit={handleSaveArticle} className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto pr-2 space-y-5 min-h-0">
                  <div>
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Judul Utama Berita / Artikel *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Contoh: 5 Tips Mengenal Koordinat Geodetis"
                      value={artForm.title}
                      onChange={e => setArtForm({...artForm, title: e.target.value})}
                      className="w-full bg-brand-gray-5 border border-brand-gray-2/20 p-3.5 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Kategori Artikel</label>
                      <select
                        value={artForm.category}
                        onChange={e => setArtForm({...artForm, category: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black cursor-pointer"
                      >
                        {categories.filter(c => c.type === 'blog').map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Tanggal Terbit</label>
                      <input 
                        type="text" 
                        placeholder="Hari, Tanggal Bulan Tahun"
                        value={artForm.date}
                        onChange={e => setArtForm({...artForm, date: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Penulis (Author)</label>
                      <input 
                        type="text" 
                        placeholder="Tim Litbang Geometri"
                        value={artForm.author}
                        onChange={e => setArtForm({...artForm, author: e.target.value})}
                        className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                      />
                    </div>
                  </div>


                  <div className="space-y-2">
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider">Foto Artikel</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">Opsi A: Tulis Link / URL Gambar</span>
                        <input 
                          type="text" 
                          placeholder="Contoh: https://images.unsplash.com/photo-... atau kosongkan"
                          value={artForm.image}
                          onChange={e => setArtForm({...artForm, image: e.target.value})}
                          className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                        />
                      </div>
                      <div>
                        <span className="block text-left text-[10px] font-semibold text-brand-gray-2 mb-1">Opsi B: Unggah Berkas dari Perangkat</span>
                        <div className="relative flex items-center justify-center border border-dashed border-brand-gray-3 hover:border-brand-red rounded-lg p-2 bg-brand-gray-5 h-11.5 transition-colors overflow-hidden">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={e => {
                              if (e.target.files && e.target.files[0]) {
                                handleImageUpload(e.target.files[0], 'article');
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                          />
                          <div className="text-[11px] font-bold text-brand-gray-1">
                            Pilih / Tarik Gambar Ke Sini
                          </div>
                        </div>
                      </div>
                    </div>
                    {artForm.image && (
                      <div className="mt-2 text-left flex items-center gap-3">
                        <div className="w-14 h-14 rounded-lg overflow-hidden border border-brand-gray-4 bg-brand-gray-5">
                          <img src={artForm.image} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        <div className="text-xs">
                          <span className="text-[10px] font-black text-brand-gray-2 uppercase block">Preview Aktif</span>
                          <button
                            type="button"
                            onClick={() => setArtForm({...artForm, image: ''})}
                            className="text-brand-red hover:underline font-extrabold text-[10px] uppercase cursor-pointer"
                          >
                            Hapus Foto
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Rangkuman Singkat (Excerpt)</label>
                    <textarea 
                      rows={2}
                      placeholder="Tuliskan 1-2 kalimat pemikat yang meringkas isi berita untuk pemirsa umum..."
                      value={artForm.excerpt}
                      onChange={e => setArtForm({...artForm, excerpt: e.target.value})}
                      className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red text-brand-black font-medium"
                    ></textarea>
                  </div>

                  {/* Multi-Select Tag Picker Chips */}
                  <div className="space-y-2 text-left">
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider">
                      Tag / Label Artikel (Pilih Tag yang Sesuai):
                    </label>
                    <div className="flex flex-wrap gap-2 p-3.5 bg-brand-gray-5/60 border border-brand-gray-4 rounded-xl min-h-[52px] items-center">
                      {tagsList.map((tag) => {
                        const currentSelected = (artForm.tags || '')
                          .split(',')
                          .map(t => t.trim())
                          .filter(Boolean);
                        const isSelected = currentSelected.includes(tag);

                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              let nextTags: string[];
                              if (isSelected) {
                                nextTags = currentSelected.filter(t => t !== tag);
                              } else {
                                nextTags = [...currentSelected, tag];
                              }
                              setArtForm({ ...artForm, tags: nextTags.join(', ') });
                            }}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 select-none ${
                              isSelected
                                ? 'bg-brand-red text-white border-brand-red shadow-2xs font-black'
                                : 'bg-white text-brand-gray-1 border-brand-gray-4 hover:border-brand-red hover:text-brand-red font-medium'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>#{tag}</span>
                          </button>
                        );
                      })}
                      {tagsList.length === 0 && (
                        <span className="text-xs text-brand-gray-2 italic">Belum ada master tag disetting. Silakan atur tag di bagian bawah menu Kelola Artikel.</span>
                      )}
                    </div>
                    <span className="text-[10px] text-brand-gray-2 block">
                      * Klik tombol badge tag di atas untuk memilih/membatalkan tag artikel ini. Anda dapat memilih beberapa tag sekaligus.
                    </span>
                  </div>

                  <div>
                    <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Isi Konten Artikel Lengkap</label>
                    <RichTextEditor 
                      value={artForm.content}
                      onChange={val => setArtForm({...artForm, content: val})}
                      placeholder="Tuliskan seluruh isi artikel ilmiah di sini..."
                    />
                  </div>
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => { setIsArticleFormOpen(false); setEditingArticle(null); }}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-3 px-6 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4.5 h-4.5" />
                    Terbitkan Artikel Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}
      {/* MODAL 3: CATEGORY EDIT/ADD FORM */}
      {isCategoryFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity" onClick={() => setIsCategoryFormOpen(false)}></div>
          
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden rounded-3xl bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-md w-full">
              
              <button
                onClick={() => setIsCategoryFormOpen(false)}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h2>

              <form onSubmit={handleSaveCategory} className="space-y-5 text-xs">
                
                <div>
                  <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1.5">Nama Kategori *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Digital Theodolite, Tips Kalibrasi, dll"
                    value={catForm.name}
                    onChange={e => setCatForm({...catForm, name: e.target.value})}
                    className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                  />
                </div>

                <div>
                  <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1.5">Tipe Fitur Kategori</label>
                  <select
                    value={catForm.type}
                    onChange={e => setCatForm({...catForm, type: e.target.value as any})}
                    className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black cursor-pointer"
                  >
                    <option value="product">Katalog Produk</option>
                    <option value="blog">Blog / Artikel</option>
                    <option value="project">Proyek / Portofolio</option>
                  </select>
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => { setIsCategoryFormOpen(false); setEditingCategory(null); }}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-6 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Simpan Kategori
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: BRAND EDIT/ADD FORM */}
      {isBrandFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity" onClick={() => setIsBrandFormOpen(false)}></div>
          
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden rounded-3xl bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-md w-full">
              
              <button
                onClick={() => setIsBrandFormOpen(false)}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6">
                {editingBrand ? 'Edit Brand / Pabrikan' : 'Tambah Brand Baru'}
              </h2>

              <form onSubmit={handleSaveBrand} className="space-y-5 text-xs">
                
                <div>
                  <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1.5">Nama Brand *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Topcon, Sokkia, Garmin, dll"
                    value={brandForm.name}
                    onChange={e => setBrandForm({...brandForm, name: e.target.value})}
                    className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                  />
                </div>

                <div>
                  <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1.5">Negara Asal / Origin</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Jepang, Amerika Serikat, dll"
                    value={brandForm.origin}
                    onChange={e => setBrandForm({...brandForm, origin: e.target.value})}
                    className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                  />
                </div>

                <div>
                  <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1.5">Link URL Logo Brand</label>
                  <input 
                    type="text" 
                    placeholder="Link URL gambar logo brand (opsional)"
                    value={brandForm.logo}
                    onChange={e => setBrandForm({...brandForm, logo: e.target.value})}
                    className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black"
                  />
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => { setIsBrandFormOpen(false); setEditingBrand(null); }}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-6 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Simpan Brand
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
