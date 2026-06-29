'use client';

import React from 'react';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { ShoppingBag, Calendar, Sparkles, Image as ImageIcon } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isService = product.type === 'service';

  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition duration-300 group">
      <div>
        {/* Image */}
        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
          {product.featured_image ? (
            <img
              src={product.featured_image.public_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-700">
              <ImageIcon className="w-10 h-10" />
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-lg shadow-md backdrop-blur-md ${
                isService
                  ? 'bg-purple-600/90 text-white'
                  : product.type === 'digital'
                  ? 'bg-emerald-600/90 text-white'
                  : 'bg-blue-600/90 text-white'
              }`}
            >
              {isService ? 'Servicio' : product.type}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-5 space-y-2">
          <h3 className="font-bold text-base text-white group-hover:text-blue-400 transition line-clamp-1">
            {product.name}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description || 'Sin descripción disponible.'}
          </p>
        </div>
      </div>

      {/* Footer / Price & Action */}
      <div className="p-4 pt-0 flex items-center justify-between gap-3 mt-3">
        <div>
          <span className="text-xs text-slate-400 block text-[10px] uppercase font-semibold">Precio</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-white">
              {formatCurrency(product.regular_price)}
            </span>
            {product.sale_price && (
              <span className="text-xs text-slate-500 line-through">
                {formatCurrency(product.sale_price)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => onAddToCart(product)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-xl shadow-lg transition ${
            isService
              ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/20'
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20'
          }`}
        >
          {isService ? (
            <>
              <Calendar className="w-4 h-4" />
              <span>Agendar</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Agregar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
