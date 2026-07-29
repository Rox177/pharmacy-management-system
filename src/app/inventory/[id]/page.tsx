'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { formatCurrency, getExpiryBadgeInfo } from '@/lib/utils/formatters';
import { StockAdjustmentModal } from '@/components/inventory/StockAdjustmentModal';
import { MedicineFormModal } from '@/components/inventory/MedicineFormModal';
import Link from 'next/link';
import Image from 'next/image';
import {
  Pill,
  ArrowLeft,
  CalendarDays,
  Layers,
  History,
  Edit,
  Stethoscope,
  AlertTriangle,
} from 'lucide-react';

export default function MedicineDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const medicineId = params.id as string;

  const {
    getMedicineById,
    stockMovements,
    settings,
    canManageMedicines,
    canManageStock,
    t,
    language,
  } = usePharmacy();

  const medicine = getMedicineById(medicineId);

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (!medicine) {
    return (
      <AppShell>
        <div className="p-12 text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold">
            {language === 'ar' ? 'لم يتم العثور على دواء بهذا الرقم' : 'Medicine Record Not Found'}
          </h2>
          <button
            onClick={() => router.push('/inventory')}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
          >
            {language === 'ar' ? 'العودة للمخزون' : 'Back to Inventory'}
          </button>
        </div>
      </AppShell>
    );
  }

  const medMovements = stockMovements.filter((m) => m.medicineId === medicine.id);
  const baseTabletsPerBox = medicine.packaging.stripsPerBox * medicine.packaging.tabletsPerStrip || 100;
  const boxesEquivalent = (medicine.totalStockTablets / baseTabletsPerBox).toFixed(1);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Navigation Top Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/inventory')}
            className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-emerald-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'ar' ? 'العودة لسجل المخزون الرئيسي' : 'Back to Inventory Master'}</span>
          </button>

          <div className="flex items-center gap-2">
            <Link
              href={`/clinical?drugA=${encodeURIComponent(medicine.brandName)}`}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-emerald-100 transition-colors"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{t('clinicalChecker')}</span>
            </Link>

            {canManageMedicines() && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Edit className="w-4 h-4" />
                <span>{t('editMedicine')}</span>
              </button>
            )}

            {canManageStock() && (
              <button
                onClick={() => setIsAdjustModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
              >
                <History className="w-4 h-4" />
                <span>{language === 'ar' ? 'تسجيل حركة مخزون' : 'Record Stock Movement'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Profile Main Banner */}
        <div className="apple-card p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Photo */}
          <div className="md:col-span-1 aspect-square rounded-2xl bg-gray-100 dark:bg-gray-800 overflow-hidden border border-gray-200 dark:border-gray-700 relative flex items-center justify-center">
            {medicine.imageUrl ? (
              <Image
                src={medicine.imageUrl}
                alt={medicine.brandName}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 25vw"
              />
            ) : (
              <Pill className="w-16 h-16 text-emerald-500/40" />
            )}
            <div className="absolute top-2 right-2 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-gray-200 dark:border-gray-700">
              {medicine.storageLocation}
            </div>
          </div>

          {/* Core Info */}
          <div className="md:col-span-3 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {medicine.categoryName}
                </span>
                <span className="text-xs text-gray-500 font-mono">Barcode: {medicine.barcode}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{medicine.brandName}</h1>
              <p className="text-xs text-gray-500 font-medium">
                {t('genericName')}: <span className="text-gray-900 dark:text-gray-200 font-semibold">{medicine.genericName}</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">{t('manufacturer')}: {medicine.manufacturer}</p>
            </div>

            {/* Quick Metrics in IQD */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-gray-100 dark:border-gray-800">
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-400 text-[10px]">{t('currentStock')}</span>
                <p className="font-bold text-gray-900 dark:text-white text-base mt-0.5">
                  {medicine.totalStockTablets.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-gray-500">{language === 'ar' ? 'قرص' : 'Tabs'}</span>
                </p>
                <p className="text-[10px] text-emerald-600">≈ {boxesEquivalent} {language === 'ar' ? 'علبة' : 'Boxes'}</p>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-400 text-[10px]">{t('sellingPrice')}</span>
                <p className="font-bold text-emerald-600 text-base mt-0.5">
                  {formatCurrency(medicine.prices.priceBox, settings.currency, language)}
                </p>
                <p className="text-[10px] text-gray-400">
                  {t('purchasePrice')}: {formatCurrency(medicine.prices.costBox, settings.currency, language)}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-400 text-[10px]">{language === 'ar' ? 'الحد الأدنى للتنبيه' : 'Min Reorder Level'}</span>
                <p className="font-bold text-gray-900 dark:text-white text-base mt-0.5">
                  {medicine.minStockLevel}{' '}
                  <span className="text-xs font-normal text-gray-500">{language === 'ar' ? 'قرص' : 'Tabs'}</span>
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-400 text-[10px]">{t('supplier')}</span>
                <p className="font-bold text-gray-900 dark:text-white truncate mt-0.5">
                  {medicine.supplierName || 'المذخر الرئيسي'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Multi Packaging Prices Matrix in IQD */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="apple-card p-6 space-y-4">
            <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ar' ? 'أسعار التجزئة والجملة بالدينار العراقي' : 'Multi-Packaging Price Breakdown'}</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold">{language === 'ar' ? 'كرتون' : 'Carton'}</span>
                <p className="font-bold text-emerald-600 text-sm mt-1">
                  {formatCurrency(medicine.prices.priceCarton, settings.currency, language)}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-center border border-emerald-200 dark:border-emerald-800">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 uppercase font-bold">
                  {language === 'ar' ? 'علبة (قياسي)' : 'Box (Standard)'}
                </span>
                <p className="font-bold text-emerald-600 text-sm mt-1">
                  {formatCurrency(medicine.prices.priceBox, settings.currency, language)}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold">{language === 'ar' ? 'شريط' : 'Strip'}</span>
                <p className="font-bold text-emerald-600 text-sm mt-1">
                  {formatCurrency(medicine.prices.priceStrip, settings.currency, language)}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold">{language === 'ar' ? 'قرص' : 'Tablet'}</span>
                <p className="font-bold text-emerald-600 text-sm mt-1">
                  {formatCurrency(medicine.prices.priceTablet, settings.currency, language)}
                </p>
              </div>
            </div>
          </div>

          {/* Active Batches */}
          <div className="apple-card p-6 space-y-4">
            <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
              <CalendarDays className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ar' ? 'الوجبات وتواريخ الانتهاء' : 'Active Batches & Expiry Dates'}</span>
            </h2>

            <div className="space-y-3 text-xs">
              {medicine.batches.map((b) => {
                const expiryInfo = getExpiryBadgeInfo(b.expiryDate, language);
                return (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-mono font-bold text-gray-900 dark:text-white">{b.batchNumber}</span>
                    </div>

                    <div className="text-center">
                      <span className="font-bold text-gray-900 dark:text-white">{b.quantityTablets}</span>
                      <p className="text-[10px] text-gray-400">{language === 'ar' ? 'قرص متوفر' : 'Tablets In Stock'}</p>
                    </div>

                    <div className="text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${expiryInfo.badgeClass}`}>
                        {b.expiryDate} ({expiryInfo.label})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stock Movement Timeline */}
        <div className="apple-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ar' ? 'الجدول الزمني لحركات هذا الدواء' : 'Inventory Stock Movement Timeline'}</span>
            </h2>
          </div>

          <div className="relative pl-6 space-y-4">
            {medMovements.map((mov) => {
              return (
                <div key={mov.id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{mov.medicineName}</span>
                    <span className="text-[10px] text-gray-400">{mov.createdAt}</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 mt-1 font-semibold">{mov.userName}: {mov.reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <StockAdjustmentModal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        targetMedicine={medicine}
      />

      <MedicineFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        medicineToEdit={medicine}
      />
    </AppShell>
  );
}
