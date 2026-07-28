'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { formatCurrency, getDaysUntilExpiry } from '@/lib/utils/formatters';
import {
  Pill,
  AlertTriangle,
  CalendarDays,
  DollarSign,
  History,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  ChevronRight,
  Stethoscope,
  Activity,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { medicines, stockMovements, settings, currentUser, t, language } = usePharmacy();

  // Metrics Calculations
  const totalMedicines = medicines.length;
  const lowStockCount = medicines.filter((m) => m.totalStockTablets <= m.minStockLevel).length;

  let expiredCount = 0;
  let expiring30Days = 0;
  let expiring60Days = 0;
  let expiring90Days = 0;

  medicines.forEach((m) => {
    m.batches.forEach((b) => {
      const days = getDaysUntilExpiry(b.expiryDate);
      if (days <= 0) expiredCount++;
      else if (days <= 30) expiring30Days++;
      else if (days <= 60) expiring60Days++;
      else if (days <= 90) expiring90Days++;
    });
  });

  // Total inventory monetary value in IQD
  const totalInventoryValue = medicines.reduce((sum, m) => {
    const boxPrice = m.prices.priceBox || 15000;
    const baseTabletsPerBox = m.packaging.stripsPerBox * m.packaging.tabletsPerStrip || 100;
    const boxesEquivalent = m.totalStockTablets / baseTabletsPerBox;
    return sum + boxesEquivalent * boxPrice;
  }, 0);

  const recentMovements = stockMovements.slice(0, 6);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 text-white shadow-xl shadow-emerald-600/15">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md">
              <Activity className="w-3.5 h-3.5 text-emerald-200" />
              <span>{t('pharmacyWorkspace')}: {settings.name}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              {t('welcomeBack')}, {currentUser.fullName}! 👋
            </h1>
            <p className="text-xs text-emerald-100 opacity-90 max-w-xl">
              {language === 'ar'
                ? `الصيدلية تعمل بوضع صلاحيات: ${currentUser.role}. يتم تسجيل كافة حركات المخزون في السجل المعتمد.`
                : `Pharmacy operating in ${currentUser.role} mode. All stock ledger movements are logged.`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/clinical"
              className="px-4 py-2.5 rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Stethoscope className="w-4 h-4 text-emerald-600" />
              <span>{t('clinicalChecker')}</span>
            </Link>
            <Link
              href="/inventory"
              className="px-4 py-2.5 rounded-2xl bg-emerald-950/40 hover:bg-emerald-950/60 text-white text-xs font-semibold border border-white/20 flex items-center gap-2 transition-all active:scale-95"
            >
              <Package className="w-4 h-4" />
              <span>{t('inventory')}</span>
            </Link>
          </div>
        </div>

        {/* Executive KPI Stat Grid in IQD */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Medicines */}
          <div className="apple-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('totalMedicines')}</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Pill className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{totalMedicines}</span>
            </div>
            <p className="text-[11px] text-gray-400">
              {language === 'ar' ? `موزعة على ${medicines.length} تركيبة دوائية` : `Categorized across ${medicines.length} formulations`}
            </p>
          </div>

          {/* Card 2: Low Stock Alerts */}
          <div className="apple-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('lowStockWarning')}</span>
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">{lowStockCount}</span>
              <span className="text-[10px] text-amber-600 font-medium">{t('reorderNeeded')}</span>
            </div>
            <p className="text-[11px] text-gray-400">
              {language === 'ar' ? 'أدوية أقل من حد المخزون الأدنى' : 'Medicines below minimum threshold'}
            </p>
          </div>

          {/* Card 3: Expired & Near Expiry */}
          <div className="apple-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('expiredNearExpiry')}</span>
              <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <CalendarDays className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{expiredCount}</span>
              <span className="text-[10px] text-amber-600 font-medium">
                {expiring30Days} {language === 'ar' ? 'قريب الانتهاء' : 'expiring <30d'}
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              {expiring60Days + expiring90Days} {language === 'ar' ? 'خلال ٦٠-٩٠ يوماً' : 'expiring in 60-90 days'}
            </p>
          </div>

          {/* Card 4: Total Inventory Valuation in IQD */}
          <div className="apple-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('totalValuation')}</span>
              <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalInventoryValue, settings.currency, language)}
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              {language === 'ar' ? 'القيمة التقديرية بالدينار العراقي' : 'Est. retail asset value across shelf stock'}
            </p>
          </div>
        </div>

        {/* Middle Section: Expiry Matrix & Activity Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Expiry Breakdown Widget */}
          <div className="apple-card p-6 space-y-4 lg:col-span-1">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-emerald-600" />
                <span>{t('expiryRiskForecast')}</span>
              </h2>
              <Link href="/expiry" className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-1">
                <span>{language === 'ar' ? 'عرض الكل' : 'Matrix'}</span> <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <span className="font-medium text-rose-900 dark:text-rose-200">{t('alreadyExpired')}</span>
                </div>
                <span className="font-bold text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900">
                  {expiredCount}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-medium text-amber-900 dark:text-amber-200">{t('expiring30')}</span>
                </div>
                <span className="font-bold text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900">
                  {expiring30Days}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <span className="font-medium text-yellow-900 dark:text-yellow-200">{t('expiring60')}</span>
                </div>
                <span className="font-bold text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900">
                  {expiring60Days}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="font-medium text-blue-900 dark:text-blue-200">{t('expiring90')}</span>
                </div>
                <span className="font-bold text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900">
                  {expiring90Days}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity Stock Movement Stream */}
          <div className="apple-card p-6 space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-600" />
                  <span>{t('recentActivity')}</span>
                </h2>
                <p className="text-[11px] text-gray-400">
                  {language === 'ar' ? 'سجل مباشر وتلقائي لكافة حركات المخزون' : 'Live immutable transaction stream from Stock Ledger'}
                </p>
              </div>
              <Link href="/stock-ledger" className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-1">
                <span>{t('viewFullAudit')}</span> <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentMovements.map((movement) => {
                const isAddition = movement.quantityChanged > 0;
                return (
                  <div key={movement.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isAddition
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {isAddition ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {movement.medicineName}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{movement.userName}</span> • {movement.reason}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-lg text-xs ${
                          isAddition
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {isAddition ? '+' : ''}
                        {movement.quantityChanged} {movement.unit}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5">{movement.createdAt}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
