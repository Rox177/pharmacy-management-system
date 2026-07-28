'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';

interface FloatingAddButtonProps {
  onClick: () => void;
}

export const FloatingAddButton: React.FC<FloatingAddButtonProps> = ({ onClick }) => {
  const { t, canManageMedicines } = usePharmacy();

  if (!canManageMedicines()) return null;

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 end-6 z-40 px-5 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs flex items-center gap-2 shadow-2xl shadow-emerald-600/50 border border-emerald-400/30 backdrop-blur-lg transition-all"
      title={t('addMedicine')}
    >
      <Plus className="w-5 h-5" />
      <span className="hidden sm:inline">{t('addMedicine')}</span>
    </button>
  );
};
