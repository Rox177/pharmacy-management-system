import { supabase } from '@/lib/supabase';

/**
 * A medicine batch as stored in the `medicine_batches` table.
 * Matches schema.sql exactly.
 */
export interface MedicineBatch {
  id: string;
  medicine_id: string;
  batch_number: string;
  expiry_date: string;       // ISO date YYYY-MM-DD
  purchase_date: string | null;
  quantity_tablets: number;
  quantity_boxes: number | null;
  cost_per_tablet: number | null;
  cost_per_box: number | null;
  supplier_id: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type CreateMedicineBatch = Omit<
  MedicineBatch,
  'id' | 'created_at' | 'updated_at'
>;

export type UpdateMedicineBatch = Partial<
  Omit<MedicineBatch, 'id' | 'medicine_id' | 'created_at' | 'updated_at'>
>;

export async function getBatchesByMedicineId(
  medicineId: string
): Promise<MedicineBatch[]> {
  const { data, error } = await supabase
    .from('medicine_batches')
    .select('*')
    .eq('medicine_id', medicineId)
    .eq('is_active', true)
    .order('expiry_date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch batches: ${error.message}`);
  }

  return (data as MedicineBatch[]) ?? [];
}

export async function getTotalStockByMedicineId(
  medicineId: string
): Promise<number> {
  const { data, error } = await supabase
    .from('medicine_batches')
    .select('quantity_tablets')
    .eq('medicine_id', medicineId)
    .eq('is_active', true);

  if (error) {
    throw new Error(`Failed to compute stock: ${error.message}`);
  }

  if (!data) return 0;

  return (data as Pick<MedicineBatch, 'quantity_tablets'>[]).reduce(
    (sum, row) => sum + (row.quantity_tablets ?? 0),
    0
  );
}

export async function createBatch(
  batch: CreateMedicineBatch
): Promise<MedicineBatch> {
  const { data, error } = await supabase
    .from('medicine_batches')
    .insert(batch)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create batch: ${error.message}`);
  }

  return data as MedicineBatch;
}

export async function updateBatch(
  id: string,
  updates: UpdateMedicineBatch
): Promise<MedicineBatch> {
  const { data, error } = await supabase
    .from('medicine_batches')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update batch: ${error.message}`);
  }

  return data as MedicineBatch;
}

/**
 * Soft-deactivate a batch (preferred over hard delete to preserve audit history).
 */
export async function deactivateBatch(id: string): Promise<void> {
  const { error } = await supabase
    .from('medicine_batches')
    .update({ is_active: false })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to deactivate batch: ${error.message}`);
  }
}
