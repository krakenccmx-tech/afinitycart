'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Business, Category, Product } from '@/types';
import { BusinessSidebar } from '@/components/storefront/BusinessSidebar';
import { ProductCard } from '@/components/storefront/ProductCard';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AppointmentModal } from '@/components/cart/AppointmentModal';
import { getStoragePublicUrl } from '@/lib/utils';
import { Loader2, Store, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';

export default function StorefrontPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { addItem, toggleCart, getTotalItems } = useCartStore();

  const loadStorefrontData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    const supabase = createClient();

    // 1. Fetch business by slug
    const { data: bizData } = await supabase
      .from('businesses')
      .select('*')
      .eq('slug', slug)
      .single();

    if (bizData) {
      setBusiness(bizData);

      // 2. Fetch categories
      const { data: catData } = await supabase
        .from('categories')
        .select('*')
        .eq('business_id', bizData.id)
        .order('sort_order', { ascending: true });
      if (catData) setCategories(catData);

      // 3. Fetch active products
      const { data: prodData } = await supabase
        .from('products')
        .select('*, featured_image:media_library!featured_image_id(*), variants:product_variants(*)')
        .eq('business_id', bizData.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (prodData) {
        const formatted = prodData.map((p) => ({
          ...p,
          featured_image: p.featured_image
            ? {
                ...p.featured_image,
                public_url: getStoragePublicUrl(p.featured_image.file_path),
              }
            : null,
        }));
        setProducts(formatted);
      }
    }

    setLoading(false);
  }, [slug]);

  useEffect(() => {
    loadStorefrontData();
  }, [loadStorefrontData]);

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory ? p.category_id === selectedCategory : true;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mr-3 text-blue-500" /> Cargando catálogo digital...
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 text-center">
        <Store className="w-16 h-16 text-slate-700 mb-4" />
        <h1 className="text-xl font-bold text-white mb-2">Catálogo No Encontrado</h1>
        <p className="text-xs text-slate-500 max-w-sm">
          El negocio al que intentas acceder no existe o no se encuentra activo en este momento.
        </p>
      </div>
    );
  }

  const bioPos = business.layout_config?.bio_position || 'left';
  const totalCartItems = getTotalItems();

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Floating Cart Trigger Button */}
      <button
        onClick={toggleCart}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-full shadow-2xl shadow-blue-600/50 transition transform hover:scale-105"
      >
        <ShoppingCart className="w-5 h-5" />
        <span>Mi Carrito</span>
        {totalCartItems > 0 && (
          <span className="w-5 h-5 rounded-full bg-white text-blue-600 font-black text-[11px] flex items-center justify-center ml-1">
            {totalCartItems}
          </span>
        )}
      </button>

      {/* Main Layout Container */}
      <div
        className={`flex-1 flex flex-col ${
          bioPos === 'right' ? 'md:flex-row-reverse' : bioPos === 'top' ? 'md:flex-col' : 'md:flex-row'
        }`}
      >
        {/* Sidebar / Bio Container */}
        <div className={bioPos === 'top' ? 'w-full' : 'w-full md:w-80 md:sticky md:top-0 md:h-screen shrink-0'}>
          <BusinessSidebar
            business={business}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </div>

        {/* Main Products Area */}
        <main className="flex-1 p-6 md:p-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white"> Catálogo de Ítems</h2>
            <span className="text-xs text-slate-400">Mostrando {filteredProducts.length} resultados</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/20 text-slate-500">
              No se encontraron productos en esta categoría o búsqueda.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Cart Drawer & Appointment Modal */}
      <CartDrawer />
      <AppointmentModal />
    </div>
  );
}
