'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Appointment, AppointmentStatus } from '@/types';
import { Calendar, User, Phone, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function TenantAppointmentsPage() {
  const params = useParams();
  const businessId = params.businessId as string;

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAppointments = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:products(*)')
      .eq('business_id', businessId)
      .order('datetime_start', { ascending: true });

    if (!error && data) {
      setAppointments(data);
    }
    setLoading(false);
  }, [businessId]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleUpdateStatus = async (id: string, newStatus: AppointmentStatus) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('appointments')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      );
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
          <Calendar className="w-7 h-7 text-purple-500" />
          Agenda de Citas y Reservas
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Controla los agendamientos de servicios realizados por tus clientes.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Citas Reservadas</h2>
          <span className="text-xs text-slate-400">Total: {appointments.length}</span>
        </div>

        <div className="divide-y divide-slate-800/60">
          {loading ? (
            <div className="p-12 text-center text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-500" /> Cargando agenda...
            </div>
          ) : appointments.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No hay agendamientos registrados en tu calendario.
            </div>
          ) : (
            appointments.map((app) => (
              <div key={app.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/20 transition">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-2xl shrink-0 mt-1">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-white">{app.service?.name || 'Servicio Agendado'}</h3>
                    <p className="text-xs text-purple-400 font-medium flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(app.datetime_start).toLocaleString()}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                      <span className="flex items-center gap-1 text-slate-200 font-medium">
                        <User className="w-3.5 h-3.5 text-slate-500" /> {app.customer_data?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-500" /> {app.customer_data?.phone}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-semibold uppercase tracking-wider ${
                      app.status === 'confirmed'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : app.status === 'cancelled'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {app.status}
                  </span>

                  {app.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'confirmed')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md transition"
                    >
                      Confirmar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
