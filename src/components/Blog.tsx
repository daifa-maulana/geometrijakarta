import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ARTICLES } from '../data';
import { Article, SiteSettings, CategoryItem } from '../types';
import { Search, Calendar, User, Tag, ArrowRight, BookOpen, X, Sparkles, Heart, Share2, Send, Menu, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';


const ARTICLE_CATEGORY_IMAGES: Record<string, string> = {
  'Teknologi': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
  'Tips': 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=800',
  'Edukasi': 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
  'Produk': 'https://images.unsplash.com/photo-1535813547-99c456a41d4a?w=800'
};

interface BlogProps {
  articles?: Article[];
  siteSettings?: SiteSettings;
  categories: CategoryItem[];
  setCurrentPage?: (page: string) => void;
}

export default function Blog({ articles, siteSettings, categories, setCurrentPage }: BlogProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isReaderMobMenuOpen, setIsReaderMobMenuOpen] = useState(false);

  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  // Likes & comments kustom states
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [shareToast, setShareToast] = useState<boolean>(false);
  const [comments, setComments] = useState<Record<string, Array<{name: string; text: string; date: string}>>>({});
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');

  // Database integration states
  const [dbComments, setDbComments] = useState<Array<{ name: string; text: string; date: string }>>([]);
  const [dbLikes, setDbLikes] = useState<number>(0);
  const [dbLiked, setDbLiked] = useState<boolean>(false);

  const getFallbackComments = (artId: string) => {
    return comments[artId] || [];
  };

  const getFallbackLikes = (artId: string) => {
    return likes[artId] !== undefined ? likes[artId] : 0;
  };

  const fallbackLoad = (articleId: string) => {
    const localComms = comments[articleId] || getFallbackComments(articleId);
    setDbComments(localComms);

    const localLikes = likes[articleId] !== undefined ? likes[articleId] : getFallbackLikes(articleId);
    setDbLikes(localLikes);
  };

  // Sync likes and comments with Supabase when selectedArticle changes
  useEffect(() => {
    if (!selectedArticle) return;

    const articleId = selectedArticle.id;

    // Check local storage for like state
    const likedArticles = JSON.parse(localStorage.getItem('geometri_liked_articles') || '{}');
    setDbLiked(!!likedArticles[articleId]);

    const fetchInteractions = async () => {
      if (!supabase) {
        fallbackLoad(articleId);
        return;
      }

      try {
        // 1. Fetch comments
        const { data: commentsData, error: commentsError } = await supabase
          .from('article_comments')
          .select('name, comment, created_at')
          .eq('article_id', articleId)
          .order('created_at', { ascending: true });

        if (commentsError) {
          console.warn('Failed to load comments from Supabase:', commentsError.message);
          fallbackLoad(articleId);
          return;
        }

        // 2. Fetch likes count
        const { count, error: likesError } = await supabase
          .from('article_likes')
          .select('*', { count: 'exact', head: true })
          .eq('article_id', articleId);

        if (likesError) {
          console.warn('Failed to load likes from Supabase:', likesError.message);
          fallbackLoad(articleId);
          return;
        }

        const formattedComments = (commentsData || []).map((c: any) => ({
          name: c.name,
          text: c.comment,
          date: new Date(c.created_at).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
        }));

        setDbComments(formattedComments.length > 0 ? formattedComments : getFallbackComments(articleId));
        setDbLikes(count !== null ? count : getFallbackLikes(articleId));
      } catch (err) {
        console.error('Unexpected database fetch error:', err);
        fallbackLoad(articleId);
      }
    };

    fetchInteractions();
  }, [selectedArticle]);

  const handleAddComment = async (artId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!commentName.trim() || !commentText.trim()) return;

    const name = commentName.trim();
    const text = commentText.trim();

    const newComment = {
      name,
      text,
      date: 'Hari ini'
    };

    // Optimistic UI update
    setDbComments(prev => [...prev, newComment]);
    setCommentName('');
    setCommentText('');

    if (supabase) {
      try {
        const { error } = await supabase
          .from('article_comments')
          .insert({
            article_id: artId,
            name: name,
            comment: text
          });

        if (!error) {
          // Update local memory state too
          const currentComments = comments[artId] || getFallbackComments(artId);
          setComments({
            ...comments,
            [artId]: [...currentComments, newComment]
          });
          return;
        }
        console.warn('Database comment insert failed:', error.message);
      } catch (err) {
        console.error('Database comment insert error:', err);
      }
    }

    // Fallback if supabase not configured or failed
    const currentComments = comments[artId] || getFallbackComments(artId);
    setComments({
      ...comments,
      [artId]: [...currentComments, newComment]
    });
  };

  const handleToggleLike = async (artId: string) => {
    const nextLiked = !dbLiked;
    setDbLiked(nextLiked);

    let sessionId = localStorage.getItem('geometri_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      localStorage.setItem('geometri_session_id', sessionId);
    }

    // Update local storage
    const likedArticles = JSON.parse(localStorage.getItem('geometri_liked_articles') || '{}');
    if (nextLiked) {
      likedArticles[artId] = true;
    } else {
      delete likedArticles[artId];
    }
    localStorage.setItem('geometri_liked_articles', JSON.stringify(likedArticles));

    if (supabase) {
      try {
        if (nextLiked) {
          const { error } = await supabase
            .from('article_likes')
            .insert({ article_id: artId, ip_hash: sessionId });
          
          if (!error) {
            setDbLikes(prev => prev + 1);
            return;
          }
          console.warn('Database like insert failed:', error.message);
        } else {
          const { error } = await supabase
            .from('article_likes')
            .delete()
            .eq('article_id', artId)
            .eq('ip_hash', sessionId);
          
          if (!error) {
            setDbLikes(prev => Math.max(0, prev - 1));
            return;
          }
          console.warn('Database like delete failed:', error.message);
        }
      } catch (err) {
        console.error('Database like toggle error:', err);
      }
    }

    // Fallback if supabase not configured or failed
    const currentLikes = likes[artId] !== undefined ? likes[artId] : getFallbackLikes(artId);
    const updatedLikes = nextLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1);
    setLikes({
      ...likes,
      [artId]: updatedLikes
    });
    setDbLikes(updatedLikes);
  };

  const blogCategories = ['Semua', ...categories.filter((c) => c.type === 'blog').map((c) => c.name)];

  const displayArticles = articles !== undefined ? articles : ARTICLES;

  const defaultTags = ['AlatSurvey', 'Pemetaan', 'TotalStation', 'Topografi', 'Geospasial', 'GPSGeodetik', 'SurveyorIndonesia', 'Survey', 'RemoteSensing', 'UAV', 'Drone', 'GIS'];
  const blogTags = siteSettings?.blogTags && siteSettings.blogTags.length > 0 
    ? siteSettings.blogTags 
    : defaultTags;

  const filteredArticles = displayArticles.filter((art) => {
    const matchesCategory = activeCategory === 'Semua' || art.category === activeCategory;
    
    const titleText = art.title || '';
    const excerptText = art.excerpt || '';
    const contentText = art.content || '';
    const tagsText = art.tags || '';
    
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      titleText.toLowerCase().includes(term) ||
      excerptText.toLowerCase().includes(term) ||
      contentText.toLowerCase().includes(term) ||
      tagsText.toLowerCase().includes(term);
      
    return matchesCategory && matchesSearch;
  });

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setShareToast(true);
          setTimeout(() => setShareToast(false), 3000);
        })
        .catch(err => {
          console.error('Failed to copy using navigator:', err);
          fallbackCopy(text);
        });
    } else {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text: string) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.top = '0';
      textArea.style.left = '0';
      textArea.style.position = 'fixed';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        setShareToast(true);
        setTimeout(() => setShareToast(false), 3000);
      } else {
        console.warn('Fallback copy failed');
      }
    } catch (err) {
      console.error('Fallback copy error:', err);
    }
  };

  const handleSystemShare = async (article: Article) => {
    const shareUrl = `${window.location.origin}/blog/${article.id}`;
    const shareData = {
      title: article.title,
      text: `Baca artikel "${article.title}" oleh ${article.author} di Geometri Jakarta`,
      url: shareUrl,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          copyToClipboard(shareUrl);
        }
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  useEffect(() => {
    const handleUrlOpen = () => {
      const pathname = window.location.pathname;
      if (pathname.startsWith('/blog/')) {
        const artId = pathname.replace('/blog/', '');
        const cleanId = artId.endsWith('/') ? artId.slice(0, -1) : artId;
        const targetArt = displayArticles.find(art => art.id === cleanId);
        if (targetArt) {
          setSelectedArticle(targetArt);
        }
      } else if (pathname === '/blog' || pathname === '/blog/') {
        if (selectedArticle) {
          setSelectedArticle(null);
        }
      }
    };

    handleUrlOpen();

    window.addEventListener('popstate', handleUrlOpen);
    return () => window.removeEventListener('popstate', handleUrlOpen);
  }, [displayArticles, selectedArticle]);

  useEffect(() => {
    if (selectedArticle) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedArticle]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedArticle?.id]);

  const handleOpenArticle = (art: Article) => {
    setSelectedArticle(art);
    window.history.pushState(null, '', `/blog/${art.id}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseArticle = () => {
    setSelectedArticle(null);
    window.history.pushState(null, '', '/blog');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const getCategoryCount = (catName: string) => {
    if (catName === 'Semua') return displayArticles.length;
    return displayArticles.filter((art) => art.category === catName).length;
  };

  const categoriesToRender = activeCategory === 'Semua'
    ? blogCategories.filter((cat) => cat !== 'Semua')
    : [activeCategory];

  return (
    <div className="w-full relative py-12 md:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active section-surface brand-pattern-subtle">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Page Header */}
        <div className="border-b border-brand-gray-4 pb-8 text-center space-y-4">
          <h1 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-none pt-4 uppercase">
            BLOG & EDUKASI
          </h1>
          <p className="text-xs text-brand-gray-2 max-w-2xl leading-relaxed mx-auto">
            Tips praktis merawat total station, mengoperasikan drone RTK, dan memahami standardisasi kalibrasi internasional secara gratis dari ahlinya.
          </p>
        </div>

        {/* 2. MAIN BLOG 2-COLUMN GRID WITH STICKY SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left items-start">
          
          {/* MOBILE FILTER BAR (lg:hidden) - DROPDOWN & SEARCH */}
          <div className="lg:hidden space-y-4 bg-white border border-brand-gray-4 rounded-2xl p-4.5 shadow-xs">
            <div className="flex border border-brand-gray-4 rounded-xl overflow-hidden bg-brand-gray-5/60 focus-within:border-brand-red transition-colors">
              <input
                type="text"
                placeholder="Cari artikel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent px-3.5 py-2.5 text-xs text-brand-black placeholder-brand-gray-3 focus:outline-none font-medium"
              />
              <button className="bg-brand-red text-white px-4 flex items-center justify-center cursor-pointer border-0">
                <Search className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider">Pilih Kategori Artikel:</label>
              <div className="relative">
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="w-full bg-brand-gray-5 border border-brand-gray-4 py-2.5 px-3 text-xs rounded-xl font-bold text-brand-black focus:border-brand-red focus:outline-none cursor-pointer appearance-none"
                >
                  {blogCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'Semua' ? 'Semua Artikel' : cat} ({getCategoryCount(cat)})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-brand-gray-2 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Quick Mobile Tags */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-brand-gray-4/60">
              {blogTags.slice(0, 5).map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSearchTerm(tag)}
                  className="px-2 py-0.5 rounded-full border border-brand-gray-4 bg-brand-gray-5 text-brand-gray-1 text-[9px] font-semibold cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* DESKTOP STICKY SIDEBAR (lg:col-span-3) - COMPACT WIDTH */}
          <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 self-start space-y-5 z-10">
            <div className="bg-white border border-brand-gray-4 rounded-2xl p-4.5 sm:p-5 shadow-xs space-y-5 text-brand-black">
              
              {/* 1. Search Box */}
              <div className="space-y-1.5 text-left">
                <span className="block text-[10px] font-black uppercase text-brand-gray-2 tracking-wider">Cari Artikel</span>
                <div className="flex border border-brand-gray-4 rounded-xl overflow-hidden bg-brand-gray-5/60 focus-within:border-brand-red transition-colors">
                  <input
                    type="text"
                    placeholder="Ketik kata kunci..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent px-3 py-2 text-xs text-brand-black placeholder-brand-gray-3 focus:outline-none font-medium"
                  />
                  <button className="bg-brand-red text-white px-3 flex items-center justify-center cursor-pointer hover:bg-brand-black transition-colors border-0">
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 2. Category Filter List */}
              <div className="space-y-2.5 text-left">
                <div className="flex items-center gap-1.5 border-b border-brand-gray-4 pb-2">
                  <div className="w-1 h-3.5 bg-brand-red rounded-full"></div>
                  <span className="block text-[10px] font-black uppercase text-brand-black tracking-wider">Kategori</span>
                </div>
                <div className="divide-y divide-brand-gray-4/40">
                  {blogCategories.map((cat) => {
                    const count = getCategoryCount(cat);
                    const isActive = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`w-full py-2 flex items-center justify-between text-left text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer border-0 bg-transparent px-0 ${
                          isActive ? 'text-brand-red font-black' : 'text-brand-gray-1 hover:text-brand-red'
                        }`}
                      >
                        <span className="truncate pr-1">{cat === 'Semua' ? 'Semua Artikel' : cat}</span>
                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[9px] font-black border shrink-0 transition-colors ${
                          isActive 
                            ? 'bg-brand-red text-white border-brand-red' 
                            : 'bg-brand-red-pale text-brand-red border-brand-red-light'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Artikel Terbaru */}
              <div className="space-y-2.5 text-left pt-2 border-t border-brand-gray-4">
                <div className="flex items-center gap-1.5 border-b border-brand-gray-4 pb-2">
                  <div className="w-1 h-3.5 bg-brand-red rounded-full"></div>
                  <span className="block text-[10px] font-black uppercase text-brand-black tracking-wider">Artikel Terbaru</span>
                </div>
                <div className="space-y-2.5">
                  {displayArticles.slice(0, 3).map((latestArt) => (
                    <div
                      key={latestArt.id}
                      onClick={() => handleOpenArticle(latestArt)}
                      className="group flex gap-2.5 items-center cursor-pointer p-1.5 rounded-xl hover:bg-brand-gray-5 transition-all border border-transparent hover:border-brand-gray-4"
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-brand-gray-5 border border-brand-gray-4 shrink-0 flex items-center justify-center">
                        <img
                          src={latestArt.image || ARTICLE_CATEGORY_IMAGES[latestArt.category] || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'}
                          alt={latestArt.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-bold text-[11px] text-brand-black group-hover:text-brand-red transition-colors line-clamp-2 leading-snug">
                          {latestArt.title}
                        </h4>
                        <div className="flex items-center gap-1 text-[9px] text-brand-gray-3 mt-0.5 font-semibold">
                          <Calendar className="w-2.5 h-2.5 text-brand-red shrink-0" />
                          <span>{latestArt.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Tag Chips */}
              <div className="space-y-2 text-left pt-2 border-t border-brand-gray-4">
                <span className="block text-[10px] font-black uppercase text-brand-gray-2 tracking-wider">Tag Populer</span>
                <div className="flex flex-wrap gap-1">
                  {blogTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSearchTerm(tag)}
                      className="px-2 py-0.5 rounded-full border border-brand-gray-4 bg-brand-gray-5 hover:bg-brand-red-pale/20 hover:border-brand-red hover:text-brand-red text-brand-gray-1 text-[9px] font-semibold transition-colors cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* MAIN ARTICLES LIST GRID (lg:col-span-9) */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Grid of Articles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((art) => (
                <article
                  key={art.id}
                  onClick={() => handleOpenArticle(art)}
                  className="bg-white border border-brand-gray-4 hover:border-brand-red rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    {/* Visual Thumbnail */}
                    <div className="w-full min-h-[180px] bg-brand-gray-5 flex items-center justify-center relative border-b border-brand-gray-4 select-none overflow-hidden">
                      <img
                        src={art.image || ARTICLE_CATEGORY_IMAGES[art.category] || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'}
                        alt={art.title}
                        className="max-w-full max-h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-3 left-3 bg-brand-red text-white text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider">
                        {art.category}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-3 text-[10px] text-brand-gray-2 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-red" />
                          {art.date}
                        </span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-brand-red" />
                          Oleh: {art.author.split(' ')[0]}
                        </span>
                      </div>

                      <h3 className="font-display font-black text-brand-black text-sm md:text-base leading-tight group-hover:text-brand-red transition-colors line-clamp-2">
                        {art.title}
                      </h3>

                      <p className="text-[11px] text-brand-gray-2 leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenArticle(art);
                      }}
                      className="text-xs font-display font-black text-brand-red uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all cursor-pointer bg-transparent border-0"
                    >
                      Baca Selengkapnya
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                </article>
              ))}
            </div>

            {/* Fallback when NO articles match at all */}
            {filteredArticles.length === 0 && (
              <div className="text-center py-20 border border-dashed border-brand-gray-4 bg-brand-gray-5/40 rounded-xl space-y-4">
                <span className="text-4xl block">📚</span>
                <h4 className="font-display font-black text-lg text-brand-gray-1">Tidak ada artikel edukasi ditemukan</h4>
                <p className="text-xs text-brand-gray-2 max-w-sm mx-auto">Silakan kosongkan filter pencarian Anda atau kembalilah di lain hari.</p>
                <button 
                  onClick={() => { setSearchTerm(''); setActiveCategory('Semua'); }}
                  className="bg-brand-black hover:bg-brand-red text-white py-2 px-4 rounded text-xs font-bold"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. FULL ARTICLE READER OVERLAY MODAL */}
        {selectedArticle && createPortal(
          <div className="fixed inset-0 z-50 bg-white flex flex-col page-enter page-enter-active text-left" role="dialog" aria-modal="true">
            {/* Full Site Header matching Header.tsx with Exit Blog Button */}
            <header className="w-full sticky top-0 z-40 bg-white border-b-3 border-brand-red shadow-sm shrink-0">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                
                {/* Logo Brand */}
                <div 
                  className="flex items-center gap-3 cursor-pointer select-none" 
                  onClick={() => { handleCloseArticle(); if (setCurrentPage) setCurrentPage('home'); }}
                >
                  <img
                    src="/img/web_logo_jakarta.png"
                    alt="Geometri Jakarta"
                    className="h-11 w-auto object-contain"
                  />
                </div>

                {/* Desktop Navigation Links matching Header.tsx */}
                <nav className="hidden lg:flex items-center gap-2">
                  {[
                    { label: 'Beranda', id: 'home' },
                    { label: 'Tentang Kami', id: 'about' },
                    { label: 'Layanan', id: 'service' },
                    { label: 'Katalog Produk', id: 'product' },
                    { label: 'Portofolio', id: 'portfolio' },
                    { label: 'Blog & Edukasi', id: 'blog' },
                    { label: 'Kontak', id: 'contact' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        handleCloseArticle();
                        if (setCurrentPage) setCurrentPage(item.id);
                      }}
                      className={`px-3 py-2 rounded-md font-bold text-sm tracking-wide transition-all duration-150 cursor-pointer border-0 ${
                        item.id === 'blog'
                          ? 'text-brand-red bg-brand-red-pale'
                          : 'text-brand-gray-1 hover:text-brand-red hover:bg-brand-gray-5'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </nav>

                {/* Exit / Close Article Button */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleCloseArticle}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-red hover:bg-brand-black text-white font-display font-extrabold text-xs tracking-wider uppercase shadow-sm transition-all duration-200 cursor-pointer border-0"
                    title="Keluar dari Artikel Blog"
                  >
                    <X className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Tutup Bacaan</span>
                  </button>

                  {/* Mobile Menu Toggle */}
                  <button
                    onClick={() => setIsReaderMobMenuOpen(!isReaderMobMenuOpen)}
                    className="lg:hidden p-2 text-brand-black hover:text-brand-red focus:outline-none cursor-pointer border-0 bg-transparent"
                    aria-label="Toggle Menu"
                  >
                    {isReaderMobMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                  </button>
                </div>
              </div>

              {/* Mobile Drawer Menu inside Reader Header */}
              {isReaderMobMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsReaderMobMenuOpen(false)} />
                  <div className="absolute top-0 right-0 w-4/5 max-w-sm h-full bg-white shadow-2xl border-l-[6px] border-brand-red p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-8 border-b pb-4">
                      <img src="/img/web_logo_jakarta.png" alt="Geometri Jakarta" className="h-9 w-auto object-contain" />
                      <button onClick={() => setIsReaderMobMenuOpen(false)} className="p-2 border-0 bg-transparent"><X className="w-6 h-6 text-brand-gray-1" /></button>
                    </div>
                    <div className="flex flex-col gap-3 flex-grow my-auto">
                      {[
                        { label: 'Beranda', id: 'home' },
                        { label: 'Tentang Kami', id: 'about' },
                        { label: 'Layanan', id: 'service' },
                        { label: 'Katalog Produk', id: 'product' },
                        { label: 'Portofolio', id: 'portfolio' },
                        { label: 'Blog & Edukasi', id: 'blog' },
                        { label: 'Kontak', id: 'contact' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setIsReaderMobMenuOpen(false);
                            handleCloseArticle();
                            if (setCurrentPage) setCurrentPage(item.id);
                          }}
                          className={`py-3 px-4 text-left font-display font-extrabold text-lg rounded-lg transition-colors cursor-pointer border-0 ${
                            item.id === 'blog'
                              ? 'text-brand-red bg-brand-red-pale border-l-4 border-brand-red'
                              : 'text-brand-gray-1 hover:text-brand-red hover:bg-brand-gray-5'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </header>

            {/* Scrollable Main Content Container in Grid Layout */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto bg-brand-surface brand-pattern-subtle">
              <div className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                  {/* MAIN ARTICLE CONTENT (lg:col-span-8) */}
                  <main className="lg:col-span-8 bg-white border border-brand-gray-4 rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
                    
                    {/* Article Header (Category, Title, Date, Author) */}
                    <div className="space-y-4 border-b border-brand-gray-4 pb-6">
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-brand-red">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Portal Geodesi &bull; {selectedArticle.category}</span>
                      </div>

                      <h1 className="font-display font-black text-2xl sm:text-3xl text-brand-black leading-tight tracking-tight">
                        {selectedArticle.title}
                      </h1>

                      <div className="flex items-center gap-4 text-xs text-brand-gray-2 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-brand-red" />
                          {selectedArticle.date}
                        </span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4 text-brand-red" />
                          Penulis: {selectedArticle.author}
                        </span>
                      </div>
                    </div>

                    {/* Visual Cover Banner Image */}
                    <div className="w-full min-h-[260px] sm:min-h-[360px] rounded-xl overflow-hidden border border-brand-gray-4 bg-brand-gray-5 flex items-center justify-center">
                      <img
                        src={selectedArticle.image || ARTICLE_CATEGORY_IMAGES[selectedArticle.category] || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'}
                        alt={selectedArticle.title}
                        className="max-w-full max-h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Content formatted text */}
                    <div className="text-sm text-brand-gray-1 leading-relaxed space-y-4 prose prose-slate">
                      {selectedArticle.content.includes('<') && selectedArticle.content.includes('>') ? (
                        <div className="prose-rich-text" dangerouslySetInnerHTML={{ __html: selectedArticle.content }} />
                      ) : (
                        selectedArticle.content.split('\n\n').map((para, i) => {
                          if (para.startsWith('###')) {
                            return (
                              <h4 key={i} className="font-display font-black text-base text-brand-black uppercase tracking-wide pt-4 border-l-2 border-brand-red pl-2.5">
                                {para.replace('###', '').trim()}
                              </h4>
                            );
                          }
                          if (para.startsWith('-') || para.startsWith('*')) {
                            return (
                              <ul key={i} className="list-disc pl-5 space-y-2 mt-2">
                                {para.split('\n').map((li, idx) => (
                                  <li key={idx} className="text-xs">{li.replace(/^[\s-*]+/, '').trim()}</li>
                                ))}
                              </ul>
                            );
                          }
                          if (para.match(/^\d+\./)) {
                            return (
                              <ol key={i} className="list-decimal pl-5 space-y-2 mt-2">
                                {para.split('\n').map((li, idx) => (
                                  <li key={idx} className="text-xs">{li.replace(/^\s*\d+\.\s*/, '').trim()}</li>
                                ))}
                              </ol>
                            );
                          }
                          return <p key={i}>{para}</p>;
                        })
                      )}
                    </div>

                    {/* LIKE & SHARE BAR */}
                    <div className="border-t border-b border-brand-gray-4 py-3.5 my-6 flex items-center justify-between">
                      <button 
                        onClick={() => handleToggleLike(selectedArticle.id)}
                        className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer bg-transparent border-0 outline-none ${
                          dbLiked 
                            ? 'text-brand-red font-black' 
                            : 'text-brand-gray-2 hover:text-brand-red font-black'
                        }`}
                      >
                        <Heart className={`w-5 h-5 transition-transform active:scale-125 ${dbLiked ? 'fill-brand-red text-brand-red' : ''}`} />
                        <span>{dbLikes} Likes</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleSystemShare(selectedArticle)}
                          className="flex items-center gap-1.5 py-1.5 px-3 bg-brand-red-pale hover:bg-brand-red/10 border border-brand-red/10 rounded-lg text-brand-red font-display font-extrabold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          title="Bagikan Artikel"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Bagikan</span>
                        </button>

                        <button 
                          onClick={() => {
                            const shareUrl = `${window.location.origin}/blog/${selectedArticle.id}`;
                            copyToClipboard(shareUrl);
                          }}
                          className="flex items-center gap-1.5 py-1.5 px-3 bg-brand-gray-5 hover:bg-brand-gray-4 border border-brand-gray-4 rounded-lg text-brand-gray-1 font-display font-extrabold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          title="Salin Tautan"
                        >
                          <ArrowRight className="w-3.5 h-3.5 rotate-45" />
                          <span>Salin Link</span>
                        </button>
                      </div>
                    </div>

                    {/* COMMENTS SECTION */}
                    <div className="space-y-4 my-6">
                      <h4 className="font-display font-black text-xs text-brand-black uppercase tracking-wider border-l-2 border-brand-red pl-2">
                        Diskusi &amp; Komentar ({dbComments.length})
                      </h4>

                      {/* Comment List */}
                      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                        {dbComments.map((comment, index) => (
                          <div key={index} className="bg-brand-gray-5/50 border border-brand-gray-4/45 p-3 rounded-xl flex items-start gap-3 text-left">
                            <div className="w-8 h-8 rounded-full bg-brand-red-pale border border-brand-red/10 flex items-center justify-center shrink-0 text-brand-red font-bold text-xs uppercase">
                              {comment.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-baseline gap-2">
                                <span className="text-xs font-black text-brand-black truncate">{comment.name}</span>
                                <span className="text-[9px] text-brand-gray-2/70 font-semibold">{comment.date}</span>
                              </div>
                              <p className="text-xs text-brand-gray-1 mt-1 leading-relaxed">
                                {comment.text}
                              </p>
                            </div>
                          </div>
                        ))}

                        {dbComments.length === 0 && (
                          <div className="text-center py-6 bg-brand-gray-5/30 border border-dashed border-brand-gray-4 rounded-xl">
                            <p className="text-xs text-brand-gray-2">Belum ada komentar. Jadilah yang pertama berkomentar!</p>
                          </div>
                        )}
                      </div>

                      {/* Add Comment Form */}
                      <form onSubmit={(e) => handleAddComment(selectedArticle.id, e)} className="bg-brand-gray-5 border border-brand-gray-4 p-4 rounded-xl space-y-3">
                        <span className="text-[10px] font-black uppercase text-brand-gray-2 tracking-wider block">Tambah Komentar Anda</span>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-1">
                            <input 
                              type="text" 
                              placeholder="Nama Anda"
                              required
                              value={commentName}
                              onChange={e => setCommentName(e.target.value)}
                              className="w-full bg-white border border-brand-gray-4 p-2 text-xs rounded-lg focus:border-brand-red focus:outline-none font-semibold text-brand-black"
                            />
                          </div>
                          <div className="sm:col-span-3 flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Tulis komentar Anda di sini..."
                              required
                              value={commentText}
                              onChange={e => setCommentText(e.target.value)}
                              className="flex-1 bg-white border border-brand-gray-4 p-2 text-xs rounded-lg focus:border-brand-red focus:outline-none font-semibold text-brand-black"
                            />
                            <button 
                              type="submit"
                              className="bg-brand-red hover:bg-brand-red-hover text-white p-2 rounded-lg cursor-pointer transition-colors flex items-center justify-center shrink-0"
                              title="Kirim Komentar"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>

                    {/* Reader Footer action block */}
                    <div className="border-t border-brand-gray-4 pt-6 mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 bg-brand-gray-5 p-5 rounded-lg">
                      <div className="flex gap-2 items-center text-center sm:text-left">
                        <Sparkles className="w-4.5 h-4.5 text-brand-red flex-shrink-0 animate-spin" />
                        <div>
                          <strong className="text-xs font-black uppercase text-brand-black block">Bagikan Ilmu Pemetaan Ini:</strong>
                          <span className="text-[10px] text-brand-gray-2 block">Dukung sesama juru ukur tanah Indonesia</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/blog/${selectedArticle.id}`;
                          copyToClipboard(shareUrl);
                        }}
                        className="bg-brand-black hover:bg-brand-red text-white py-2.5 px-5 rounded font-display font-extrabold text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-0"
                      >
                        Salin Link Artikel
                      </button>
                    </div>

                  </main>

                  {/* SIDEBAR COLUMN (lg:col-span-4) */}
                  <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                    
                    {/* Card 1: Artikel Terkait / Rekomendasi Grid List */}
                    <div className="bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-brand-gray-4 pb-3">
                        <h3 className="font-display font-black text-xs text-brand-black uppercase tracking-wider flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-brand-red" />
                          Artikel Lainnya
                        </h3>
                        <span className="text-[10px] font-bold text-brand-gray-2 uppercase">{displayArticles.length - 1} Post</span>
                      </div>

                      <div className="space-y-3">
                        {displayArticles
                          .filter(a => a.id !== selectedArticle.id)
                          .slice(0, 4)
                          .map((relatedArt) => (
                            <div 
                              key={relatedArt.id}
                              onClick={() => handleOpenArticle(relatedArt)}
                              className="group flex gap-3 items-center cursor-pointer p-2.5 rounded-xl hover:bg-brand-gray-5 transition-all border border-transparent hover:border-brand-gray-4"
                            >
                              <div className="w-16 h-16 rounded-lg overflow-hidden bg-brand-gray-5 border border-brand-gray-4 shrink-0 flex items-center justify-center">
                                <img 
                                  src={relatedArt.image || ARTICLE_CATEGORY_IMAGES[relatedArt.category]} 
                                  alt={relatedArt.title}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-[9px] font-extrabold uppercase text-brand-red tracking-wider block">
                                  {relatedArt.category}
                                </span>
                                <h4 className="font-display font-bold text-xs text-brand-black group-hover:text-brand-red transition-colors line-clamp-2 leading-snug">
                                  {relatedArt.title}
                                </h4>
                                <span className="text-[9px] text-brand-gray-3 block mt-0.5 font-medium">
                                  {relatedArt.date}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Card 2: CTA WhatsApp / Banner Layanan */}
                    <div className="bg-gradient-to-br from-brand-black to-brand-gray-1 text-white border border-brand-gray-1 rounded-2xl p-6 shadow-md space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/20 rounded-full blur-2xl pointer-events-none"></div>
                      <span className="bg-brand-red text-white text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider inline-block">
                        Layanan Geometri Jakarta
                      </span>
                      <h4 className="font-display font-black text-sm sm:text-base leading-tight">
                        Butuh Sewa, Kalibrasi, atau Beli Alat Survey?
                      </h4>
                      <p className="text-xs text-brand-gray-3 leading-relaxed">
                        Tim teknisi profesional Geometri Jakarta siap melayani kebutuhan peralatan geodesi Anda.
                      </p>
                      <a
                        href="https://wa.me/6281315124895?text=Halo%20Geometri%20Jakarta,%20saya%20membaca%20artikel%20dan%20ingin%20konsultasi%20layanan"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-display font-extrabold text-xs uppercase tracking-wider py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg no-underline"
                      >
                        <span>Konsultasi Gratis via WA</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>

                    {/* Card 3: Tombol Tutup Bacaan */}
                    <div className="bg-white border border-brand-gray-4 rounded-2xl p-5 shadow-xs text-center space-y-3">
                      <p className="text-xs text-brand-gray-2 font-medium">
                        Ingin kembali ke daftar artikel blog?
                      </p>
                      <button
                        onClick={handleCloseArticle}
                        className="w-full py-2.5 px-4 bg-brand-red hover:bg-brand-black text-white rounded-xl font-display font-extrabold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 border-0"
                      >
                        <X className="w-4 h-4" />
                        <span>Keluar dari Artikel</span>
                      </button>
                    </div>

                  </aside>

                </div>
              </div>
            </div>
          </div>,
        document.body
      )}

      </div>

      {/* Share Toast Notification */}
      {shareToast && (
        <div className="fixed top-6 right-6 p-4 rounded-xl shadow-xl border bg-emerald-50 border-emerald-300 text-emerald-800 flex items-center gap-3 transition-all duration-300 transform translate-y-0" style={{ zIndex: 9999 }}>
          <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-semibold">Tautan artikel berhasil disalin ke clipboard!</span>
        </div>
      )}
    </div>
  );
}
