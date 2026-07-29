'use client';

import { useState, useEffect, useCallback } from 'react';
import { Medicine } from '@/types/pharmacy';
import {
  getInventoryMedicines,
  createInventoryMedicine,
  updateInventoryMedicine,
  deleteInventoryMedicine,
  adjustInventoryStock,
} from '@/lib/inventory';
import { isSupabaseConfigured } from '@/lib/supabase';

export function useInventory(fallbackMedicines: Medicine[] = []) {
  const [medicines, setMedicines] = useState<Medicine[]>(fallbackMedicines);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMedicines = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getInventoryMedicines();
      if (data && data.length > 0) {
        setMedicines(data);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch inventory';
      setError(msg);
      console.warn('Inventory fetch error, using local fallback:', msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const addMedicine = async (
    newMed: Omit<Medicine, 'createdAt' | 'updatedAt'>,
    userId: string,
    userName: string
  ) => {
    try {
      if (isSupabaseConfigured()) {
        const created = await createInventoryMedicine(newMed, userId, userName);
        setMedicines((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
      } else {
        const fallback: Medicine = {
          ...newMed,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setMedicines((prev) => [fallback, ...prev]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add medicine';
      setError(msg);
      throw err;
    }
  };

  const updateMedicine = async (id: string, updates: Partial<Medicine>) => {
    try {
      if (isSupabaseConfigured()) {
        await updateInventoryMedicine(id, updates);
      }
      setMedicines((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m))
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update medicine';
      setError(msg);
      throw err;
    }
  };

  const deleteMedicine = async (id: string) => {
    try {
      if (isSupabaseConfigured()) {
        await deleteInventoryMedicine(id);
      }
      setMedicines((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete medicine';
      setError(msg);
      throw err;
    }
  };

  const adjustStock = async (params: {
    medicineId: string;
    medicineName: string;
    batchId: string;
    batchNumber: string;
    pharmacyId: string;
    userId: string;
    userName: string;
    movementType: 'Stock In' | 'Stock Out' | 'Adjustment' | 'Expired' | 'Damaged';
    quantityBefore: number;
    quantityChanged: number;
    quantityAfter: number;
    unit: string;
    reason: string;
    notes?: string;
  }) => {
    try {
      if (isSupabaseConfigured()) {
        await adjustInventoryStock(params);
      }
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id !== params.medicineId) return m;
          const updatedBatches = m.batches.map((b) =>
            b.id === params.batchId ? { ...b, quantityTablets: params.quantityAfter } : b
          );
          const newTotal = updatedBatches.reduce((acc, b) => acc + b.quantityTablets, 0);
          return {
            ...m,
            batches: updatedBatches,
            totalStockTablets: newTotal,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to adjust stock';
      setError(msg);
      throw err;
    }
  };

  return {
    medicines,
    loading,
    error,
    refetch: fetchMedicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    adjustStock,
  };
}
