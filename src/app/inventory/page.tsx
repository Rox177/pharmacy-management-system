'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { formatCurrency, getStockStatusInfo } from '@/lib/utils/formatters';
import { StockAdjustmentModal } from '@/components/inventory/StockAdjustmentModal';
import { MedicineFormModal } from '@/components/inventory/MedicineFormModal';
import { DeleteConfirmModal } from '@/components/inventory/DeleteConfirmModal';
import { BarcodeScannerModal } from '@/components/barcode/BarcodeScannerModal';
import { AddMedicationChoiceModal } from '@/components/inventory/AddMedicationChoiceModal';
import { Medicine } from '@/types/pharmacy';
import Link from 'next/link';
import {
  Pill,
  Search,
  Plus,
  Eye,
  Edit,
  History,
  Trash2,
  ScanBarcode,
} from 'lucide-react';

export default function InventoryPage() {
  const {
    medicines,
    categories,
    settings,
    currentUser,
    canManageMedicines,
    canDeleteMedicines,
    canManageStock,
    t,
    language,
  } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  // Modals state
  const [selectedMedForAdjust, setSelectedMedForAdjust] = useState<Medicine | null>(null);
  const [selectedMedForEdit, setSelectedMedForEdit] = useState<Medicine | null>(null);
  const [selectedMedForDelete, setSelectedMedForDelete] = useState<Medicine | null>(null);

  const [isChoiceModalOpen, setIsChoiceModalOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isBarcodeScanOpen, setIsBarcodeScanOpen] = useState(false);

  // Barcode Add flow prefilled state
  const [scannedBarcodePrefill, setScannedBarcodePrefill] = useState('');
  const [onlinePrefillData, setOnlinePrefillData] = useState<{
    brandName?: string;
    genericName?: string;
    manufacturer?: string;
  } | undefined>(undefined);

  // Filtering Logic
  const filteredMedicines = medicines.filter((m) => {
    const q = searchQuery.toLowerCase().trim();
    if (
      q &&
      !m.brandName.toLowerCase().includes(q) &&
      !m.genericName.toLowerCase().includes(q) &&
      !m.barcode.includes(q) &&
      !m.manufacturer.toLowerCase().includes(q)
    ) {
      return false;
    }

    if (selectedCategory !== 'all' && m.categoryId !== selectedCategory) return false;
    if (stockFilter === 'low' && m.totalStockTablets > m.minStockLevel) return false;
    if (stockFilter === 'out' && m.totalStockTablets > 0) return false;

    return true;
  });

  const handleOpenAddWithBarcode = (
    barcode: string,
    prefilledData?: { brandName?: string; genericName?: string; manufacturer?: string }
  ) => {
    setSelectedMedForEdit(null);
    setScannedBarcodePrefill(barcode);
    setOnlinePrefillData(prefilledData);
    setIsEditOpen(true);
  };

  const handleOpenStockAdjustment = (medicine: Medicine) => {
    setSelectedMedForAdjust(medicine);
    setIsAdjustOpen(true);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Pill className="w-6 h-6 text-emerald-600" />
              <span>{t('medicineMaster')}</span>
            </h1>
            <p className="text-xs text-gray-500">
              {t('manageInventoryDesc')} • {language === 'ar' ? 'المستخدم الحالي' : 'Active User'}:{' '}
              <span className="font-bold text-gray-800 dark:text-gray-200">{currentUser.fullName} ({currentUser.role})</span>
            </p>
          </div>

          {/* Action Buttons */}
          {canManageMedicines() && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Primary "Add Medication" Button -> Opens Choice Dialog */}
              <button
                onClick={() => setIsChoiceModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
              >
                <Plus className="w-4.5 h-4.5" />
                <span>{language === 'ar' ? 'إضافة دواء' : 'Add Medication'}</span>
              </button>

              {/* Secondary "Add Medication via Barcode" Button -> Opens Barcode Scanner */}
              <button
                onClick={() => setIsBarcodeScanOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-semibold text-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 transition-all active:scale-95"
              >
                <ScanBarcode className="w-4.5 h-4.5 text-emerald-600" />
                <span>{language === 'ar' ? 'إضافة دواء عبر الباركود' : 'Add Medication via Barcode'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="apple-card p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent focus:border-emerald-500 text-gray-900 dark:text-white outline-none"
              />
            </div>

            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent text-gray-900 dark:text-white outline-none font-medium"
              >
                <option value="all">{t('allCategories')}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | 'low' | 'out')}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent text-gray-900 dark:text-white outline-none font-medium"
              >
                <option value="all">{t('allStockStatuses')}</option>
                <option value="low">{t('lowStock')}</option>
                <option value="out">{t('outOfStock')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Master Inventory Data Table */}
        <div className="apple-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4">{t('medicineAndForm')}</th>
                  <th className="p-4">{t('categoryCompany')}</th>
                  <th className="p-4">{t('barcodeStorage')}</th>
                  <th className="p-4">{t('pricePerUnit')}</th>
                  <th className="p-4">{t('currentStock')}</th>
                  <th className="p-4">{t('status')}</th>
                  <th className="p-4 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredMedicines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      {language === 'ar' ? 'لا توجد أدوية تطابق خيارات البحث' : 'No medicines match the selected filter criteria.'}
                    </td>
                  </tr>
                ) : (
                  filteredMedicines.map((m) => {
                    const statusInfo = getStockStatusInfo(m, language);
                    const baseTabletsPerBox = m.packaging.stripsPerBox * m.packaging.tabletsPerStrip || 1;
                    const boxesEquivalent = (m.totalStockTablets / baseTabletsPerBox).toFixed(1);

                    return (
                      <tr key={m.id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
                              <Pill className="w-5 h-5" />
                            </div>
                            <div>
                              <Link
                                href={`/inventory/${m.id}`}
                                className="font-bold text-gray-900 dark:text-white hover:text-emerald-600 text-sm"
                              >
                                {m.brandName}
                              </Link>
                              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                {m.genericName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            {m.categoryName || 'General'}
                          </span>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">{m.manufacturer}</p>
                        </td>

                        <td className="p-4">
                          <div className="font-mono text-gray-800 dark:text-gray-200 font-medium">{m.barcode}</div>
                          <span className="text-[10px] text-gray-500">{m.storageLocation}</span>
                        </td>

                        {/* IQD Currency Display */}
                        <td className="p-4">
                          <div className="font-bold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(m.prices.priceBox, settings.currency, language)}
                          </div>
                          <div className="text-[10px] text-gray-500">
                            {formatCurrency(m.prices.priceStrip, settings.currency, language)} / {language === 'ar' ? 'شريط' : 'Strip'}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-gray-900 dark:text-white">
                            {m.totalStockTablets.toLocaleString()} <span className="text-[10px] font-normal text-gray-500">{language === 'ar' ? 'قرص' : 'Tabs'}</span>
                          </div>
                          <span className="text-[10px] text-emerald-600 font-medium">
                            ≈ {boxesEquivalent} {language === 'ar' ? 'علبة' : 'Boxes'}
                          </span>
                        </td>

                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusInfo.badgeClass}`}>
                            {statusInfo.label}
                          </span>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/inventory/${m.id}`}
                              className="p-2 rounded-xl text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                              title={t('viewDetails')}
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {canManageStock() && (
                              <button
                                onClick={() => {
                                  setSelectedMedForAdjust(m);
                                  setIsAdjustOpen(true);
                                }}
                                className="p-2 rounded-xl text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                                title="Adjust Stock Ledger"
                              >
                                <History className="w-4 h-4" />
                              </button>
                            )}

                            {canManageMedicines() && (
                              <button
                                onClick={() => {
                                  setSelectedMedForEdit(m);
                                  setIsEditOpen(true);
                                }}
                                className="p-2 rounded-xl text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                                title={t('editMedicine')}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}

                            {canDeleteMedicines() && (
                              <button
                                onClick={() => {
                                  setSelectedMedForDelete(m);
                                  setIsDeleteOpen(true);
                                }}
                                className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                                title={t('deleteMedicine')}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Choice Modal Dialog: Add Manually OR Add via Barcode Scan */}
      <AddMedicationChoiceModal
        isOpen={isChoiceModalOpen}
        onClose={() => setIsChoiceModalOpen(false)}
        onSelectManual={() => {
          setSelectedMedForEdit(null);
          setScannedBarcodePrefill('');
          setOnlinePrefillData(undefined);
          setIsEditOpen(true);
        }}
        onSelectBarcode={() => setIsBarcodeScanOpen(true)}
      />

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeScanOpen}
        onClose={() => setIsBarcodeScanOpen(false)}
        onOpenAddMedicineWithBarcode={handleOpenAddWithBarcode}
        onOpenStockAdjustment={handleOpenStockAdjustment}
      />

      {/* Stock Adjustment Modal */}
      <StockAdjustmentModal
        isOpen={isAdjustOpen}
        onClose={() => setIsAdjustOpen(false)}
        targetMedicine={selectedMedForAdjust}
      />

      {/* Medicine Form Edit Modal */}
      <MedicineFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        initialBarcode={scannedBarcodePrefill}
        prefilledData={onlinePrefillData}
        medicineToEdit={selectedMedForEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        medicine={selectedMedForDelete}
      />
    </AppShell>
  );
}
