'use client';

import React, { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { Calendar as CalendarIcon, Clock, Check, X } from 'lucide-react';

export function AppointmentModal() {
  const { serviceModalProduct, setServiceModalProduct, addItem } = useCartStore();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedTime, setSelectedTime] = useState<string>('10:00');

  if (!serviceModalProduct) return null;

  const availableSlots = [
    '09:00', '10:00', '11:00', '12:00', 
    '14:00', '15:00', '16:00', '17:00'
  ];

  const handleConfirm = () => {
    const datetime_start = `${selectedDate}T${selectedTime}:00Z`;
    // Asumimos 1 hora de duración estándar para la cita
    const startHour = parseInt(selectedTime.split(':')[0]);
    const endHourStr = (startHour + 1).toString().padStart(2, '0');
    const datetime_end = `${selectedDate}T${endHourStr}:00Z`;

    addItem(serviceModalProduct, null, { datetime_start, datetime_end });
    setServiceModalProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Agendar Servicio</h3>
              <p className="text-xs text-purple-400 font-medium">{serviceModalProduct.name}</p>
            </div>
          </div>
          <button
            onClick={() => setServiceModalProduct(null)}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Date input */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-purple-400" /> Selecciona el Día
          </label>
          <input
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Time slots */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-purple-400" /> Selecciona el Horario Disponible
          </label>
          <div className="grid grid-cols-4 gap-2">
            {availableSlots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedTime(slot)}
                className={`py-2 text-xs font-semibold rounded-xl border transition ${
                  selectedTime === slot
                    ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
          <button
            onClick={() => setServiceModalProduct(null)}
            className="px-4 py-2 bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-purple-600/20 transition"
          >
            <Check className="w-4 h-4" /> Confirmar y Añadir
          </button>
        </div>
      </div>
    </div>
  );
}
