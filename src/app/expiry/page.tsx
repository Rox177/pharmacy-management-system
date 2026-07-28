'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { getDaysUntilExpiry, getExpiryBadgeInfo } from '@/lib/utils/formatters';
import { CalendarDays, ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function ExpiryPage() {
  const { medicines, adjustStock, t, language } = usePharmacy();
  const [activeTab, setActiveTab] = useState<'all' | 'expired' | '30d' | '60d' | '90d'>('all');

  const batchItems = medicines.flatMap((med) =>
    med.batches.map((batch) => ({
      medicine: med,
      batch,
      daysLeft: getDaysUntilExpiry(batch.expiryDate),
    }))
  );

  const filteredItems = batchItems.filter((item) => {
    if (activeTab === 'expired') return item.daysLeft <= 0;
    if (activeTab === '30d') return item.daysLeft > 0 && item.daysLeft <= 30;
    if (activeTab === '60d') return item.daysLeft > 30 && item.daysLeft <= 60;
    if (activeTab === '90d') return item.daysLeft > 60 && item.daysLeft <= 90;
    return item.daysLeft <= 90;
  });

  const handleMarkAsExpired = (medId: string, batchId: string, batchNo: string, currentQty: number) => {
    adjustStock(
      medId,
      batchId,
      'Expired',
      -currentQty,
      'Tablet',
      `عزل وجبة منتهية الصلاحية رقم #${batchNo}`,
      'نقل تلقائي إلى غرفة الحجر الصحي Q-1'
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <CalendarDays className="w-6 h-6 text-rose-500" />
              <span>{t('expiryRiskForecast')}</span>
            </h1>
            <p className="text-xs text-gray-500">
              {language === 'ar'
                ? 'متابعة استباقية للوجبات المنتهية وتلك التي تنتهي خلال ٣٠، ٦٠، و٩٠ يوماً'
                : 'Proactive tracking for expired batches and items expiring within 30, 60, and 90 days'}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-gray-200/60 dark:bg-gray-800/60 max-w-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all ${
              activeTab === 'all'
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            {language === 'ar' ? 'الكل < ٩٠ يوم' : 'All <90 Days'}
          </button>

          <button
            onClick={() => setActiveTab('expired')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all ${
              activeTab === 'expired'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-rose-600 dark:text-rose-400 hover:text-rose-700'
            }`}
          >
            {t('alreadyExpired')}
          </button>

          <button
            onClick={() => setActiveTab('30d')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all ${
              activeTab === '30d'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-amber-600 dark:text-amber-400 hover:text-amber-700'
            }`}
          >
            &lt;٣٠ يوم
          </button>

          <button
            onClick={() => setActiveTab('60d')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all ${
              activeTab === '60d'
                ? 'bg-yellow-500 text-white shadow-sm'
                : 'text-yellow-700 dark:text-yellow-400 hover:text-yellow-800'
            }`}
          >
            &lt;٦٠ يوم
          </button>

          <button
            onClick={() => setActiveTab('90d')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all ${
              activeTab === '90d'
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-blue-600 dark:text-blue-400 hover:text-blue-700'
            }`}
          >
            &lt;٩٠ يوم
          </button>
        </div>

        {/* Expiry Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.length === 0 ? (
            <div className="col-span-full apple-card p-12 text-center text-gray-500 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="font-semibold text-sm">
                {language === 'ar' ? 'لا توجد وجبات تطابق هذا الفلتر' : 'No batches match this expiry risk filter.'}
              </p>
            </div>
          ) : (
            filteredItems.map(({ medicine, batch, daysLeft }) => {
              const badgeInfo = getExpiryBadgeInfo(batch.expiryDate, language);
              const isExpired = daysLeft <= 0;

              return (
                <div key={batch.id} className="apple-card p-5 space-y-3 relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        href={`/inventory/${medicine.id}`}
                        className="font-bold text-sm text-gray-900 dark:text-white hover:text-emerald-600 truncate block"
                      >
                        {medicine.brandName}
                      </Link>
                      <p className="text-xs text-gray-500 truncate">{medicine.genericName}</p>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeInfo.badgeClass}`}>
                      {badgeInfo.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100 dark:border-gray-800">
                    <div>
                      <span className="text-[10px] text-gray-400">{t('batchNumber')}</span>
                      <p className="font-mono font-bold text-gray-900 dark:text-white">{batch.batchNumber}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400">{t('expiryDate')}</span>
                      <p className="font-semibold text-rose-600 dark:text-rose-400">{batch.expiryDate}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400">{t('currentStock')}</span>
                      <p className="font-bold text-gray-900 dark:text-white">{batch.quantityTablets} قرص</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400">{t('storageLocation')}</span>
                      <p className="font-medium text-gray-700 dark:text-gray-300">{medicine.storageLocation}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <Link
                      href={`/inventory/${medicine.id}`}
                      className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>{t('viewDetails')}</span> <ArrowRight className="w-3 h-3" />
                    </Link>

                    {isExpired && batch.quantityTablets > 0 && (
                      <button
                        onClick={() =>
                          handleMarkAsExpired(medicine.id, batch.id, batch.batchNumber, batch.quantityTablets)
                        }
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold rounded-xl shadow-sm"
                      >
                        {language === 'ar' ? 'عزل للمستودع' : 'Quarantine Stock'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}
