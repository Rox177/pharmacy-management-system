'use client';

import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { Medicine } from '@/types/pharmacy';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  medicine: Medicine | null;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  medicine,
}) => {
  const { deleteMedicine, t } = usePharmacy();

  if (!isOpen || !medicine) return null;

  const handleConfirm = () => {
    deleteMedicine(medicine.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
          <div className="flex items-center gap-3 text-rose-600">
            <div className="w-9 h-9 rounded-2xl bg-rose-100 dark:bg-rose-950/80 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">
              {t('confirmDeleteTitle')}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {t('confirmDeleteDesc')}
        </p>

        <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-1">
          <p className="font-bold text-gray-900 dark:text-white text-sm">{medicine.brandName}</p>
          <p className="text-gray-500">{medicine.genericName} • Barcode: {medicine.barcode}</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-rose-600/20"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t('confirmDelete')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
