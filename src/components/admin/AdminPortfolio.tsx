import React, { useState } from 'react';
import { Project } from '../../types';
import ImageUploadField from './ImageUploadField';
import RichTextEditor from './RichTextEditor';
import { Plus, Trash2, Save, FolderOpen, Search, Briefcase, ChevronRight, FileEdit, AlertCircle } from 'lucide-react';


interface AdminPortfolioProps {
  portfolio: Project[];
  onSave: (updated: Project[]) => Promise<void>;
  showNotif: (message: string, type?: 'success' | 'error') => void;
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  autoFocus = false,
  richText = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  autoFocus?: boolean;
  richText?: boolean;
}) {
  const cls =
    'w-full bg-brand-gray-5 border border-brand-gray-4 p-3 text-xs rounded-lg focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold text-brand-black';
  return (
    <div>
      <label className="block text-left text-[11px] font-black uppercase text-brand-gray-1 tracking-wider mb-1">
        {label}
      </label>
      {richText ? (
        <RichTextEditor value={value} onChange={onChange} />
      ) : multiline ? (
        <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={cls} autoFocus={autoFocus} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={cls} autoFocus={autoFocus} />
      )}
    </div>
  );
}

export default function AdminPortfolio({ portfolio, onSave, showNotif }: AdminPortfolioProps) {
  const [draft, setDraft] = useState<Project[]>(portfolio);
  const [activeId, setActiveId] = useState<string | null>(portfolio.length > 0 ? portfolio[0].id : null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  const activeProjectIndex = draft.findIndex(p => p.id === activeId);
  const activeProject = activeProjectIndex !== -1 ? draft[activeProjectIndex] : null;

  const updateProject = (field: keyof Project, value: string) => {
    if (activeProjectIndex === -1) return;
    const updated = [...draft];
    updated[activeProjectIndex] = { ...updated[activeProjectIndex], [field]: value };
    setDraft(updated);
  };

  const addProject = () => {
    const newId = `project-${Date.now()}`;
    const newProj: Project = {
      id: newId,
      title: 'Proyek Baru',
      description: '',
      image: '',
      category: 'Survei Geodetik',
      location: '',
      client: '',
      year: new Date().getFullYear().toString(),
      emoji: ''
    };
    setDraft([newProj, ...draft]);
    setActiveId(newId);
    showNotif('Proyek baru ditambahkan di daftar. Silakan lengkapi data proyek.');
  };

  const deleteProject = (id: string) => {
    setProjectToDelete(id);
  };

  const executeDeleteProject = () => {
    if (!projectToDelete) return;
    const remaining = draft.filter(p => p.id !== projectToDelete);
    setDraft(remaining);
    if (activeId === projectToDelete) {
      setActiveId(remaining.length > 0 ? remaining[0].id : null);
    }
    setProjectToDelete(null);
    showNotif('Proyek dihapus dari daftar sementara. Klik Simpan untuk memperbarui database.');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(draft);
      showNotif('Portofolio berhasil disimpan ke database!');
    } catch {
      showNotif('Gagal menyimpan portofolio ke database.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredDraft = draft.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.client || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left page-enter page-enter-active">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-black text-2xl text-brand-black tracking-tight leading-none flex items-center gap-2">
            <FolderOpen className="w-6 h-6 text-brand-red shrink-0" />
            Kelola Portofolio &amp; Proyek
          </h2>
          <p className="text-xs text-brand-gray-2 mt-1.5">
            Daftar rekam jejak portofolio pekerjaan survey, pemetaan, dan proyek geospasial perusahaan.
          </p>
        </div>

        <button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-brand-red hover:bg-brand-red-hover disabled:bg-brand-gray-2 text-white py-3 px-6 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" /> 
          {isSaving ? 'Menyimpan...' : 'Simpan Seluruh Portofolio'}
        </button>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Search and List */}
        <div className="lg:col-span-4 bg-white border border-brand-gray-4 rounded-2xl p-4 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-wider text-brand-gray-2">Daftar Proyek ({filteredDraft.length})</span>
            <button 
              onClick={addProject}
              className="text-brand-red hover:text-brand-red-hover text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Baru
            </button>
          </div>

          <div className="relative">
            <input 
              type="text" 
              placeholder="Cari proyek..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-brand-gray-5 border border-brand-gray-4 p-2.5 pl-8 text-xs rounded-lg focus:border-brand-red focus:outline-none font-semibold text-brand-black"
            />
            <Search className="w-3.5 h-3.5 text-brand-gray-3 absolute left-2.5 top-3" />
          </div>

          {/* Scrollable list */}
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {filteredDraft.map((project) => (
              <div 
                key={project.id}
                onClick={() => setActiveId(project.id)}
                className={`w-full p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center gap-3 select-none ${
                  activeId === project.id 
                    ? 'border-brand-red bg-brand-red-pale/25 shadow-xs' 
                    : 'border-brand-gray-4 bg-transparent hover:bg-brand-gray-5'
                }`}
              >
                {/* Thumbnail */}
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-brand-gray-5 border border-brand-gray-4/50 shrink-0 flex items-center justify-center">
                  {project.image ? (
                    <img src={project.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Briefcase className="w-4 h-4 text-brand-gray-3" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-brand-black truncate leading-tight">
                    {project.title || 'Tanpa Judul'}
                  </h4>
                  <span className="text-[9px] font-bold text-brand-red uppercase tracking-wider block mt-0.5">
                    {project.category || 'Geodesi'}
                  </span>
                </div>

                <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                  activeId === project.id ? 'text-brand-red translate-x-0.5' : 'text-brand-gray-3'
                }`} />
              </div>
            ))}

            {filteredDraft.length === 0 && (
              <div className="text-center py-8 text-xs text-brand-gray-2 italic font-semibold">
                Tidak ada proyek ditemukan
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Detail Editor */}
        <div className="lg:col-span-8 bg-white border border-brand-gray-4 rounded-2xl p-6 shadow-xs min-h-[400px]">
          {activeProject ? (
            <div className="space-y-5">
              {/* Form Header */}
              <div className="flex justify-between items-center border-b border-brand-gray-4 pb-3">
                <div className="flex items-center gap-2">
                  <FileEdit className="w-4 h-4 text-brand-red" />
                  <h3 className="font-display font-black text-sm text-brand-black">Edit Detail Proyek</h3>
                </div>
                <button 
                  onClick={() => deleteProject(activeProject.id)}
                  className="bg-rose-50 hover:bg-brand-red hover:text-white border border-rose-100 p-2 rounded-lg cursor-pointer text-brand-red transition-colors"
                  title="Hapus Proyek"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Title and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field 
                  label="Judul Proyek *" 
                  value={activeProject.title} 
                  onChange={v => updateProject('title', v)} 
                />
                <Field 
                  label="Kategori Proyek *" 
                  value={activeProject.category} 
                  onChange={v => updateProject('category', v)} 
                />
              </div>

              {/* Location, Client, Year */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field 
                  label="Lokasi Pengukuran" 
                  value={activeProject.location || ''} 
                  onChange={v => updateProject('location', v)} 
                />
                <Field 
                  label="Nama Klien / Instansi" 
                  value={activeProject.client || ''} 
                  onChange={v => updateProject('client', v)} 
                />
                <Field 
                  label="Tahun Proyek" 
                  value={activeProject.year || ''} 
                  onChange={v => updateProject('year', v)} 
                />
              </div>

              {/* Image Upload */}
              <ImageUploadField 
                label="Gambar Proyek (Upload atau Tempel Link)" 
                value={activeProject.image || ''} 
                onChange={v => updateProject('image', v)} 
                onUploadSuccess={() => showNotif('Gambar proyek berhasil diunggah!')} 
                onUploadError={m => showNotif(m, 'error')} 
              />

              {/* Description */}
              <Field 
                label="Deskripsi Lengkap Proyek *" 
                value={activeProject.description} 
                onChange={v => updateProject('description', v)} 
                richText
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
              <div className="bg-brand-gray-5 p-4 rounded-full">
                <Briefcase className="w-8 h-8 text-brand-gray-3" />
              </div>
              <h3 className="font-display font-black text-sm text-brand-black">Belum Ada Proyek Terpilih</h3>
              <p className="text-xs text-brand-gray-2 max-w-xs leading-relaxed">
                Pilih proyek dari daftar di samping untuk menyunting, atau klik tombol tambah di bawah untuk membuat proyek baru.
              </p>
              <button 
                onClick={addProject}
                className="bg-brand-red hover:bg-brand-red-hover text-white py-2.5 px-5 rounded-lg text-xs font-display font-black uppercase tracking-wider flex items-center gap-1.5 shadow transition-colors cursor-pointer mt-2"
              >
                <Plus className="w-4 h-4" /> Tambah Proyek Baru
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Custom Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 overflow-y-auto" role="dialog" aria-modal="true" style={{ zIndex: 9999 }}>
          <div className="fixed inset-0 bg-brand-black/75 backdrop-blur-xs transition-opacity" onClick={() => setProjectToDelete(null)}></div>
          <div className="flex min-h-screen items-center justify-center p-4 text-center">
            <div className="relative transform overflow-hidden rounded-2xl bg-white border border-brand-gray-3 p-6 max-w-sm w-full shadow-2xl transition-all">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 bg-rose-50 text-brand-red rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-black text-base text-brand-black">Hapus Proyek</h3>
                  <p className="text-xs text-brand-gray-2 mt-1.5 leading-relaxed">
                    Apakah Anda yakin ingin menghapus proyek ini dari daftar sementara? Tindakan ini perlu disimpan untuk terupdate ke database.
                  </p>
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setProjectToDelete(null)}
                    className="flex-1 bg-brand-gray-5 hover:bg-brand-gray-4 text-brand-gray-1 py-2.5 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={executeDeleteProject}
                    className="flex-1 bg-brand-red hover:bg-brand-red-hover text-white py-2.5 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
