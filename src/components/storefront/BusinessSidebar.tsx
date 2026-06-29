'use client';

import React from 'react';
import { Business, Category } from '@/types';
import { Search, Instagram, Phone, Globe, Facebook, MessageCircle, Share2 } from 'lucide-react';

interface BusinessSidebarProps {
  business: Business;
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export function BusinessSidebar({
  business,
  categories,
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}: BusinessSidebarProps) {
  const socialLinks = business.social_links || [];

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'whatsapp':
        return <MessageCircle className="w-4 h-4 text-emerald-400" />;
      case 'facebook':
        return <Facebook className="w-4 h-4 text-blue-400" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <aside className="w-full flex flex-col gap-6 p-6 md:p-8 bg-slate-900/90 border-b md:border-b-0 md:border-r border-slate-800/80 backdrop-blur-md">
      {/* Cover and Logo Profile Header */}
      <div className="relative">
        {business.cover_url && (
          <div className="h-28 w-full rounded-2xl overflow-hidden bg-slate-800 mb-4">
            <img src={business.cover_url} alt="Cover" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-black text-2xl flex items-center justify-center shadow-xl border-2 border-slate-900 shrink-0 overflow-hidden">
            {business.logo_url ? (
              <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
            ) : (
              business.name.substring(0, 2).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="font-extrabold text-xl text-white tracking-tight">{business.name}</h1>
            <p className="text-xs text-blue-400 font-medium">@{business.slug}</p>
          </div>
        </div>
      </div>

      {/* Bio / Description */}
      <p className="text-xs text-slate-300 leading-relaxed">
        ¡Bienvenidos a nuestro catálogo digital oficial! Explora nuestros productos destacados y agenda tus citas en tiempo real.
      </p>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar productos o servicios..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition shadow-inner"
        />
      </div>

      {/* Categories Horizontal Scroll / List */}
      {categories.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Categorías</h3>
          <div className="flex flex-wrap md:flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
            <button
              onClick={() => onSelectCategory(null)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl text-left transition ${
                selectedCategory === null
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Todos los ítems
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl text-left transition ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Social Links */}
      {socialLinks.length > 0 && (
        <div className="pt-4 border-t border-slate-800/80 flex items-center gap-2">
          {socialLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 transition shadow-sm"
              title={link.platform}
            >
              {getSocialIcon(link.platform)}
            </a>
          ))}
        </div>
      )}
    </aside>
  );
}
