'use client';

import React, { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency } from '@/lib/utils';
import { ShoppingBag, X, Trash2, Plus, Minus, CheckCircle, ArrowRight, Calendar, User, Phone, MapPin, Loader2 } from 'lucide-react';

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalAmount,
  } = useCartStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  
  // Customer checkout form state
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup' | 'on_site'>('delivery');
  const [address, setAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || items.length === 0) return;

    setSubmitting(true);
    const supabase = createClient();
    const businessId = items[0].product.business_id;

    const customer_data = {
      name: name.trim(),
      phone: phone.trim(),
      delivery_method: deliveryMethod,
      address: address.trim() || null,
      notes: notes.trim() || null,
    };

    // 1. Crear Orden en Supabase
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        business_id: businessId,
        customer_data,
        total_amount: getTotalAmount(),
        status: 'pending',
        items: items,
      })
      .select()
      .single();

    if (orderError) {
      alert('Error al procesar el pedido: ' + orderError.message);
      setSubmitting(false);
      return;
    }

    // 2. Si hay ítems de tipo servicio con agendamiento, registrar citas
    for (const item of items) {
      if (item.product.type === 'service' && item.appointment) {
        await supabase.from('appointments').insert({
          business_id: businessId,
          service_id: item.product.id,
          customer_data,
          datetime_start: item.appointment.datetime_start,
          datetime_end: item.appointment.datetime_end,
          status: 'pending',
        });
      }
    }

    setSubmitting(false);
    setOrderId(orderData.id);
    setStep('success');
    clearCart();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl">
          
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-white">
                {step === 'cart' ? 'Tu Carrito' : step === 'checkout' ? 'Checkout Rápido' : '¡Pedido Confirmado!'}
              </h2>
            </div>
            <button onClick={closeCart} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {step === 'cart' && (
              <>
                {items.length === 0 ? (
                  <div className="py-20 text-center text-slate-500 flex flex-col items-center justify-center">
                    <ShoppingBag className="w-12 h-12 mb-3 text-slate-700" />
                    <p className="text-sm font-semibold">Tu carrito está vacío</p>
                    <p className="text-xs text-slate-600 mt-1">Añade productos para comenzar tu compra.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item) => {
                      const itemPrice = (item.product.sale_price || item.product.regular_price) + (item.selected_variant?.price_modifier || 0);
                      return (
                        <div key={item.cart_id} className="flex gap-4 p-3 bg-slate-950/60 border border-slate-800 rounded-2xl">
                          <div className="w-16 h-16 rounded-xl bg-slate-900 overflow-hidden shrink-0">
                            {item.product.featured_image ? (
                              <img src={item.product.featured_image.public_url} alt={item.product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-700 text-xs">Sin Foto</div>
                            )}
                          </div>

                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between">
                                <h4 className="font-bold text-xs text-white line-clamp-1">{item.product.name}</h4>
                                <button onClick={() => removeItem(item.cart_id)} className="text-slate-500 hover:text-red-400">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {item.selected_variant && (
                                <p className="text-[10px] text-blue-400 font-medium">
                                  {item.selected_variant.attribute_name}: {item.selected_variant.attribute_value}
                                </p>
                              )}
                              {item.appointment && (
                                <p className="text-[10px] text-purple-400 font-medium flex items-center gap-1 mt-0.5">
                                  <Calendar className="w-3 h-3" /> {new Date(item.appointment.datetime_start).toLocaleString()}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between mt-2">
                              <span className="font-extrabold text-xs text-white">{formatCurrency(itemPrice)}</span>
                              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-0.5">
                                <button onClick={() => updateQuantity(item.cart_id, item.quantity - 1)} className="text-slate-400 hover:text-white">
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-bold text-white px-1">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.cart_id, item.quantity + 1)} className="text-slate-400 hover:text-white">
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {step === 'checkout' && (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-blue-400" /> Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-blue-400" /> Teléfono de Contacto / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+54 9 11 1234 5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Método de Entrega</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'delivery', label: 'Envío domicilio' },
                      { id: 'pickup', label: 'Retiro en local' },
                      { id: 'on_site', label: 'En mesa/sitio' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDeliveryMethod(m.id as any)}
                        className={`py-2 text-[11px] font-semibold rounded-xl border transition ${
                          deliveryMethod === m.id
                            ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {deliveryMethod === 'delivery' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-400" /> Dirección de Entrega
                    </label>
                    <input
                      type="text"
                      placeholder="Calle, número, depto y ciudad"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Notas adicionales</label>
                  <textarea
                    rows={2}
                    placeholder="Instrucciones especiales para el pedido..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2 mt-4"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  <span>{submitting ? 'Enviando Pedido...' : 'Confirmar y Enviar Pedido'}</span>
                </button>
              </form>
            )}

            {step === 'success' && (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-xl">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-white">¡Muchas Gracias por tu Compra!</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Hemos registrado tu pedido exitosamente. Nos pondremos en contacto contigo a la brevedad.
                </p>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-mono text-slate-400">
                  ID de Orden: {orderId}
                </div>
                <button
                  onClick={closeCart}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl transition"
                >
                  Cerrar
                </button>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          {step === 'cart' && items.length > 0 && (
            <div className="p-6 border-t border-slate-800 bg-slate-950/60 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Total a Pagar:</span>
                <span className="text-xl font-black text-white">{formatCurrency(getTotalAmount())}</span>
              </div>
              <button
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2"
              >
                <span>Proceder al Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
