import { supabase } from '@/lib/supabase';

/**
 * Returns a distinct list of manufacturer names from the medicines table.
 * The schema has no separate manufacturers table — manufacturer is a VARCHAR
 * column directly on medicines.
 */
export async function getManufacturers(): Promise<string[]> {
  const { data, error } = await supabase
    .from('medicines')
    .select('manufacturer')
    .order('manufacturer', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch manufacturers: ${error.message}`);
  }

  if (!data) return [];

  // Deduplicate manufacturer names
  const unique = Array.from(new Set(data.map((row: { manufacturer: string }) => row.manufacturer)));
  return unique;
}
