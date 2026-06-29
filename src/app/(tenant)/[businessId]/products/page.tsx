'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Product, ProductType, Category, MediaItem, ProductVariant } from '@/types';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { formatCurrency, getStoragePublicUrl } from '@/lib/utils';
import { Plus, ShoppingBag, Image as ImageIcon, Trash2, Edit, Check, X, Tag, Sparkles, Loader2 } from 'lucide-react';

export default function TenantProductsPage() {
  const params = useParams();
  const businessId = params.businessId as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<ProductType>('physical');
  const [regularPrice, setRegularPrice] = useState<string>('0.00');
  const [salePrice, setSalePrice] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Variants state
  const [variants, setVariants] = useState<{ attribute_name: string; attribute_value: string; price_modifier: number; stock: number }[]>([]);
  const [varAttr, setVarAttr] = useState<string>('Talla');
  const [varVal, setVarVal] = useState<string>('');
  const [varPrice, setVarPrice] = useState<string>('0');
  const [varStock, setVarStock] = useState<string>('10');

  const loadData = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    const supabase = createClient();

    // Fetch categories
    const { data: catData } = await supabase
      .from('categories')
      .select('*')
      .eq('business_id', businessId);
    if (catData) setCategories(catData);

    // Fetch products with media & category
    const { data: prodData } = await supabase
      .from('products')
      .select('*, featured_image:media_library!featured_image_id(*), category:categories(*), variants:product_variants(*)')
      .eq('business_id', businessId)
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
    setLoading(false);
  }, [businessId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setDescription(product.description || '');
      setType(product.type);
      setRegularPrice(product.regular_price.toString());
      setSalePrice(product.sale_price ? product.sale_price.toString() : '');
      setCategoryId(product.category_id || '');
      setIsActive(product.is_active);
      setSelectedMedia(product.featured_image || null);
      setVariants(product.variants || []);
    } else {
      setEditingProduct(null);
      setName('');
      setDescription('');
      setType('physical');
      setRegularPrice('0.00');
      setSalePrice('');
      setCategoryId(categories[0]?.id || '');
      setIsActive(true);
      setSelectedMedia(null);
      setVariants([]);
    }
    setIsModalOpen(true);
  };

  const handleAddVariant = () => {
    if (!varVal) return;
    setVariants((prev) => [
      ...prev,
      {
        attribute_name: varAttr,
        attribute_value: varVal,
        price_modifier: parseFloat(varPrice) || 0,
        stock: parseInt(varStock) || 0,
      },
    ]);
    setVarVal('');
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !regularPrice) return;

    setSubmitting(true);
    const supabase = createClient();

    const productPayload = {
      business_id: businessId,
      name: name.trim(),
      description: description.trim() || null,
      type,
      regular_price: parseFloat(regularPrice),
      sale_price: salePrice ? parseFloat(salePrice) : null,
      category_id: categoryId || null,
      is_active: isActive,
      featured_image_id: selectedMedia?.id || null,
    };

    let productId = editingProduct?.id;

    if (editingProduct) {
      const { error } = await supabase
        .from('products')
        .update(productPayload)
        .eq('id', editingProduct.id);
      if (error) alert('Error al actualizar: ' + error.message);
    } else {
      const { data, error } = await supabase
        .from('products')
        .insert(productPayload)
        .select()
        .single();
      if (error) alert('Error al crear: ' + error.message);
      if (data) productId = data.id;
    }

    // Upsert variants
    if (productId && variants.length > 0) {
      await supabase.from('product_variants').delete().eq('product_id', productId);
      const variantRecords = variants.map((v) => ({
        product_id: productId,
        attribute_name: v.attribute_name,
        attribute_value: v.attribute_value,
        price_modifier: v.price_modifier,
        stock: v.stock,
      }));
      await supabase.from('product_variants').insert(variantRecords);
    }

    setSubmitting(false);
    setIsModalOpen(false);
    loadData();
  };

  const handleDeleteProduct = async (id: string, prodName: string) => {
    if (!confirm(`¿Eliminar producto "${prodName}"?`)) return;
    const supabase = createClient();
    await supabase.from('products').delete().eq('id', id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <ShoppingBag className="w-7 h-7 text-blue-500" />
            Catálogo de Productos y Servicios
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gestiona ítems físicos, digitales y servicios agendables para tu showcase.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Añadir Producto / Servicio</span>
        </button>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-500">
            Cargando catálogo...
          </div>
        ) : products.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
            No tienes productos registrados. Crea tu primer producto o servicio.
          </div>
        ) : (
          products.map((prod) => (
            <div
              key={prod.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition group"
            >
              <div>
                <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                  {prod.featured_image ? (
                    <img
                      src={prod.featured_image.public_url}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-700">
                      <ImageIcon className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-lg shadow-md ${
                        prod.type === 'service'
                          ? 'bg-purple-600 text-white'
                          : prod.type === 'digital'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {prod.type === 'service' ? 'Servicio (Agenda)' : prod.type}
                    </span>
                    {!prod.is_active && (
                      <span className="px-2 py-1 text-[10px] font-semibold bg-red-500/80 text-white rounded-lg">
                        Oculto
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="font-bold text-base text-white group-hover:text-blue-400 transition line-clamp-1">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{prod.description || 'Sin descripción.'}</p>
                  
                  <div className="flex items-baseline gap-2 pt-2">
                    <span className="text-lg font-extrabold text-white">
                      {formatCurrency(prod.regular_price)}
                    </span>
                    {prod.sale_price && (
                      <span className="text-xs text-slate-500 line-through">
                        {formatCurrency(prod.sale_price)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenModal(prod)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-xl transition"
                >
                  <Edit className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => handleDeleteProduct(prod.id, prod.name)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition"
                  title="Eliminar producto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-3xl my-8 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="text-base font-bold text-white">
                {editingProduct ? 'Editar Producto / Servicio' : 'Nuevo Producto / Servicio'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Type selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Tipo de Ítem *</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['physical', 'digital', 'service'] as ProductType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`py-2.5 px-4 text-xs font-semibold rounded-xl border capitalize transition ${
                        type === t
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {t === 'service' ? 'Servicio (Reserva)' : t === 'physical' ? 'Físico' : 'Digital'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image selector via MediaPicker */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Imagen Destacada *</label>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
                    {selectedMedia ? (
                      <img src={selectedMedia.public_url} alt="Destacada" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-700" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-white transition flex items-center gap-2"
                  >
                    <ImageIcon className="w-4 h-4 text-blue-400" />
                    <span>{selectedMedia ? 'Cambiar Imagen' : 'Seleccionar de Biblioteca'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Nombre del Producto *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Categoría</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Sin Categoría</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Descripción</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Precio Regular ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">Precio Oferta ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Variants Section */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-400">Variantes (Tallas, Colores, Opciones)</h4>
                
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Atributo (ej. Talla)"
                    value={varAttr}
                    onChange={(e) => setVarAttr(e.target.value)}
                    className="w-28 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Valor (ej. XL)"
                    value={varVal}
                    onChange={(e) => setVarVal(e.target.value)}
                    className="w-28 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                  />
                  <input
                    type="number"
                    placeholder="Modif. $"
                    value={varPrice}
                    onChange={(e) => setVarPrice(e.target.value)}
                    className="w-24 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
                  >
                    + Agregar
                  </button>
                </div>

                {variants.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {variants.map((v, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200">
                        <span className="font-semibold text-blue-400">{v.attribute_name}:</span> {v.attribute_value} (+${v.price_modifier})
                        <button type="button" onClick={() => handleRemoveVariant(idx)} className="text-slate-400 hover:text-red-400">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20"
                >
                  {submitting ? 'Guardando...' : 'Guardar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MediaPicker Integration */}
      <MediaPicker
        businessId={businessId}
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelectMedia={(media) => setSelectedMedia(media)}
        selectedMediaId={selectedMedia?.id}
      />
    </div>
  );
}
