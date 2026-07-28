'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { exportStockLedgerToPDF, exportToExcel, exportToCSV } from '@/lib/utils/export-utils';
import { StockMovementType, StockMovement } from '@/types/pharmacy';
import {
  History,
  Search,
  FileText,
  FileSpreadsheet,
  Download,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

export default function StockLedgerPage() {
  const { stockMovements, reverseStockMovement, currentUser, t, language } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMovementType, setSelectedMovementType] = useState<string>('all');
  const [reversalModalMovement, setReversalModalMovement] = useState<StockMovement | null>(null);
  const [reversalReason, setReversalReason] = useState(
    language === 'ar' ? 'تصحيح إدخال خاطئ في السجل' : 'Data entry mistake correction'
  );

  const movementTypes: StockMovementType[] = [
    'Initial Stock',
    'Purchase',
    'Sale',
    'Manual Adjustment',
    'Return from Customer',
    'Return to Supplier',
    'Damaged',
    'Expired',
    'Lost',
    'Inventory Count Correction',
    'Transfer Between Storage Locations',
    'Medicine Deletion',
  ];

  const filteredMovements = stockMovements.filter((m) => {
    const q = searchQuery.toLowerCase().trim();
    if (
      q &&
      !m.medicineName.toLowerCase().includes(q) &&
      !m.userName.toLowerCase().includes(q) &&
      !m.reason.toLowerCase().includes(q) &&
      !(m.batchNumber && m.batchNumber.toLowerCase().includes(q))
    ) {
      return false;
    }

    if (selectedMovementType !== 'all' && m.movementType !== selectedMovementType) return false;

    return true;
  });

  const handleExportPDF = () => exportStockLedgerToPDF(filteredMovements);

  const handleExportExcel = () => {
    const headers = ['Timestamp', 'User', 'Medicine', 'Batch #', 'Type', 'Qty Changed', 'Unit', 'Balance After', 'Reason'];
    const rows = filteredMovements.map((m) => [
      m.createdAt,
      m.userName,
      m.medicineName,
      m.batchNumber || 'N/A',
      m.movementType,
      m.quantityChanged,
      m.unit,
      m.quantityAfter,
      m.reason,
    ]);
    exportToExcel('Pharmacy_Stock_Ledger', 'Ledger', headers, rows);
  };

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'User', 'Medicine', 'Batch #', 'Type', 'Qty Changed', 'Unit', 'Balance After', 'Reason'];
    const rows = filteredMovements.map((m) => [
      m.createdAt,
      m.userName,
      m.medicineName,
      m.batchNumber || 'N/A',
      m.movementType,
      m.quantityChanged,
      m.unit,
      m.quantityAfter,
      m.reason,
    ]);
    exportToCSV('Pharmacy_Stock_Ledger', headers, rows);
  };

  const handleExecuteReversal = () => {
    if (!reversalModalMovement || !reversalReason) return;
    reverseStockMovement(reversalModalMovement.id, reversalReason);
    setReversalModalMovement(null);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <History className="w-6 h-6 text-emerald-600" />
              <span>{t('stockLedger')}</span>
            </h1>
            <p className="text-xs text-gray-500">
              {language === 'ar'
                ? 'سجل تدقيق غير قابل للتعديل لكافة حركات وإضافات وتعديلات وحذف الأدوية'
                : 'Complete chronological audit trail for all inventory movements with reversal protection'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPDF}
              className="px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 flex items-center gap-1.5 shadow-sm"
            >
              <FileText className="w-3.5 h-3.5 text-rose-500" />
              <span>{t('exportPDF')}</span>
            </button>
            <button
              onClick={handleExportExcel}
              className="px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 flex items-center gap-1.5 shadow-sm"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t('excel')}</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-blue-500" />
              <span>{t('csv')}</span>
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="apple-card p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="relative">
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
                value={selectedMovementType}
                onChange={(e) => setSelectedMovementType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent text-gray-900 dark:text-white outline-none font-medium"
              >
                <option value="all">{language === 'ar' ? 'جميع أنواع الحركات' : 'All Movement Types'}</option>
                {movementTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stock Ledger Table */}
        <div className="apple-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4">{language === 'ar' ? 'الوقت والمستخدم' : 'Timestamp & User'}</th>
                  <th className="p-4">{language === 'ar' ? 'الدواء والوجبة' : 'Medicine & Batch'}</th>
                  <th className="p-4">{language === 'ar' ? 'نوع الحركة' : 'Movement Type'}</th>
                  <th className="p-4">{language === 'ar' ? 'مقدار التغيير' : 'Qty Changed'}</th>
                  <th className="p-4">{language === 'ar' ? 'الرصيد بعد الحركة' : 'Stock Balance'}</th>
                  <th className="p-4">{language === 'ar' ? 'السبب والملاحظات' : 'Reason / Notes'}</th>
                  <th className="p-4 text-right">{language === 'ar' ? 'عكس الحركة' : 'Undo / Reversal'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      {language === 'ar' ? 'لا توجد حركات مخزونية تطابق البحث' : 'No stock movement ledger records match search criteria.'}
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((m) => {
                    const isAddition = m.quantityChanged > 0;
                    return (
                      <tr
                        key={m.id}
                        className={`hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors ${
                          m.isReversal ? 'bg-amber-50/30 dark:bg-amber-950/20' : ''
                        }`}
                      >
                        <td className="p-4">
                          <div className="font-semibold text-gray-900 dark:text-white">{m.userName}</div>
                          <span className="text-[10px] text-gray-400">{m.createdAt}</span>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-gray-900 dark:text-white">{m.medicineName}</div>
                          <span className="font-mono text-[10px] text-gray-500">
                            {language === 'ar' ? 'الوجبة' : 'Batch'}: {m.batchNumber || 'N/A'}
                          </span>
                        </td>

                        <td className="p-4">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            {m.movementType}
                          </span>
                          {m.isReversal && (
                            <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                              {language === 'ar' ? 'معكوسة' : 'REVERSAL'}
                            </span>
                          )}
                        </td>

                        <td className="p-4 font-bold">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs ${
                              isAddition
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {isAddition ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {isAddition ? '+' : ''}
                            {m.quantityChanged} {m.unit}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="font-semibold text-gray-900 dark:text-white">{m.quantityAfter} {language === 'ar' ? 'قرص' : 'Tabs'}</div>
                          <span className="text-[10px] text-gray-400">{language === 'ar' ? 'قبل:' : 'Before:'} {m.quantityBefore}</span>
                        </td>

                        <td className="p-4 max-w-xs">
                          <p className="text-gray-800 dark:text-gray-200 truncate">{m.reason}</p>
                          {m.notes && <p className="text-[10px] text-gray-400 truncate">{m.notes}</p>}
                        </td>

                        <td className="p-4 text-right">
                          {!m.isReversal && currentUser.role === 'Owner' ? (
                            <button
                              onClick={() => setReversalModalMovement(m)}
                              className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 font-semibold text-[11px] flex items-center gap-1 ml-auto"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>{language === 'ar' ? 'عكس الحركة' : 'Reverse'}</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">{language === 'ar' ? 'محفوظ' : 'Immutable'}</span>
                          )}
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

      {/* Reversal Confirmation Modal */}
      {reversalModalMovement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4 text-xs">
            <div className="flex items-center gap-3 text-amber-600">
              <RotateCcw className="w-6 h-6" />
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                {language === 'ar' ? 'تنفيذ حركات العكس التعويضية' : 'Execute Reversing Stock Transaction'}
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              {language === 'ar'
                ? 'لحماية السجل المخزوني قانونياً، لا يتم مسح السجلات السابقة نهائياً، بل يتم إنشاء حركة معكوسة موثقة.'
                : 'Per strict pharmacy inventory legal protection, history records are never hard-deleted. A compensating reversing transaction will be logged with full audit attribution.'}
            </p>

            <div>
              <label className="font-medium text-gray-700 dark:text-gray-300">
                {language === 'ar' ? 'سبب إلغاء وعكس الحركة *' : 'Reversal Justification Reason *'}
              </label>
              <input
                type="text"
                required
                value={reversalReason}
                onChange={(e) => setReversalReason(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setReversalModalMovement(null)}
                className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-400"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleExecuteReversal}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-md"
              >
                {language === 'ar' ? 'تأكيد الحركة المعكوسة' : 'Confirm Reversal Transaction'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
