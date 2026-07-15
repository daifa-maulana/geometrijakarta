import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ARTICLES } from '../data';
import { Article, SiteSettings, CategoryItem } from '../types';
import { Search, Calendar, User, Tag, ArrowRight, BookOpen, X, Sparkles, Heart, Share2, Send } from 'lucide-react';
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
}

export default function Blog({ articles, siteSettings, categories }: BlogProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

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

  const filteredArticles = displayArticles.filter((art) => {
    const matchesCategory = activeCategory === 'Semua' || art.category === activeCategory;
    const matchesSearch = 
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.content.toLowerCase().includes(searchTerm.toLowerCase());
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
    const shareUrl = `${window.location.origin}${window.location.pathname}#blog-${article.id}`;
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
    const handleHashOpen = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash.startsWith('blog-')) {
        const artId = hash.replace('blog-', '');
        const targetArt = displayArticles.find(art => art.id === artId);
        if (targetArt) {
          setSelectedArticle(targetArt);
        }
      } else if (hash === 'blog' && selectedArticle) {
        setSelectedArticle(null);
      }
    };

    handleHashOpen();

    window.addEventListener('hashchange', handleHashOpen);
    return () => window.removeEventListener('hashchange', handleHashOpen);
  }, [displayArticles, selectedArticle]);

  const handleOpenArticle = (art: Article) => {
    setSelectedArticle(art);
    window.location.hash = `blog-${art.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseArticle = () => {
    setSelectedArticle(null);
    window.location.hash = 'blog';
  };

  return (
    <div className="w-full relative py-12 md:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 page-enter page-enter-active section-surface brand-pattern-subtle">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="border-b border-brand-gray-4 pb-8 mb-12 text-center space-y-4">
          <h1 className="font-geometr text-3xl sm:text-4xl text-brand-black tracking-tight leading-none pt-4">
            Blog Edukasi Juru Ukur
          </h1>
          <p className="text-xs text-brand-gray-2 max-w-2xl leading-relaxed mx-auto">
            Tips praktis merawat total station, mengoperasikan drone RTK, dan memahami standardisasi kalibrasi internasional secara gratis dari ahlinya.
          </p>
        </div>

        {/* Filters and Search toolbar */}
        <div className="bg-brand-gray-5 border border-brand-gray-4 rounded-xl p-5 mb-10 flex flex-col lg:flex-row gap-4 items-center">
          
          <div className="relative w-full lg:w-1/3 text-left">
            <input
              type="text"
              placeholder="Cari berita atau artikel ilmiah..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-brand-gray-4 p-3.5 pl-11 text-xs rounded-lg focus:border-brand-red focus:outline-none"
            />
            <Search className="w-4 h-4 text-brand-gray-3 absolute left-4 top-4" />
          </div>

          <div className="flex gap-2 overflow-x-auto w-full lg:w-2/3 no-scrollbar py-1">
            {blogCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`py-2 px-4 rounded-md text-xs font-display font-extrabold uppercase tracking-wider cursor-pointer whitespace-nowrap border transition-colors ${
                  activeCategory === cat
                    ? 'bg-brand-red border-brand-red text-white'
                    : 'bg-white border-brand-gray-4 text-brand-gray-1 hover:border-brand-red'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Articles List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {filteredArticles.map((art) => (
            <article
              key={art.id}
              onClick={() => handleOpenArticle(art)}
              className="bg-white border border-brand-gray-4 hover:border-brand-red rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                {/* Visual Thumbnail */}
                <div className="w-full min-h-[220px] bg-brand-gray-5 flex items-center justify-center relative border-b border-brand-gray-4 select-none overflow-hidden">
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

                  <h3 className="font-display font-black text-brand-black text-base leading-tight group-hover:text-brand-red transition-colors line-clamp-2">
                    {art.title}
                  </h3>

                  <p className="text-xs text-brand-gray-2 leading-relaxed line-clamp-3">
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

          {filteredArticles.length === 0 && (
            <div className="col-span-full text-center py-20 border border-dashed border-brand-gray-4 bg-brand-gray-5/40 rounded-xl space-y-4">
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

        {/* 3. FULL ARTICLE READER OVERLAY MODAL */}
        {selectedArticle && createPortal(
          <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
            {/* Background backdrop blur */}
            <div className="fixed inset-0 bg-brand-black/80 backdrop-blur-sm transition-opacity" onClick={handleCloseArticle}></div>

            {/* Reading Box Modal */}
            <div className="flex min-h-screen items-center justify-center p-4">
              <div className="relative transform overflow-hidden rounded-2xl bg-white border border-brand-gray-3 p-6 sm:p-10 text-left shadow-2xl transition-all my-8 max-w-3xl w-full">
                
                {/* Close Button top-right */}
                <button
                  onClick={handleCloseArticle}
                  className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5.5 h-5.5" />
                </button>

                {/* Article Header */}
                <div className="space-y-4 border-b border-brand-gray-4 pb-6 mb-6">
                  
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-brand-red">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Portal Geodesi &bull; {selectedArticle.category}</span>
                  </div>

                  <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-black leading-tight tracking-tight">
                    {selectedArticle.title}
                  </h2>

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

                {/* Visual Cover Banner */}
                <div className="w-full min-h-[260px] sm:min-h-[320px] rounded-xl overflow-hidden mb-6 border border-brand-gray-4 bg-brand-gray-5 flex items-center justify-center">
                  <img
                    src={selectedArticle.image || ARTICLE_CATEGORY_IMAGES[selectedArticle.category] || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'}
                    alt={selectedArticle.title}
                    className="max-w-full max-h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Content formatted text */}
                <div className="text-sm text-brand-gray-1 leading-relaxed space-y-4 max-h-[50vh] overflow-y-auto pr-3 no-scrollbar prose prose-slate">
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
                        // list items parsing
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
                        const shareUrl = `${window.location.origin}${window.location.pathname}#blog-${selectedArticle.id}`;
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
                      const shareUrl = `${window.location.origin}${window.location.pathname}#blog-${selectedArticle.id}`;
                      copyToClipboard(shareUrl);
                    }}
                    className="bg-brand-black hover:bg-brand-red text-white py-2.5 px-5 rounded font-display font-extrabold text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-0"
                  >
                    Salin Link Artikel
                  </button>
                </div>

              </div>
            </div>
          </div>,
        document.body
      )}

      </div>

      {/* Share Toast Notification */}
      {shareToast && (
        <div className="fixed top-6 right-6 z-9999 p-4 rounded-xl shadow-xl border bg-emerald-50 border-emerald-300 text-emerald-800 flex items-center gap-3 transition-all duration-300 transform translate-y-0">
          <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-semibold">Tautan artikel berhasil disalin ke clipboard!</span>
        </div>
      )}
    </div>
  );
}
