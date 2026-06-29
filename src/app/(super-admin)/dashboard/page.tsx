'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Business } from '@/types';
import { Store, Users, ShoppingBag, Calendar, ArrowUpRight, Plus, ExternalLink } from 'lucide-react';

export default function SuperAdminDashboard() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({
    totalTenants: 0,
    totalProducts: 0,
    totalOrders: 0,
  });

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      const supabase = createClient();

      // 1. Obtener lista de negocios
      const { data: bizData } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false });

      if (bizData) {
        setBusinesses(bizData);
        setStats((prev) => ({ ...prev, totalTenants: bizData.length }));
      }

      // 2. Obtener conteo de productos totales
      const { count: prodCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // 3. Obtener conteo de órdenes totales
      const { count: orderCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalTenants: bizData?.length || 0,
        totalProducts: prodCount || 0,
        totalOrders: orderCount || 0,
      });

      setLoading(false);
    }

    loadDashboardData();
  }, []);

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Panel de Control General</h1>
          <p className="text-xs text-slate-400 mt-1">
            Plataforma SaaS Multi-tenant: Administración centralizada de catálogos y tiendas.
          </p>
        </div>
        <Link
          href="/users"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Nuevo Tenant</span>
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Tenants (Negocios)</p>
            <p className="text-2xl font-bold text-white mt-1">{loading ? '-' : stats.totalTenants}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Productos Registrados</p>
            <p className="text-2xl font-bold text-white mt-1">{loading ? '-' : stats.totalProducts}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-2xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Órdenes Generadas</p>
            <p className="text-2xl font-bold text-white mt-1">{loading ? '-' : stats.totalOrders}</p>
          </div>
        </div>
      </div>

      {/* Business Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Tenants Activos en la Plataforma</h2>
          <span className="text-xs text-slate-500">Autenticación Cerrada</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="p-4 pl-6">Negocio / Tenant</th>
                <th className="p-4">Slug Público</th>
                <th className="p-4">ID de Negocio</th>
                <th className="p-4">Fecha Alta</th>
                <th className="p-4 pr-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Cargando información de tenants...
                  </td>
                </tr>
              ) : businesses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No hay ningún tenant registrado aún. Crea el primero con el botón superior.
                  </td>
                </tr>
              ) : (
                businesses.map((biz) => (
                  <tr key={biz.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-4 pl-6 font-semibold text-white flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                        {biz.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{biz.name}</span>
                    </td>
                    <td className="p-4 font-mono text-slate-400">/{biz.slug}</td>
                    <td className="p-4 font-mono text-slate-500 text-[11px]">{biz.id}</td>
                    <td className="p-4 text-slate-400">{new Date(biz.created_at).toLocaleDateString()}</td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <Link
                        href={`/${biz.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Showcase
                      </Link>
                      <Link
                        href={`/${biz.id}/products`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg text-xs font-medium transition"
                      >
                        Panel Tenant
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
