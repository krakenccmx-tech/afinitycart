'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { uploadTenantMedia } from '@/lib/supabase/storage';
import { MediaItem } from '@/types';
import { getStoragePublicUrl } from '@/lib/utils';
import { Upload, Image as ImageIcon, Check, Trash2, Loader2, X, Search } from 'lucide-react';

interface MediaPickerProps {
  businessId: string;
  onSelectMedia: (media: MediaItem) => void;
  isOpen: boolean;
  onClose: () => void;
  selectedMediaId?: string | null;
}

export function MediaPicker({
  businessId,
  onSelectMedia,
  isOpen,
  onClose,
  selectedMediaId,
}: MediaPickerProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);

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
      
      if (selectedMediaId) {
        const found = formatted.find((m) => m.id === selectedMediaId);
        if (found) setSelectedItem(found);
      }
    }
    setLoading(false);
  }, [businessId, selectedMediaId]);

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
    }
  }, [isOpen, fetchMedia]);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const file = files[0];

    const { data, error } = await uploadTenantMedia(file, businessId);
    setUploading(false);

    if (error) {
      alert('Error al subir el archivo: ' + error.message);
      return;
    }

    if (data) {
      setMediaList((prev) => [data, ...prev]);
      setSelectedItem(data);
      setActiveTab('library');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const filteredMedia = mediaList.filter((item) =>
    item.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Biblioteca de Medios</h2>
              <p className="text-xs text-slate-400">Selecciona o sube imágenes para tu catálogo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs and Navigation */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800/80 bg-slate-950/30">
          <div className="flex gap-2 bg-slate-800/60 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('library')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition ${
                activeTab === 'library'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Biblioteca ({mediaList.length})
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition ${
                activeTab === 'upload'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Subir Archivo
            </button>
          </div>

          {activeTab === 'library' && (
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar imagen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 bg-slate-800/80 border border-slate-700/60 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex">
          {activeTab === 'upload' ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`flex-1 m-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 text-center transition ${
                dragActive
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-800 bg-slate-950/20 hover:border-slate-700'
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                  <p className="text-sm font-medium text-slate-300">Subiendo imagen a Supabase Storage...</p>
                </div>
              ) : (
                <>
                  <div className="p-4 bg-blue-500/10 text-blue-400 rounded-full mb-4">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-200 mb-1">
                    Arrastra tu archivo aquí o haz clic para explorar
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 max-w-sm">
                    Soporta formatos JPG, PNG, WEBP y GIF. Tamaño máximo recomendado: 5MB.
                  </p>
                  <label className="cursor-pointer px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-blue-600/20 transition">
                    Seleccionar Archivo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                  </label>
                </>
              )}
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden">
              {/* Media Grid */}
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {loading ? (
                  <div className="col-span-full flex items-center justify-center py-20 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin mr-2" /> cargando galería...
                  </div>
                ) : filteredMedia.length === 0 ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-500">
                    <ImageIcon className="w-12 h-12 mb-3 text-slate-600" />
                    <p className="text-sm font-medium">No se encontraron imágenes</p>
                    <p className="text-xs text-slate-600 mt-1">Sube una imagen para empezar</p>
                  </div>
                ) : (
                  filteredMedia.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className={`group relative aspect-square rounded-xl overflow-hidden border cursor-pointer bg-slate-950/40 transition-all ${
                          isSelected
                            ? 'border-blue-500 ring-2 ring-blue-500/50 scale-[0.98]'
                            : 'border-slate-800 hover:border-slate-700 hover:scale-[1.02]'
                        }`}
                      >
                        <img
                          src={item.public_url}
                          alt={item.alt_text || item.file_name}
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full shadow-lg">
                            <Check className="w-4 h-4" />
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-2.5 opacity-0 group-hover:opacity-100 transition">
                          <p className="text-[11px] font-medium text-white truncate">{item.file_name}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Detail Sidebar */}
              {selectedItem && (
                <div className="w-72 border-l border-slate-800 bg-slate-950/40 p-5 flex flex-col overflow-y-auto">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
                    Detalles del Archivo
                  </h4>
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-black mb-4">
                    <img
                      src={selectedItem.public_url}
                      alt={selectedItem.file_name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-3 text-xs text-slate-300 flex-1">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Nombre:</span>
                      <p className="font-medium break-all">{selectedItem.file_name}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Tipo & Tamaño:</span>
                      <p className="font-medium">
                        {selectedItem.file_type} ({(selectedItem.file_size / 1024).toFixed(1)} KB)
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Fecha de carga:</span>
                      <p className="font-medium">
                        {new Date(selectedItem.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 mt-4 flex flex-col gap-2">
                    <button
                      onClick={() => {
                        onSelectMedia(selectedItem);
                        onClose();
                      }}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" /> Usar esta Imagen
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
