/**
 * Medicine as stored in the `medicines` table.
 * Matches schema.sql columns exactly.
 */
export interface Medicine {
  id: string;
  pharmacy_id: string;
  generic_name: string;
  brand_name: string;
  scientific_name: string | null;
  manufacturer: string;
  category_id: string | null;
  supplier_id: string | null;
  barcode: string;
  storage_location: string;
  description: string | null;
  notes: string | null;
  image_url: string | null;
  min_stock_level: number;
  max_stock_level: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export type CreateMedicine = Omit<Medicine, 'id' | 'created_at' | 'updated_at'>;
export type UpdateMedicine = Partial<CreateMedicine>;