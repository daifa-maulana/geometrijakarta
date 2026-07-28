import React, { useEffect, useRef, useState } from 'react';
import {
  SiteSettings,
  ServiceDetail,
  Branch,
  HeroSlide,
  BrandItem,
  Partner,
} from '../../types';
import {
  saveBranches as persistBranches,
  saveServices as persistServices,
  saveSiteSettings as persistSiteSettings,
  saveBrandsData as persistBrands,
  savePartnersData as persistPartners,
} from '../../lib/supabaseContent';
import { DEFAULT_SITE_SETTINGS } from '../../lib/siteContent';
import ImageUploadField from './ImageUploadField';
import {
  Plus, Edit, Trash2, Save, X, Home, Wrench, MapPin, FolderKanban, Phone, Award, Globe, ChevronDown
} from 'lucide-react';
import { createPortal } from 'react-dom';

type ContentTab = 'beranda' | 'layanan' | 'cabang' | 'kontak' | 'brands';

interface AdminSiteContentProps {
  siteSettings: SiteSettings;
  setSiteSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  services: ServiceDetail[];
  setServices: React.Dispatch<React.SetStateAction<ServiceDetail[]>>;
  branches: Branch[];
  setBranches: React.Dispatch<React.SetStateAction<Branch[]>>;
  brands: BrandItem[];
  setBrands: React.Dispatch<React.SetStateAction<BrandItem[]>>;
  partners: Partner[];
  setPartners: React.Dispatch<React.SetStateAction<Partner[]>>;
  showNotif: (message: string, type?: 'success' | 'error') => void;
  activeTab: ContentTab;
  setActiveTab: React.Dispatch<React.SetStateAction<ContentTab>>;
}

