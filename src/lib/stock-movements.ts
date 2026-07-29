import { supabase } from '@/lib/supabase';

/**
 * Stock movement entry as stored in the `stock_movements` table.
 * This is an immutable audit ledger — no updates or deletes.
 */
export interface StockMovement {
  id: string;
  pharmacy_id: string;
  medicine_id: string;
  medicine_name: string;
  batch_id: string | null;
  batch_number: string | null;
  user_id: string;
  user_name: string;
  movement_type: 'Initial Stock' | 'Stock In' | 'Stock Out' | 'Adjustment' | 'Reversal' | 'Expired' | 'Damaged';
  quantity_before: number;
  quantity_changed: number;       // positive = stock increase, negative = decrease
  quantity_after: number;
  unit: string;
  reason: string;
  notes: string | null;
  reference_id: string | null;    // links to a related movement (for reversals)
  created_at: string;
}

export type CreateStockMovement = Omit<StockMovement, 'id' | 'created_at'>;

export async function getStockMovements(
  pharmacyId: string,
  limit = 200
): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .eq('pharmacy_id', pharmacyId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch stock movements: ${error.message}`);
  }

  return (data as StockMovement[]) ?? [];
}

export async function getMovementsByMedicineId(
  medicineId: string
): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .eq('medicine_id', medicineId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch movements for medicine: ${error.message}`);
  }

  return (data as StockMovement[]) ?? [];
}

export async function createStockMovement(
  movement: CreateStockMovement
): Promise<StockMovement> {
  const { data, error } = await supabase
    .from('stock_movements')
    .insert(movement)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create stock movement: ${error.message}`);
  }

  return data as StockMovement;
}
