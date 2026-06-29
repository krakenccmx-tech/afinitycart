'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { uploadTenantMedia, deleteTenantMedia } from '@/lib/supabase/storage';
import { MediaItem } from '@/types';
import { getStoragePublicUrl } from '@/lib/utils';
import { Upload, Image as ImageIcon, Trash2, Copy, Check, Search, ExternalLink, Loader2 } from 'lucide-react';

export default function TenantMediaPage() {
  const params = useParams();
  const businessId = params.businessId as string;

  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchMedia = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('media_library')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formatted = data.map((item) => ({
        ...item,
        public_url: getStoragePublicUrl(item.file_path),
      }));
      setMediaList(formatted);
    }
    setLoading(false);
  }, [businessId]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      await uploadTenantMedia(files[i], businessId);
    }

    setUploading(false);
    fetchMedia();
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`¿Estás seguro de eliminar "${item.file_name}"?`)) return;

    const { success, error } = await deleteTenantMedia(item.id, item.file_path);
    if (success) {
      setMediaList((prev) => prev.filter((m) => m.id !== item.id));
      if (selectedMedia?.id === item.id) setSelectedMedia(null);
    } else if (error) {
      alert('Error al eliminar: ' + error.message);
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredMedia = mediaList.filter((m) =>
    m.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <ImageIcon className="w-7 h-7 text-blue-500" />
            Biblioteca de Medios del Negocio
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Gestiona y centraliza todas las imágenes para tus productos, menús y portadas.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 font-semibold text-xs text-white rounded-xl shadow-lg shadow-blue-600/20 transition">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'Subiendo...' : 'Subir Nuevas Imágenes'}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
            disabled={uploading}
          />
        </label>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-6 flex items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre de archivo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Total: <span className="font-semibold text-white">{filteredMedia.length}</span> archivos
        </div>
      </div>

      {/* Main Grid & Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Gallery Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex items-center justify-center py-32 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin mr-3 text-blue-500" /> Cargando archivos de medios...
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="border-2 border-dashed border-slate-800 rounded-2xl p-16 text-center bg-slate-900/20">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <h3 className="text-base font-semibold text-slate-300">No hay imágenes en la biblioteca</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Sube imágenes para utilizarlas en tus productos y diseño.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredMedia.map((item) => {
                const isSelected = selectedMedia?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedMedia(item)}
                    className={`group relative aspect-square rounded-2xl overflow-hidden border cursor-pointer bg-slate-900 transition-all ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/40'
                        : 'border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={item.public_url}
                      alt={item.alt_text || item.file_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(item.public_url || '', item.id);
                        }}
                        className="p-2 bg-slate-800/80 text-white rounded-xl hover:bg-slate-700 transition"
                        title="Copiar enlace público"
                      >
                        {copiedId === item.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item);
                        }}
                        className="p-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition"
                        title="Eliminar de biblioteca"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Media Sidebar Detail */}
        <div className="lg:col-span-1">
          {selectedMedia ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sticky top-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
                Detalles del Recurso
              </h3>
              <div className="aspect-square w-full rounded-xl overflow-hidden border border-slate-800 bg-black mb-4">
                <img
                  src={selectedMedia.public_url}
                  alt={selectedMedia.file_name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-3 text-xs text-slate-300">
                <div>
                  <span className="text-slate-500 block text-[10px]">Nombre:</span>
                  <p className="font-medium break-all">{selectedMedia.file_name}</p>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Tamaño:</span>
                  <p className="font-medium">{(selectedMedia.file_size / 1024).toFixed(1)} KB</p>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">URL Pública:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      readOnly
                      value={selectedMedia.public_url}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-400 truncate"
                    />
                    <button
                      onClick={() => copyToClipboard(selectedMedia.public_url || '', selectedMedia.id)}
                      className="p-2 bg-blue-600 text-white rounded-lg text-xs"
                    >
                      {copiedId === selectedMedia.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(selectedMedia)}
                className="w-full mt-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold text-xs rounded-xl transition flex items-center justify-center gap-2 border border-red-500/20"
              >
                <Trash2 className="w-4 h-4" /> Eliminar Permanentemente
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 border-dashed rounded-2xl p-8 text-center text-slate-500 sticky top-6">
              <p className="text-xs">Selecciona una imagen de la galería para ver sus detalles y opciones.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
