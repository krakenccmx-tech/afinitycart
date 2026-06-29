import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Store, Users, Settings, LogOut } from 'lucide-react';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white tracking-tight">SaaS Admin</h2>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-blue-400">Super Administrator</p>
            </div>
          </div>

          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
            >
              <Store className="w-4 h-4 text-blue-400" />
              <span>Visión General</span>
            </Link>
            <Link
              href="/users"
              className="flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span>Gestión de Tenants</span>
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                SA
              </div>
              <div className="text-xs">
                <p className="font-semibold text-white">Super Admin</p>
                <p className="text-[10px] text-slate-500">admin@saas.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
