import { supabase } from '@/lib/supabase';

/**
 * Category as stored in the `categories` table.
 * Matches schema.sql exactly — no is_active column exists.
 */
export interface Category {
  id: string;
  pharmacy_id: string;
  name: string;
  description: string | null;
  color_code: string;
  created_at: string;
}

export type CreateCategory = Omit<Category, 'id' | 'created_at'>;
export type UpdateCategory = Partial<Omit<Category, 'id' | 'created_at'>>;

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }

  return (data as Category[]) ?? [];
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // not found
    throw new Error(`Failed to fetch category: ${error.message}`);
  }

  return data as Category;
}

export async function createCategory(category: CreateCategory): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(category)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create category: ${error.message}`);
  }

  return data as Category;
}

export async function updateCategory(id: string, updates: UpdateCategory): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update category: ${error.message}`);
  }

  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    throw new Error(`Failed to delete category: ${error.message}`);
  }
}
