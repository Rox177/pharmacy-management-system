'use client';

import React, { useState, useEffect } from 'react';
import { X, History, Save } from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { StockMovementType, PackagingUnit, Medicine } from '@/types/pharmacy';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetMedicine?: Medicine | null;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  targetMedicine = null,
}) => {
  const { medicines, adjustStock } = usePharmacy();
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [movementType, setMovementType] = useState<StockMovementType>('Manual Adjustment');
  const [quantityChanged, setQuantityChanged] = useState<number>(5);
  const [unit, setUnit] = useState<PackagingUnit>('Box');
  const [reason, setReason] = useState('Stock count verification');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (targetMedicine) {
      setSelectedMedicineId(targetMedicine.id);
      if (targetMedicine.batches.length > 0) {
        setSelectedBatchId(targetMedicine.batches[0].id);
      }
    } else if (medicines.length > 0) {
      setSelectedMedicineId(medicines[0].id);
      if (medicines[0].batches.length > 0) {
        setSelectedBatchId(medicines[0].batches[0].id);
      }
    }
  }, [targetMedicine, medicines, isOpen]);

  if (!isOpen) return null;

  const currentMedicine = medicines.find((m) => m.id === selectedMedicineId);

  const movementTypes: StockMovementType[] = [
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
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedicineId || !reason) return;

    // Deducting types
    const isDeduction = ['Sale', 'Damaged', 'Expired', 'Lost', 'Return to Supplier'].includes(movementType);
    const finalQty = isDeduction ? -Math.abs(quantityChanged) : Math.abs(quantityChanged);

    adjustStock(selectedMedicineId, selectedBatchId, movementType, finalQty, unit, reason, notes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-emerald-50/60 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-gray-900 dark:text-white">Stock Adjustment Ledger Entry</h2>
              <p className="text-xs text-gray-500">Record immutable stock changes with audit trial logging</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="font-medium text-gray-700 dark:text-gray-300">Select Medicine *</label>
            <select
              value={selectedMedicineId}
              onChange={(e) => {
                setSelectedMedicineId(e.target.value);
                const med = medicines.find((m) => m.id === e.target.value);
                if (med && med.batches.length > 0) {
                  setSelectedBatchId(med.batches[0].id);
                }
              }}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500 font-semibold"
            >
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brandName} ({m.genericName}) — Stock: {m.totalStockTablets} Tabs
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-gray-700 dark:text-gray-300">Select Batch *</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
              >
                {currentMedicine?.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batchNumber} (Exp: {b.expiryDate})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-medium text-gray-700 dark:text-gray-300">Movement Type *</label>
              <select
                value={movementType}
                onChange={(e) => setMovementType(e.target.value as StockMovementType)}
                className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none font-semibold text-emerald-700 dark:text-emerald-400"
              >
                {movementTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-gray-700 dark:text-gray-300">Quantity *</label>
              <input
                type="number"
                required
                min="1"
                value={quantityChanged}
                onChange={(e) => setQuantityChanged(Number(e.target.value))}
                className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
              />
            </div>
            <div>
              <label className="font-medium text-gray-700 dark:text-gray-300">Packaging Unit *</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as PackagingUnit)}
                className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
              >
                <option value="Carton">Carton</option>
                <option value="Box">Box</option>
                <option value="Strip">Strip</option>
                <option value="Tablet">Tablet</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-medium text-gray-700 dark:text-gray-300">Reason / Reference *</label>
            <input
              type="text"
              required
              placeholder="e.g. Restock order #INV-8891 or Physical recount"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
            />
          </div>

          <div>
            <label className="font-medium text-gray-700 dark:text-gray-300">Additional Notes</label>
            <textarea
              rows={2}
              placeholder="Optional inspection details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full mt-1 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
            />
          </div>

          <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 shadow-md shadow-emerald-600/20"
            >
              <Save className="w-4 h-4" />
              <span>Record Stock Ledger Entry</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
