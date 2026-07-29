import { supabase } from '@/lib/supabase';
import { Medicine, CreateMedicine, UpdateMedicine } from '@/types/medicine';

/**
 * Fetch all medicines ordered by brand_name ascending.
 * Joins category name for display convenience.
 */
export async function getMedicines(): Promise<Medicine[]> {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .eq('is_archived', false)
    .order('brand_name', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch medicines: ${error.message}`);
  }

  return (data as Medicine[]) ?? [];
}

export async function getMedicineById(id: string): Promise<Medicine | null> {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // not found
    throw new Error(`Failed to fetch medicine: ${error.message}`);
  }

  return data as Medicine;
}

export async function getMedicineByBarcode(
  barcode: string,
  pharmacyId: string
): Promise<Medicine | null> {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .eq('barcode', barcode)
    .eq('pharmacy_id', pharmacyId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to check barcode: ${error.message}`);
  }

  return data as Medicine | null;
}

export async function createMedicine(medicine: CreateMedicine): Promise<Medicine> {
  const { data, error } = await supabase
    .from('medicines')
    .insert(medicine)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create medicine: ${error.message}`);
  }

  return data as Medicine;
}

export async function updateMedicine(id: string, updates: UpdateMedicine): Promise<Medicine> {
  const { data, error } = await supabase
    .from('medicines')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update medicine: ${error.message}`);
  }

  return data as Medicine;
}

export async function deleteMedicine(id: string): Promise<void> {
  const { error } = await supabase.from('medicines').delete().eq('id', id);

  if (error) {
    throw new Error(`Failed to delete medicine: ${error.message}`);
  }
}

/**
 * Soft-archive a medicine instead of deleting it.
 * Preserves stock movement history.
 */
export async function archiveMedicine(id: string): Promise<void> {
  const { error } = await supabase
    .from('medicines')
    .update({ is_archived: true })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to archive medicine: ${error.message}`);
  }
}