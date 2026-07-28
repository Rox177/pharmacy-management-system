'use client';

import React from 'react';
import { X, Edit3, ScanBarcode } from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';

interface AddMedicationChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectManual: () => void;
  onSelectBarcode: () => void;
}

export const AddMedicationChoiceModal: React.FC<AddMedicationChoiceModalProps> = ({
  isOpen,
  onClose,
  onSelectManual,
  onSelectBarcode,
}) => {
  const { language } = usePharmacy();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-5 text-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            {language === 'ar' ? 'اختيار طريقة إضافة الدواء' : 'Choose How to Add Medication'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-gray-500 dark:text-gray-400">
          {language === 'ar'
            ? 'حدد طريقة الإدخال المناسبة لربط الدواء بالسجل المخزوني'
            : 'Select an entry method to register the new medication in inventory'}
        </p>

        {/* 2 Options Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option 1: Add Manually */}
          <button
            onClick={() => {
              onClose();
              onSelectManual();
            }}
            className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 transition-all text-start group space-y-2 flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white text-xs group-hover:text-emerald-600">
                {language === 'ar' ? 'إضافة يدوياً' : 'Add Manually'}
              </h4>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                {language === 'ar' ? 'إدخال كافة الحقول يدوياً' : 'Fill all form fields manually'}
              </p>
            </div>
          </button>

          {/* Option 2: Add via Barcode Scan */}
          <button
            onClick={() => {
              onClose();
              onSelectBarcode();
            }}
            className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 transition-all text-start group space-y-2 flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <ScanBarcode className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-emerald-900 dark:text-emerald-200 text-xs">
                {language === 'ar' ? 'إضافة عبر الباركود' : 'Add via Barcode Scan'}
              </h4>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                {language === 'ar' ? 'مسح الكاميرا والجلب التلقائي' : 'Scan camera & auto-fetch info'}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
