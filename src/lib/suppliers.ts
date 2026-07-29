import { supabase } from '@/lib/supabase';

/**
 * Supplier as stored in the `suppliers` table.
 * Matches schema.sql exactly.
 */
export interface Supplier {
  id: string;
  pharmacy_id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type CreateSupplier = Omit<Supplier, 'id' | 'created_at' | 'updated_at'>;
export type UpdateSupplier = Partial<Omit<Supplier, 'id' | 'pharmacy_id' | 'created_at' | 'updated_at'>>;

export async function getSuppliers(pharmacyId: string): Promise<Supplier[]> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('pharmacy_id', pharmacyId)
    .order('name', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch suppliers: ${error.message}`);
  }

  return (data as Supplier[]) ?? [];
}

export async function getSupplierById(id: string): Promise<Supplier | null> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch supplier: ${error.message}`);
  }

  return data as Supplier;
}

export async function createSupplier(supplier: CreateSupplier): Promise<Supplier> {
  const { data, error } = await supabase
    .from('suppliers')
    .insert(supplier)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create supplier: ${error.message}`);
  }

  return data as Supplier;
}

export async function updateSupplier(
  id: string,
  updates: UpdateSupplier
): Promise<Supplier> {
  const { data, error } = await supabase
    .from('suppliers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update supplier: ${error.message}`);
  }

  return data as Supplier;
}

export async function deleteSupplier(id: string): Promise<void> {
  const { error } = await supabase.from('suppliers').delete().eq('id', id);

  if (error) {
    throw new Error(`Failed to delete supplier: ${error.message}`);
  }
}
