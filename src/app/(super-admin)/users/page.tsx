'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Business, BioPosition } from '@/types';
import { Plus, Store, UserCheck, Trash2, Globe, Palette, ShieldAlert, Check, Loader2 } from 'lucide-react';

export default function TenantManagementPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Form states
  const [name, setName] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [adminAuthId, setAdminAuthId] = useState<string>('');
  const [bioPosition, setBioPosition] = useState<BioPosition>('left');
  const [primaryColor, setPrimaryColor] = useState<string>('#3b82f6');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  async function fetchBusinesses() {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBusinesses(data);
    }
    setLoading(false);
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    // Generar slug automáticamente si no ha sido editado manualmente
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(generatedSlug);
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) {
      setErrorMsg('Nombre y Slug son campos obligatorios');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    const supabase = createClient();

    // Si no se proporciona un UUID de Auth, obtenemos el ID del usuario autenticado actual o generamos uno de prueba
    let authUserUuid = adminAuthId.trim();
    if (!authUserUuid) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        authUserUuid = userData.user.id;
      } else {
        // Fallback demo UUID si se prueba sin sesión activa en dev
        authUserUuid = '00000000-0000-0000-0000-000000000000';
      }
    }

    const newBusiness = {
      admin_auth_id: authUserUuid,
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      layout_config: {
        bio_position: bioPosition,
        theme: 'dark',
        primary_color: primaryColor,
      },
      social_links: [
        { platform: 'instagram', url: 'https://instagram.com' },
        { platform: 'whatsapp', url: 'https://wa.me/123456789' },
      ],
    };

    const { data, error } = await supabase
      .from('businesses')
      .insert(newBusiness)
      .select()
      .single();

    setSubmitting(false);

    if (error) {
      setErrorMsg('Error al crear tenant: ' + error.message);
      return;
    }

    if (data) {
      setBusinesses((prev) => [data, ...prev]);
      setIsCreating(false);
      setName('');
      setSlug('');
      setAdminAuthId('');
    }
  };

  const handleDeleteTenant = async (id: string, bizName: string) => {
    if (!confirm(`¿Confirmas la eliminación del tenant "${bizName}"? Esto borrará sus productos y datos.`)) return;

    const supabase = createClient();
    const { error } = await supabase.from('businesses').delete().eq('id', id);

    if (!error) {
      setBusinesses((prev) => prev.filter((b) => b.id !== id));
    } else {
      alert('Error al eliminar tenant: ' + error.message);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <UserCheck className="w-7 h-7 text-blue-500" />
            Gestión de Tenants y Negocios
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Autenticación Cerrada: Solo el Super Admin puede dar de alta nuevos negocios en la plataforma.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(!isCreating)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition self-start sm:self-auto"
        >
          {isCreating ? 'Cancelar' : <><Plus className="w-4 h-4" /> Nuevo Tenant</>}
        </button>
      </div>

      {/* Creation Modal / Form */}
      {isCreating && (
        <form onSubmit={handleCreateTenant} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl space-y-6 animate-in fade-in duration-200">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-blue-400" /> Registrar Nuevo Negocio (Tenant)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Asigna el nombre, slug dinámico de URL y la configuración visual inicial.
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Nombre del Negocio *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Hamburguesería Gourmet"
                value={name}
                onChange={handleNameChange}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Slug URL (Único) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-mono">
                  app/
                </span>
                <input
                  type="text"
                  required
                  placeholder="hamburgueseria-gourmet"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full pl-12 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                ID Autenticación Admin (Supabase Auth UUID)
              </label>
              <input
                type="text"
                placeholder="Dejar vacío para usar usuario actual o demo"
                value={adminAuthId}
                onChange={(e) => setAdminAuthId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-blue-400" /> Posición Lateral de Bio (Desktop)
              </label>
              <select
                value={bioPosition}
                onChange={(e) => setBioPosition(e.target.value as BioPosition)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="left">Panel Fijo a la Izquierda (Recomendado)</option>
                <option value="right">Panel Fijo a la Derecha</option>
                <option value="top">Panel Superior Ancho Completo</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Crear Tenant</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Tenants List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-500">
            Cargando listado de negocios...
          </div>
        ) : businesses.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
            No hay tenants dados de alta. Haz clic en "Nuevo Tenant" para registrar el primero.
          </div>
        ) : (
          businesses.map((biz) => (
            <div
              key={biz.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-slate-700 transition group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 font-bold text-sm flex items-center justify-center border border-blue-500/30">
                      {biz.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-white group-hover:text-blue-400 transition">
                        {biz.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Globe className="w-3 h-3 text-slate-500" /> /{biz.slug}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTenant(biz.id, biz.name)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                    title="Eliminar tenant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Business ID:</span>
                    <span className="font-mono text-slate-300 truncate max-w-[140px]">{biz.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Layout Desktop:</span>
                    <span className="font-medium text-blue-400 capitalize">{biz.layout_config?.bio_position || 'left'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <a
                  href={`/${biz.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-xl transition"
                >
                  Ver Catalog
                </a>
                <a
                  href={`/${biz.id}/products`}
                  className="flex-1 text-center py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition"
                >
                  Administrar
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
