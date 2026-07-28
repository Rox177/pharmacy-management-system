'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { exportMedicinesToPDF, exportStockLedgerToPDF, exportToExcel, exportToCSV } from '@/lib/utils/export-utils';
import { getDaysUntilExpiry, formatCurrency } from '@/lib/utils/formatters';
import { BarChart3, FileText, FileSpreadsheet, Download, CalendarDays, AlertTriangle, PackageCheck } from 'lucide-react';

export default function ReportsPage() {
  const { medicines, stockMovements, settings } = usePharmacy();

  // Summary Metrics for Reports
  const lowStockItems = medicines.filter((m) => m.totalStockTablets <= m.minStockLevel);

  const expiredBatches = medicines.flatMap((m) =>
    m.batches
      .filter((b) => getDaysUntilExpiry(b.expiryDate) <= 0)
      .map((b) => ({ medicine: m, batch: b }))
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-emerald-600" />
              <span>Pharmacy Operational Reports & Export Suite</span>
            </h1>
            <p className="text-xs text-gray-500">
              Generate commercial inventory valuation, expiry forecasts, low-stock warnings & full stock ledger exports
            </p>
          </div>
        </div>

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Master Inventory Valuation Report */}
          <div className="apple-card p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Master Inventory Valuation Report</h3>
                  <p className="text-xs text-gray-500">Complete breakdown of all {medicines.length} medicine SKUs</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Includes generic name, brand name, barcode, storage location, box selling price, and base tablet quantities.
              </p>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <button
                onClick={() => exportMedicinesToPDF(medicines, settings.currency)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Generic Name', 'Barcode', 'Box Price', 'Stock (Tablets)', 'Location'];
                  const rows = medicines.map((m) => [m.brandName, m.genericName, m.barcode, m.prices.priceBox, m.totalStockTablets, m.storageLocation]);
                  exportToExcel('Inventory_Master_Report', 'Inventory', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                <span>Excel</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Generic Name', 'Barcode', 'Box Price', 'Stock (Tablets)', 'Location'];
                  const rows = medicines.map((m) => [m.brandName, m.genericName, m.barcode, m.prices.priceBox, m.totalStockTablets, m.storageLocation]);
                  exportToCSV('Inventory_Master_Report', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-blue-500" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* Card 2: Low Stock Warning Report */}
          <div className="apple-card p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Low Stock Warning Report</h3>
                  <p className="text-xs text-gray-500">{lowStockItems.length} items below minimum threshold</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Filter for items needing reordering from suppliers to prevent stockout in dispensaries.
              </p>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <button
                onClick={() => exportMedicinesToPDF(lowStockItems, settings.currency)}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Generic Name', 'Current Stock', 'Min Threshold', 'Supplier'];
                  const rows = lowStockItems.map((m) => [m.brandName, m.genericName, m.totalStockTablets, m.minStockLevel, m.supplierName || '']);
                  exportToExcel('Low_Stock_Warning_Report', 'LowStock', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                <span>Excel</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Generic Name', 'Current Stock', 'Min Threshold', 'Supplier'];
                  const rows = lowStockItems.map((m) => [m.brandName, m.genericName, m.totalStockTablets, m.minStockLevel, m.supplierName || '']);
                  exportToCSV('Low_Stock_Warning_Report', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-blue-500" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* Card 3: Expiry Audit Report */}
          <div className="apple-card p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold flex items-center justify-center">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Expiry Forecast & Quarantine Audit</h3>
                  <p className="text-xs text-gray-500">{expiredBatches.length} batches expired or critical</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Detailed listing of batch numbers, expiry dates, and quarantine storage room locations.
              </p>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Batch #', 'Expiry Date', 'Quantity (Tablets)', 'Location'];
                  const rows = expiredBatches.map((item) => [
                    item.medicine.brandName,
                    item.batch.batchNumber,
                    item.batch.expiryDate,
                    item.batch.quantityTablets,
                    item.medicine.storageLocation,
                  ]);
                  exportToExcel('Expiry_Audit_Report', 'Expired', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Excel</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Brand Name', 'Batch #', 'Expiry Date', 'Quantity (Tablets)', 'Location'];
                  const rows = expiredBatches.map((item) => [
                    item.medicine.brandName,
                    item.batch.batchNumber,
                    item.batch.expiryDate,
                    item.batch.quantityTablets,
                    item.medicine.storageLocation,
                  ]);
                  exportToCSV('Expiry_Audit_Report', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-blue-500" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* Card 4: Stock Movement History Ledger Report */}
          <div className="apple-card p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Stock Movement Ledger Report</h3>
                  <p className="text-xs text-gray-500">{stockMovements.length} total movement records</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Full chronological ledger for legal compliance, inventory audits, and transaction history.
              </p>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <button
                onClick={() => exportStockLedgerToPDF(stockMovements)}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                onClick={() => {
                  const headers = ['Date', 'User', 'Medicine', 'Movement Type', 'Changed', 'Unit', 'Reason'];
                  const rows = stockMovements.map((m) => [m.createdAt, m.userName, m.medicineName, m.movementType, m.quantityChanged, m.unit, m.reason]);
                  exportToExcel('Stock_Ledger_Full_Audit', 'Ledger', headers, rows);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                <span>Excel</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
