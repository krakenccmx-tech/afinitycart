'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Order, OrderStatus } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { ShoppingCart, User, Phone, MapPin, Calendar, CheckCircle2, Clock, XCircle, ChevronRight, Loader2 } from 'lucide-react';

export default function TenantOrdersPage() {
  const params = useParams();
  const businessId = params.businessId as string;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
    setLoading(false);
  }, [businessId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'completed':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-semibold"><CheckCircle2 className="w-3.5 h-3.5" /> Completado</span>;
      case 'processing':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-semibold"><Clock className="w-3.5 h-3.5" /> En Proceso</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-semibold"><XCircle className="w-3.5 h-3.5" /> Cancelado</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold"><Clock className="w-3.5 h-3.5" /> Pendiente</span>;
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
          <ShoppingCart className="w-7 h-7 text-blue-500" />
          Órdenes y Pedidos Recibidos
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Gestiona los pedidos realizados por los clientes desde tu catálogo público.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Listado de Pedidos</h2>
            <span className="text-xs text-slate-400">Total: {orders.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="p-4 pl-6">Cliente</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Total</th>
                  <th className="p-4 pr-6 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" /> Cargando órdenes...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      No se han recibido órdenes aún.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className={`cursor-pointer hover:bg-slate-800/40 transition ${
                        selectedOrder?.id === ord.id ? 'bg-blue-600/10' : ''
                      }`}
                    >
                      <td className="p-4 pl-6 font-medium text-white">
                        <p className="font-semibold">{ord.customer_data?.name || 'Cliente sin nombre'}</p>
                        <p className="text-[11px] text-slate-400">{ord.customer_data?.phone}</p>
                      </td>
                      <td className="p-4">{getStatusBadge(ord.status)}</td>
                      <td className="p-4 font-bold text-white">{formatCurrency(ord.total_amount)}</td>
                      <td className="p-4 pr-6 text-right">
                        <ChevronRight className="w-4 h-4 ml-auto text-slate-500" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Detail Sidebar */}
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-bold text-base text-white">Detalle de la Orden</h3>
                  <p className="text-[10px] font-mono text-slate-500">ID: {selectedOrder.id}</p>
                </div>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* Customer info */}
              <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-xs">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Datos del Cliente</h4>
                <div className="flex items-center gap-2 text-slate-200">
                  <User className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="font-semibold">{selectedOrder.customer_data?.name}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                  <a href={`tel:${selectedOrder.customer_data?.phone}`} className="hover:underline">
                    {selectedOrder.customer_data?.phone}
                  </a>
                </div>
                {selectedOrder.customer_data?.address && (
                  <div className="flex items-start gap-2 text-slate-300">
                    <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{selectedOrder.customer_data.address}</span>
                  </div>
                )}
                {selectedOrder.customer_data?.notes && (
                  <div className="pt-2 border-t border-slate-800 text-slate-400 italic">
                    "{selectedOrder.customer_data.notes}"
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ítems Comprados</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800 text-xs">
                      <div>
                        <p className="font-medium text-white">{item.product?.name}</p>
                        {item.selected_variant && (
                          <p className="text-[10px] text-blue-400">
                            {item.selected_variant.attribute_name}: {item.selected_variant.attribute_value}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-500">Cant: {item.quantity}</p>
                      </div>
                      <span className="font-bold text-slate-200">
                        {formatCurrency(item.product?.regular_price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Change Buttons */}
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <label className="block text-xs font-semibold text-slate-400">Cambiar Estado:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')}
                    className="py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-semibold text-xs rounded-xl transition"
                  >
                    En Proceso
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'completed')}
                    className="py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 font-semibold text-xs rounded-xl transition"
                  >
                    Completar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 border-dashed rounded-2xl p-8 text-center text-slate-500 sticky top-6">
              Selecciona un pedido para consultar sus detalles y gestionar el envío.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