export default function AdminSiteContent({
  siteSettings,
  setSiteSettings,
  services,
  setServices,
  branches,
  setBranches,
  brands,
  setBrands,
  partners,
  setPartners,
  showNotif,
  activeTab,
  setActiveTab,
}: AdminSiteContentProps) {

  const saveSettings = async (updated: SiteSettings) => {
    setSiteSettings(updated);
    try {
      await persistSiteSettings(updated);
      showNotif('Pengaturan halaman berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan pengaturan halaman ke Supabase.', 'error');
    }
  };

  const saveServices = async (updated: ServiceDetail[]) => {
    setServices(updated);
    try {
      await persistServices(updated);
      showNotif('Data layanan berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan data layanan ke Supabase.', 'error');
    }
  };

  const saveBranches = async (updated: Branch[]) => {
    setBranches(updated);
    try {
      await persistBranches(updated);
      showNotif('Data cabang berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan data cabang ke Supabase.', 'error');
    }
  };


  const saveBrands = async (updated: BrandItem[]) => {
    setBrands(updated);
    try {
      await persistBrands(updated);
      showNotif('Data brand berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan brand ke Supabase.', 'error');
    }
  };

  const savePartners = async (updated: Partner[]) => {
    setPartners(updated);
    try {
      await persistPartners(updated);
      showNotif('Data mitra berhasil disimpan!');
    } catch {
      showNotif('Gagal menyimpan mitra ke Supabase.', 'error');
    }
  };
  return (
    <div className="space-y-6">

      {activeTab === 'beranda' && (
        <BerandaTab
          settings={siteSettings}
          onSave={saveSettings}
          showNotif={showNotif}
        />
      )}
      {activeTab === 'layanan' && (
        <LayananTab services={services} onSave={saveServices} showNotif={showNotif} />
      )}
      {activeTab === 'cabang' && (
        <CabangTab branches={branches} onSave={saveBranches} showNotif={showNotif} />
      )}
      {activeTab === 'brands' && (
        <BrandsMitraTab
          settings={siteSettings}
          onSaveSettings={saveSettings}
          brands={brands}
          onSaveBrands={saveBrands}
          partners={partners}
          onSavePartners={savePartners}
          showNotif={showNotif}
        />
      )}
      {activeTab === 'kontak' && (
        <KontakTab settings={siteSettings} onSave={saveSettings} showNotif={showNotif} />
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  autoFocus?: boolean;
}) {
  const cls =
    'w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black';
  return (
    <div>
      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">
        {label}
      </label>
      {multiline ? (
        <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={cls} autoFocus={autoFocus} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={cls} autoFocus={autoFocus} />
      )}
    </div>
  );
}

function BerandaTab({
  settings,
  onSave,
  showNotif,
}: {
  settings: SiteSettings;
  onSave: (s: SiteSettings) => void;
  showNotif: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [showSlideModal, setShowSlideModal] = useState(false);
  const [slideType, setSlideType] = useState<'foreground' | 'background'>('foreground');
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [slideForm, setSlideForm] = useState<HeroSlide>({ id: 0, src: '', alt: '', caption: '' });

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateHero = (patch: Partial<typeof draft.hero>) =>
    setDraft((d) => ({ ...d, hero: { ...d.hero, ...patch } }));
  const updateHome = (patch: Partial<typeof draft.home>) =>
    setDraft((d) => ({ ...d, home: { ...d.home, ...patch } }));
  const updateAbout = (patch: Partial<typeof draft.about>) =>
    setDraft((d) => ({ ...d, about: { ...d.about, ...patch } }));

  const openSlideForm = (slide?: HeroSlide, type: 'foreground' | 'background' = 'foreground') => {
    setSlideType(type);
    if (slide) {
      setEditingSlide(slide);
      setSlideForm({ ...slide });
    } else {
      setEditingSlide(null);
      setSlideForm({ id: Date.now(), src: '', alt: '', caption: '' });
    }
    setShowSlideModal(true);
  };

  const saveSlide = () => {
    if (!slideForm.src.trim()) {
      showNotif('Gambar slide wajib diisi!', 'error');
      return;
    }
    if (slideType === 'foreground') {
      const slides = editingSlide
        ? draft.hero.slides.map((s) => (s.id === editingSlide.id ? slideForm : s))
        : [...draft.hero.slides, slideForm];
      updateHero({ slides });
    } else {
      const currentBgSlides = draft.hero.bgSlides || [];
      const bgSlides = editingSlide
        ? currentBgSlides.map((s) => (s.id === editingSlide.id ? slideForm : s))
        : [...currentBgSlides, slideForm];
      updateHero({ bgSlides });
    }
    setShowSlideModal(false);
    setEditingSlide(null);
    showNotif('Slide hero disimpan!');
  };

  const closeSlideModal = () => {
    setShowSlideModal(false);
    setEditingSlide(null);
  };

  const deleteSlide = (id: number, type: 'foreground' | 'background' = 'foreground') => {
    if (window.confirm('Hapus slide ini?')) {
      if (type === 'foreground') {
        updateHero({ slides: draft.hero.slides.filter((s) => s.id !== id) });
      } else {
        const currentBgSlides = draft.hero.bgSlides || [];
        updateHero({ bgSlides: currentBgSlides.filter((s) => s.id !== id) });
      }
      showNotif('Slide dihapus.');
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Hero Foreground Slideshow */}
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Hero Slider (Katalog Kanan)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {draft.hero.slides.map((slide) => (
            <div key={slide.id} className="relative group">
              <div className="aspect-video bg-brand-gray-5 rounded-lg overflow-hidden border border-brand-gray-4">
                {slide.src ? (
                  <img src={slide.src} alt={slide.alt} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-gray-3 text-xs">No Image</div>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => openSlideForm(slide, 'foreground')} className="flex-1 bg-brand-gray-5 hover:bg-brand-gray-4 border border-brand-gray-4 py-2 px-3 rounded-lg text-[10px] font-bold uppercase cursor-pointer">
                  <Edit className="w-3 h-3 inline mr-1" /> Edit
                </button>
                <button onClick={() => deleteSlide(slide.id, 'foreground')} className="bg-rose-50 hover:bg-rose-100 border border-rose-100 py-2 px-3 rounded-lg cursor-pointer">
                  <Trash2 className="w-3 h-3 text-brand-red" />
                </button>
              </div>
            </div>
          ))}
          <button onClick={() => openSlideForm(undefined, 'foreground')} className="aspect-video bg-brand-gray-5 hover:bg-brand-gray-4 border-2 border-dashed border-brand-gray-4 rounded-lg flex flex-col items-center justify-center cursor-pointer">
            <Plus className="w-6 h-6 text-brand-gray-3 mb-2" />
            <span className="text-[10px] font-bold uppercase text-brand-gray-3">Tambah Slide</span>
          </button>
        </div>
      </section>

      {/* Hero Background Slideshow */}
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Hero Background Slideshow (Latar Belakang)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {(draft.hero.bgSlides || []).map((slide) => (
            <div key={slide.id} className="relative group">
              <div className="aspect-video bg-brand-gray-5 rounded-lg overflow-hidden border border-brand-gray-4">
                {slide.src ? (
                  <img src={slide.src} alt={slide.alt} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-gray-3 text-xs">No Image</div>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => openSlideForm(slide, 'background')} className="flex-1 bg-brand-gray-5 hover:bg-brand-gray-4 border border-brand-gray-4 py-2 px-3 rounded-lg text-[10px] font-bold uppercase cursor-pointer">
                  <Edit className="w-3 h-3 inline mr-1" /> Edit
                </button>
                <button onClick={() => deleteSlide(slide.id, 'background')} className="bg-rose-50 hover:bg-rose-100 border border-rose-100 py-2 px-3 rounded-lg cursor-pointer">
                  <Trash2 className="w-3 h-3 text-brand-red" />
                </button>
              </div>
            </div>
          ))}
          <button onClick={() => openSlideForm(undefined, 'background')} className="aspect-video bg-brand-gray-5 hover:bg-brand-gray-4 border-2 border-dashed border-brand-gray-4 rounded-lg flex flex-col items-center justify-center cursor-pointer">
            <Plus className="w-6 h-6 text-brand-gray-3 mb-2" />
            <span className="text-[10px] font-bold uppercase text-brand-gray-3">Tambah Slide BG</span>
          </button>
        </div>
      </section>

      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Pengaturan Hero</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Headline Baris 1" value={draft.hero.headlineLine1 || ''} onChange={(v) => updateHero({ headlineLine1: v })} />
          <Field label="Headline Baris 2" value={draft.hero.headlineLine2 || ''} onChange={(v) => updateHero({ headlineLine2: v })} />
        </div>
        <Field label="Slogan / Slogan Tagline" value={draft.hero.tagline || ''} onChange={(v) => updateHero({ tagline: v })} />
        <Field label="Deskripsi Hero" value={draft.hero.description || ''} onChange={(v) => updateHero({ description: v })} multiline rows={3} />
      </section>

      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Tentang Kami</h3>
        <Field label="Judul Tentang Kami" value={draft.about.pageTitle || ''} onChange={(v) => updateAbout({ pageTitle: v })} />
        <Field label="Deskripsi Profil Perusahaan" value={draft.about.companyDescription || ''} onChange={(v) => updateAbout({ companyDescription: v })} multiline rows={8} />
        <Field label="Visi" value={draft.about.vision || ''} onChange={(v) => updateAbout({ vision: v })} multiline rows={2} />
        <Field label="Misi" value={draft.about.mission || ''} onChange={(v) => updateAbout({ mission: v })} multiline rows={3} />
      </section>


      <button onClick={() => onSave(draft)} className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer">
        <Save className="w-4 h-4" /> Simpan Pengaturan Beranda
      </button>

      {showSlideModal && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm" onClick={closeSlideModal} />
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
              <button onClick={closeSlideModal} className="absolute right-4 top-4 p-2 rounded-full hover:bg-brand-gray-5 cursor-pointer"><X className="w-5 h-5" /></button>
              <h3 className="font-display font-black text-xl mb-5">
                {editingSlide 
                  ? (slideType === 'foreground' ? 'Edit Slide Katalog' : 'Edit Slide Latar Belakang') 
                  : (slideType === 'foreground' ? 'Tambah Slide Katalog Baru' : 'Tambah Slide Latar Belakang Baru')}
              </h3>
              <div className="space-y-4">
                <ImageUploadField label="Gambar Slide" value={slideForm.src || ''} onChange={(v) => setSlideForm({ ...slideForm, src: v })} onUploadSuccess={() => showNotif('Gambar slide berhasil diunggah!')} onUploadError={(m) => showNotif(m, 'error')} />
                <Field label="Alt Text" value={slideForm.alt || ''} onChange={(v) => setSlideForm({ ...slideForm, alt: v })} />
                <Field label="Caption" value={slideType === 'foreground' ? (slideForm.caption || '') : ''} onChange={(v) => setSlideForm({ ...slideForm, caption: v })} multiline={slideType === 'foreground'} rows={2} />
                {slideType === 'background' && (
                  <p className="text-[10px] text-brand-gray-3 italic -mt-2">Catatan: Latar belakang tidak menampilkan teks caption.</p>
                )}
                <button onClick={saveSlide} className="w-full bg-brand-red text-white py-3 rounded-lg text-xs font-bold uppercase cursor-pointer">Simpan Slide</button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function LayananTab({
  services,
  onSave,
  showNotif,
}: {
  services: ServiceDetail[];
  onSave: (s: ServiceDetail[]) => void;
  showNotif: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [draft, setDraft] = useState(services);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<ServiceDetail>({
    id: '',
    num: '',
    title: '',
    description: '',
    iconName: '',
    image: '',
    bullets: [],
  });

  useEffect(() => {
    setDraft(services);
  }, [services]);

  const openAdd = () => {
    setEditingIndex(null);
    setForm({
      id: `service-${Date.now()}`,
      num: String(draft.length + 1).padStart(2, '0'),
      title: '',
      description: '',
      iconName: 'Wrench',
      image: '',
      bullets: [],
    });
    setIsModalOpen(true);
  };

  const openEdit = (index: number) => {
    setEditingIndex(index);
    setForm({ ...draft[index] });
    setIsModalOpen(true);
  };

  const handleDelete = (index: number) => {
    const serviceName = draft[index]?.title || 'Layanan';
    if (window.confirm(`Apakah Anda yakin ingin menghapus layanan "${serviceName}"?`)) {
      const updated = draft.filter((_, i) => i !== index);
      setDraft(updated);
      onSave(updated);
      showNotif(`Layanan "${serviceName}" berhasil dihapus.`);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showNotif('Judul layanan wajib diisi!', 'error');
      return;
    }

    let updatedList: ServiceDetail[];
    if (editingIndex !== null) {
      updatedList = draft.map((item, idx) => (idx === editingIndex ? form : item));
      showNotif('Layanan berhasil diperbarui!');
    } else {
      updatedList = [...draft, form];
      showNotif('Layanan baru berhasil ditambahkan!');
    }

    setDraft(updatedList);
    onSave(updatedList);
    setIsModalOpen(false);
    setEditingIndex(null);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-display font-black text-lg text-brand-black">Kelola Layanan</h3>
          <p className="text-xs text-brand-gray-2 mt-1">
            Sunting daftar layanan survei &amp; geospasial yang tampil di halaman Layanan.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-4 rounded-xl text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Layanan
        </button>
      </div>

      {draft.length === 0 ? (
        <div className="bg-white border border-brand-gray-4 rounded-2xl p-12 text-center text-brand-gray-2 italic font-semibold shadow-xs">
          Belum ada layanan yang ditambahkan. Klik tombol di atas untuk membuat layanan pertama Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {draft.map((service, index) => (
            <div
              key={service.id}
              className="bg-white border border-brand-gray-4 rounded-2xl p-5 hover:border-brand-red transition-all flex gap-4 shadow-xs relative group"
            >
              {service.image ? (
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-brand-gray-4 bg-brand-gray-5 shrink-0">
                  <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-xl border border-brand-gray-4 bg-brand-gray-5 flex items-center justify-center shrink-0 text-brand-gray-2 font-black text-lg">
                  {service.num}
                </div>
              )}

              <div className="flex-1 min-w-0 pr-16">
                <span className="text-[10px] font-black text-brand-red uppercase tracking-wider block">
                  Layanan {service.num}
                </span>
                <h4 className="font-display font-black text-base text-brand-black truncate mt-1">
                  {service.title || 'Layanan Tanpa Judul'}
                </h4>
                <p className="text-[11px] text-brand-gray-2 line-clamp-2 mt-1.5 leading-relaxed">
                  {service.description || 'Belum ada deskripsi layanan.'}
                </p>
                {service.bullets.length > 0 && (
                  <span className="text-[9px] font-bold text-brand-gray-3 block mt-2">
                    {service.bullets.length} Butir Layanan
                  </span>
                )}
              </div>

              <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(index)}
                  className="bg-brand-gray-5 hover:bg-black text-brand-gray-1 hover:text-white p-2 border border-brand-gray-4 rounded-lg transition-colors cursor-pointer animate-none"
                  title="Edit layanan"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="bg-rose-50 hover:bg-brand-red text-brand-red hover:text-white p-2 border border-rose-100 rounded-lg transition-colors cursor-pointer"
                  title="Hapus layanan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FORM LAYANAN */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          ></div>

          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-2xl w-full flex flex-col max-h-[90vh] rounded-3xl">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer z-10"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-2xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6 shrink-0">
                {editingIndex !== null ? 'Sunting Layanan' : 'Tambah Layanan Baru'}
              </h2>

              <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <Field
                        label="Nomor Layanan *"
                        value={form.num}
                        onChange={(v) => setForm({ ...form, num: v })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label="Judul Layanan *"
                        value={form.title}
                        onChange={(v) => setForm({ ...form, title: v })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Field
                        label="Nama Icon (lucide-react)"
                        value={form.iconName}
                        onChange={(v) => setForm({ ...form, iconName: v })}
                      />
                    </div>
                    <div>
                      <ImageUploadField
                        label="Gambar Layanan"
                        value={form.image || ''}
                        onChange={(v) => setForm({ ...form, image: v })}
                        onUploadSuccess={() => showNotif('Gambar layanan berhasil diunggah!')}
                        onUploadError={(m) => showNotif(m, 'error')}
                      />
                    </div>
                  </div>

                  <div>
                    <Field
                      label="Deskripsi Layanan *"
                      value={form.description}
                      onChange={(v) => setForm({ ...form, description: v })}
                      multiline
                      rows={3}
                    />
                  </div>

                  <div>
                    <Field
                      label="Butir Layanan (Satu butir per baris)"
                      value={form.bullets.join('\n')}
                      onChange={(v) =>
                        setForm({
                          ...form,
                          bullets: v
                            .split('\n')
                            .map((item) => item.trim())
                            .filter(Boolean),
                        })
                      }
                      multiline
                      rows={4}
                    />
                  </div>
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-3 px-6 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4.5 h-4.5" />
                    Simpan Layanan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function CabangTab({
  branches,
  onSave,
  showNotif,
}: {
  branches: Branch[];
  onSave: (b: Branch[]) => void;
  showNotif: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [draft, setDraft] = useState(branches);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<Branch>({
    id: '',
    name: '',
    region: '',
    image: '',
    address: '',
    phone: '',
    email: '',
    website: '',
  });

  useEffect(() => {
    setDraft(branches);
  }, [branches]);

  const openAdd = () => {
    setEditingIndex(null);
    setForm({
      id: `branch-${Date.now()}`,
      name: '',
      region: '',
      image: '',
      address: '',
      phone: '',
      email: '',
      website: '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (index: number) => {
    setEditingIndex(index);
    setForm({ ...draft[index] });
    setIsModalOpen(true);
  };

  const handleDelete = (index: number) => {
    const branchName = draft[index]?.name || 'Cabang';
    if (window.confirm(`Apakah Anda yakin ingin menghapus cabang "${branchName}"?`)) {
      const updated = draft.filter((_, i) => i !== index);
      setDraft(updated);
      onSave(updated);
      showNotif(`Cabang "${branchName}" berhasil dihapus.`);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showNotif('Nama cabang wajib diisi!', 'error');
      return;
    }

    let updatedList: Branch[];
    if (editingIndex !== null) {
      updatedList = draft.map((item, idx) => (idx === editingIndex ? form : item));
      showNotif('Cabang berhasil diperbarui!');
    } else {
      updatedList = [form, ...draft];
      showNotif('Cabang baru berhasil ditambahkan!');
    }

    setDraft(updatedList);
    onSave(updatedList);
    setIsModalOpen(false);
    setEditingIndex(null);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-display font-black text-lg text-brand-black">Kelola Cabang</h3>
          <p className="text-xs text-brand-gray-2 mt-1">
            Tambahkan dan sunting kantor cabang PT Geo Metri Indonesia secara dinamis.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-4 rounded-xl text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Cabang
        </button>
      </div>

      {draft.length === 0 ? (
        <div className="bg-white border border-brand-gray-4 rounded-2xl p-12 text-center text-brand-gray-2 italic font-semibold shadow-xs">
          Belum ada cabang yang terdaftar. Klik tombol di atas untuk membuat cabang baru.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {draft.map((branch, index) => (
            <div
              key={branch.id}
              className="bg-white border border-brand-gray-4 rounded-2xl p-5 hover:border-brand-red transition-all flex gap-4 shadow-xs relative group"
            >
              {branch.image ? (
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-brand-gray-4 bg-brand-gray-5 shrink-0">
                  <img src={branch.image} alt={branch.name} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-xl border border-brand-gray-4 bg-brand-gray-5 flex items-center justify-center shrink-0 text-brand-gray-2">
                  <MapPin className="w-6 h-6" />
                </div>
              )}

              <div className="flex-1 min-w-0 pr-16">
                <span className="text-[10px] font-black text-brand-red uppercase tracking-wider block">
                  {branch.region || 'Nasional'}
                </span>
                <h4 className="font-display font-black text-base text-brand-black truncate mt-1">
                  {branch.name || 'Cabang Baru'}
                </h4>
                <div className="text-[11px] text-brand-gray-2 space-y-1 mt-2 font-semibold">
                  {branch.phone && <p>📞 {branch.phone}</p>}
                  {branch.email && <p>✉️ {branch.email}</p>}
                </div>
              </div>

              <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(index)}
                  className="bg-brand-gray-5 hover:bg-black text-brand-gray-1 hover:text-white p-2 border border-brand-gray-4 rounded-lg transition-colors cursor-pointer"
                  title="Edit cabang"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="bg-rose-50 hover:bg-brand-red text-brand-red hover:text-white p-2 border border-rose-100 rounded-lg transition-colors cursor-pointer"
                  title="Hapus cabang"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FORM CABANG */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          ></div>

          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative transform overflow-hidden bg-white border border-brand-gray-4 p-6 sm:p-8 text-left shadow-[0_24px_90px_-25px_rgba(17,24,39,0.45)] transition-all my-6 max-w-2xl w-full flex flex-col max-h-[90vh] rounded-3xl">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 sm:right-6 sm:top-6 p-2 rounded-full hover:bg-brand-gray-5 text-brand-gray-2 hover:text-brand-black transition-colors focus:outline-none cursor-pointer z-10"
              >
                <X className="w-5.5 h-5.5" />
              </button>

              <h2 className="font-display font-black text-2xl text-brand-black border-b border-brand-gray-4 pb-4 mb-6 shrink-0">
                {editingIndex !== null ? 'Sunting Cabang Kantor' : 'Tambah Cabang Baru'}
              </h2>

              <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Field
                        label="Nama Cabang *"
                        value={form.name}
                        onChange={(v) => setForm({ ...form, name: v })}
                      />
                    </div>
                    <div>
                      <Field
                        label="Region Cabang"
                        value={form.region}
                        onChange={(v) => setForm({ ...form, region: v })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <ImageUploadField
                        label="Gambar Cabang"
                        value={form.image || ''}
                        onChange={(v) => setForm({ ...form, image: v })}
                        onUploadSuccess={() => showNotif('Gambar cabang berhasil diunggah!')}
                        onUploadError={(m) => showNotif(m, 'error')}
                      />
                    </div>
                    <div>
                      <Field
                        label="Website Cabang"
                        value={form.website || ''}
                        onChange={(v) => setForm({ ...form, website: v })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Field
                        label="Telepon"
                        value={form.phone}
                        onChange={(v) => setForm({ ...form, phone: v })}
                      />
                    </div>
                    <div>
                      <Field
                        label="Email"
                        value={form.email || ''}
                        onChange={(v) => setForm({ ...form, email: v })}
                      />
                    </div>
                  </div>

                  <div>
                    <Field
                      label="Link Google Maps / Alamat Lengkap *"
                      value={form.address}
                      onChange={(v) => setForm({ ...form, address: v })}
                      multiline
                      rows={2}
                    />
                  </div>
                </div>

                <div className="border-t border-brand-gray-4 pt-5 mt-6 flex justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 border border-brand-gray-4 py-3 px-6 rounded-lg text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Save className="w-4.5 h-4.5" />
                    Simpan Cabang
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function BrandsMitraTab({
  settings,
  onSaveSettings,
  brands,
  onSaveBrands,
  partners,
  onSavePartners,
  showNotif,
}: {
  settings: SiteSettings;
  onSaveSettings: (s: SiteSettings) => void;
  brands: BrandItem[];
  onSaveBrands: (b: BrandItem[]) => void;
  partners: Partner[];
  onSavePartners: (p: Partner[]) => void;
  showNotif: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [draftSettings, setDraftSettings] = useState(settings);

  const [showBrandModal, setShowBrandModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandItem | null>(null);
  const [brandForm, setBrandForm] = useState<BrandItem>({ name: '', origin: '', logo: '' });

  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [partnerForm, setPartnerForm] = useState<Partner>({ id: '', name: '', logo: '', description: '', category: '' });

  const openBrandForm = (brand?: BrandItem) => {
    if (brand) {
      setEditingBrand(brand);
      setBrandForm({ ...brand });
    } else {
      setEditingBrand(null);
      setBrandForm({ name: '', origin: '', logo: '' });
    }
    setShowBrandModal(true);
  };

  const saveBrand = () => {
    if (!brandForm.name.trim()) { showNotif('Nama brand wajib diisi!', 'error'); return; }
    const updatedBrands = editingBrand
      ? brands.map((b) => b.name === editingBrand.name && b.origin === editingBrand.origin ? brandForm : b)
      : [...brands, brandForm];
    onSaveBrands(updatedBrands);
    setShowBrandModal(false);
    setEditingBrand(null);
    setBrandForm({ name: '', origin: '', logo: '' });
  };

  const deleteBrand = (name: string, origin: string) => {
    if (window.confirm(`Hapus brand "${name}"?`)) {
      onSaveBrands(brands.filter((b) => !(b.name === name && b.origin === origin)));
    }
  };

  const openPartnerForm = (partner?: Partner) => {
    if (partner) {
      setEditingPartner(partner);
      setPartnerForm({ ...partner });
    } else {
      setEditingPartner(null);
      setPartnerForm({ id: `partner-${Date.now()}`, name: '', logo: '', description: '', category: '' });
    }
    setShowPartnerModal(true);
  };

  const savePartner = () => {
    if (!partnerForm.name.trim()) { showNotif('Nama mitra wajib diisi!', 'error'); return; }
    const updatedPartners = editingPartner
      ? partners.map((p) => p.id === editingPartner.id ? partnerForm : p)
      : [...partners, partnerForm];
    onSavePartners(updatedPartners);
    setShowPartnerModal(false);
    setEditingPartner(null);
    setPartnerForm({ id: '', name: '', logo: '', description: '', category: '' });
  };

  const deletePartner = (id: string, name: string) => {
    if (window.confirm(`Hapus mitra "${name}"?`)) {
      onSavePartners(partners.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-8 text-left">
      {/* BRAND DISTRIBUTOR */}
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-brand-gray-4 pb-3">
          <div>
            <h3 className="font-display font-black text-lg text-brand-black">Brand Distributor</h3>
            <p className="text-[11px] text-brand-gray-2 mt-0.5">Logo brand yang tampil sebagai marquee di Beranda.</p>
          </div>
          <button onClick={() => openBrandForm()} className="bg-brand-red hover:bg-brand-red-hover text-white py-2 px-4 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer shrink-0">
            <Plus className="w-3 h-3" /> Tambah Brand
          </button>
        </div>
        {brands.length === 0 ? (
          <div className="py-10 text-center text-brand-gray-3 text-sm">Belum ada brand. Klik "Tambah Brand".</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {brands.map((br, idx) => (
              <div key={idx} className="border border-brand-gray-4 rounded-xl p-3 flex flex-col items-center text-center group relative hover:border-brand-red transition-colors">
                <div className="w-full h-14 flex items-center justify-center bg-brand-gray-5 rounded-lg mb-2 overflow-hidden">
                  {br.logo
                    ? <img src={br.logo} alt={br.name} className="h-10 w-auto max-w-full object-contain" />
                    : <span className="font-display font-black text-xs text-brand-gray-3 uppercase tracking-wider">{br.name.slice(0,4)}</span>
                  }
                </div>
                <span className="font-display font-black text-xs text-brand-black leading-tight">{br.name}</span>
                {br.origin && <span className="text-[9px] text-brand-gray-2 uppercase font-bold mt-0.5">{br.origin}</span>}
                <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openBrandForm(br)} className="bg-white p-1.5 rounded-lg shadow-sm border border-brand-gray-4 cursor-pointer"><Edit className="w-3 h-3" /></button>
                  <button onClick={() => deleteBrand(br.name, br.origin)} className="bg-rose-50 p-1.5 rounded-lg shadow-sm border border-rose-100 cursor-pointer"><Trash2 className="w-3 h-3 text-brand-red" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MITRA STRATEGIS */}
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-brand-gray-4 pb-3">
          <div>
            <h3 className="font-display font-black text-lg text-brand-black">Mitra Strategis</h3>
            <p className="text-[11px] text-brand-gray-2 mt-0.5">Mitra yang tampil di halaman Beranda.</p>
          </div>
          <button onClick={() => openPartnerForm()} className="bg-brand-red hover:bg-brand-red-hover text-white py-2 px-4 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer shrink-0">
            <Plus className="w-3 h-3" /> Tambah Mitra
          </button>
        </div>
        {partners.length === 0 ? (
          <div className="py-10 text-center text-brand-gray-3 text-sm">Belum ada mitra. Klik "Tambah Mitra".</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {partners.map((p) => (
              <div key={p.id} className="border border-brand-gray-4 rounded-xl p-4 flex items-center gap-3 group relative hover:border-brand-red transition-colors">
                <div className="w-14 h-14 bg-brand-gray-5 rounded-xl flex items-center justify-center shrink-0 border border-brand-gray-4 overflow-hidden">
                  {p.logo ? <img src={p.logo} alt={p.name} className="w-full h-full object-contain p-1" /> : <Award className="w-5 h-5 text-brand-gray-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display font-black text-sm text-brand-black block truncate">{p.name}</span>
                  {p.description && <span className="text-[10px] text-brand-gray-2 block line-clamp-1 mt-0.5">{p.description}</span>}
                  {p.category && <span className="text-[9px] font-bold text-brand-red uppercase tracking-wider mt-1 block">{p.category}</span>}
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => openPartnerForm(p)} className="bg-brand-gray-5 p-1.5 rounded-lg cursor-pointer border border-brand-gray-4"><Edit className="w-3 h-3" /></button>
                  <button onClick={() => deletePartner(p.id, p.name)} className="bg-rose-50 p-1.5 rounded-lg cursor-pointer border border-rose-100"><Trash2 className="w-3 h-3 text-brand-red" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Pengaturan Footer</h3>
        <Field label="Deskripsi Perusahaan di Footer" value={draftSettings.footer.companyDescription} onChange={(v) => setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, companyDescription: v } })} multiline rows={3} />
        <Field label="Layanan di Footer (satu per baris)" value={draftSettings.footer.services.join('\n')} onChange={(v) => setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, services: v.split('\n').map(s => s.trim()).filter(Boolean) } })} multiline rows={5} />
        <div className="border-t border-brand-gray-4 pt-4">
          <span className="text-xs font-black uppercase text-brand-gray-2 block mb-3">Media Sosial</span>
          {draftSettings.footer.socialLinks.map((link, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-3 items-end bg-brand-gray-5/30 p-3 rounded-lg border border-brand-gray-4/40">
              <div className="md:col-span-3">
                <Field label="Platform" value={link.platform} onChange={(v) => { const u = [...draftSettings.footer.socialLinks]; u[idx] = { ...u[idx], platform: v }; setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, socialLinks: u } }); }} />
              </div>
              <div className="md:col-span-5">
                <Field label="URL" value={link.url} onChange={(v) => { const u = [...draftSettings.footer.socialLinks]; u[idx] = { ...u[idx], url: v }; setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, socialLinks: u } }); }} />
              </div>
              <div className="md:col-span-3">
                <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">Pilih Icon</label>
                <select
                  value={link.icon}
                  onChange={(e) => {
                    const u = [...draftSettings.footer.socialLinks];
                    u[idx] = { ...u[idx], icon: e.target.value };
                    setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, socialLinks: u } });
                  }}
                  className="w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black cursor-pointer"
                >
                  <option value="Youtube">Youtube</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Linkedin">Linkedin</option>
                  <option value="Whatsapp">Whatsapp</option>
                  <option value="Tiktok">Tiktok</option>
                  <option value="Twitter">Twitter / X</option>
                  <option value="Globe">Globe / Web</option>
                </select>
              </div>
              <div className="md:col-span-1 flex justify-center pb-0.5">
                <button onClick={() => { const u = draftSettings.footer.socialLinks.filter((_, i) => i !== idx); setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, socialLinks: u } }); }} className="p-3 bg-rose-50 hover:bg-brand-red text-brand-red hover:text-white rounded-lg border border-rose-100 transition-colors cursor-pointer flex items-center justify-center w-full md:w-auto"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          <button onClick={() => { const u = [...draftSettings.footer.socialLinks, { platform: '', url: '', icon: 'Globe' }]; setDraftSettings({ ...draftSettings, footer: { ...draftSettings.footer, socialLinks: u } }); }} className="mt-2 bg-brand-gray-5 hover:bg-brand-gray-4 border border-brand-gray-4 py-2 px-4 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3 h-3" /> Tambah Sosial Media
          </button>
        </div>
      </section>

      <button onClick={() => onSaveSettings(draftSettings)} className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer">
        <Save className="w-4 h-4" /> Simpan Pengaturan Footer
      </button>

      {/* MODAL BRAND */}
      {showBrandModal && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm" onClick={() => { setShowBrandModal(false); setEditingBrand(null); }} />
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
              <button onClick={() => { setShowBrandModal(false); setEditingBrand(null); }} className="absolute right-4 top-4 p-2 rounded-full hover:bg-brand-gray-5 cursor-pointer"><X className="w-5.5 h-5.5" /></button>
              <h3 className="font-display font-black text-xl mb-5">{editingBrand ? 'Edit Brand' : 'Tambah Brand Baru'}</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Nama Brand *" value={brandForm.name} onChange={(v) => setBrandForm({ ...brandForm, name: v })} />
                  <Field label="Asal Negara" value={brandForm.origin} onChange={(v) => setBrandForm({ ...brandForm, origin: v })} />
                </div>
                <ImageUploadField label="Logo Brand" value={brandForm.logo || ''} onChange={(v) => setBrandForm({ ...brandForm, logo: v })} onUploadSuccess={() => showNotif('Logo brand berhasil diunggah!')} onUploadError={(m) => showNotif(m, 'error')} />
                <button onClick={saveBrand} className="w-full bg-brand-red text-white py-3 rounded-lg text-xs font-bold uppercase cursor-pointer">Simpan Brand</button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL MITRA */}
      {showPartnerModal && createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-sm" onClick={() => { setShowPartnerModal(false); setEditingPartner(null); }} />
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
              <button onClick={() => { setShowPartnerModal(false); setEditingPartner(null); }} className="absolute right-4 top-4 p-2 rounded-full hover:bg-brand-gray-5 cursor-pointer"><X className="w-5.5 h-5.5" /></button>
              <h3 className="font-display font-black text-xl mb-5">{editingPartner ? 'Edit Mitra' : 'Tambah Mitra Baru'}</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Nama Mitra *" value={partnerForm.name} onChange={(v) => setPartnerForm({ ...partnerForm, name: v })} />
                  <Field label="Kategori" value={partnerForm.category || ''} onChange={(v) => setPartnerForm({ ...partnerForm, category: v })} />
                </div>
                <ImageUploadField label="Logo Mitra" value={partnerForm.logo || ''} onChange={(v) => setPartnerForm({ ...partnerForm, logo: v })} onUploadSuccess={() => showNotif('Logo mitra berhasil diunggah!')} onUploadError={(m) => showNotif(m, 'error')} />
                <Field label="Deskripsi" value={partnerForm.description || ''} onChange={(v) => setPartnerForm({ ...partnerForm, description: v })} multiline rows={2} />
                <button onClick={savePartner} className="w-full bg-brand-red text-white py-3 rounded-lg text-xs font-bold uppercase cursor-pointer">Simpan Mitra</button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function KontakTab({
  settings,
  onSave,
  showNotif,
}: {
  settings: SiteSettings;
  onSave: (s: SiteSettings) => void;
  showNotif: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [draft, setDraft] = useState(settings);

  const updateContact = (patch: Partial<typeof draft.contact>) =>
    setDraft((d) => ({ ...d, contact: { ...d.contact, ...patch } }));
  const updateAbout = (patch: Partial<typeof draft.about>) =>
    setDraft((d) => ({ ...d, about: { ...d.about, ...patch } }));

  return (
    <div className="space-y-6 text-left">
      <section className="bg-white border border-brand-gray-4 rounded-xl p-6 space-y-4">
        <h3 className="font-display font-black text-lg text-brand-black border-b border-brand-gray-4 pb-3">Informasi Kontak</h3>
        <Field label="Alamat Perusahaan" value={draft.contact.address} onChange={(v) => updateContact({ address: v })} multiline rows={2} />
        <Field label="Email" value={draft.contact.email} onChange={(v) => updateContact({ email: v })} />
        <Field label="Telepon" value={draft.contact.phone} onChange={(v) => updateContact({ phone: v })} />
        <Field label="WhatsApp" value={draft.contact.whatsapp} onChange={(v) => updateContact({ whatsapp: v })} />
        <Field label="Website" value={draft.contact.website} onChange={(v) => updateContact({ website: v })} />
      </section>


      <button onClick={() => onSave(draft)} className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-8 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer">
        <Save className="w-4 h-4" /> Simpan Kontak & Tentang
      </button>
    </div>
  );
}