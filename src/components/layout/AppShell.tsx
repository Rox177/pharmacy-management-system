'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BarcodeScannerModal } from '@/components/barcode/BarcodeScannerModal';
import { MedicineFormModal } from '@/components/inventory/MedicineFormModal';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { FloatingAddButton } from '@/components/inventory/FloatingAddButton';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [isAddMedicineModalOpen, setIsAddMedicineModalOpen] = useState(false);
  const [prefilledBarcode, setPrefilledBarcode] = useState('');

  const handleOpenAddWithBarcode = (barcode: string) => {
    setPrefilledBarcode(barcode);
    setIsAddMedicineModalOpen(true);
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-[#0b0f17] text-gray-900 dark:text-gray-100 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        onOpenBarcodeModal={() => setIsBarcodeModalOpen(true)}
        onOpenAddMedicineModal={() => {
          setPrefilledBarcode('');
          setIsAddMedicineModalOpen(true);
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Header
          onOpenBarcodeModal={() => setIsBarcodeModalOpen(true)}
          onOpenAddMedicineModal={() => {
            setPrefilledBarcode('');
            setIsAddMedicineModalOpen(true);
          }}
        />
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* Floating Add Medicine Action Button */}
      <FloatingAddButton
        onClick={() => {
          setPrefilledBarcode('');
          setIsAddMedicineModalOpen(true);
        }}
      />

      {/* Interactive Toast Notifications */}
      <ToastContainer />

      {/* Camera Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        onOpenAddMedicineWithBarcode={handleOpenAddWithBarcode}
      />

      {/* New Medicine Creation Modal */}
      <MedicineFormModal
        isOpen={isAddMedicineModalOpen}
        onClose={() => setIsAddMedicineModalOpen(false)}
        initialBarcode={prefilledBarcode}
      />
    </div>
  );
};
