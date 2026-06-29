import Link from 'next/link';
import { Store, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-500/20 text-blue-400 rounded-full text-xs font-semibold mb-2">
          <Sparkles className="w-4 h-4" /> Plataforma SaaS Multi-Tenant Activa
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Catálogos Digitales & Agendamiento de Servicios
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
          Evolución del modelo "link-in-bio" hacia un micro-ecommerce y sistema de reservas en tiempo real.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-blue-600/25 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Acceder al Super Admin</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
