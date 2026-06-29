'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { ShoppingBag, Image as ImageIcon, ShoppingCart, Calendar, Settings, Store, ExternalLink } from 'lucide-react';

export default function TenantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const businessId = params.businessId as string;

  const navItems = [
    {
      label: 'Productos & Servicios',
      href: `/${businessId}/products`,
      icon: ShoppingBag,
    },
    {
      label: 'Biblioteca de Medios',
      href: `/${businessId}/media`,
      icon: ImageIcon,
    },
    {
      label: 'Órdenes Recibidas',
      href: `/${businessId}/orders`,
      icon: ShoppingCart,
    },
    {
      label: 'Agendamientos',
      href: `/${businessId}/appointments`,
      icon: Calendar,
    },
    {
      label: 'Configuración',
      href: `/${businessId}/settings`,
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/30">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white tracking-tight">Panel de Negocio</h2>
              <p className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">ID: {businessId}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-xl transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 space-y-3">
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
          >
            Volver a Super Admin
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
