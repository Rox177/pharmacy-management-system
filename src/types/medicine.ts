export interface Medicine {
  id: string;

  name: string;
  generic_name: string | null;

  manufacturer_id: string | null;
  category_id: string | null;

  barcode: string | null;

  strength: string | null;
  dosage_form: string | null;

  requires_prescription: boolean;

  minimum_stock: number;

  is_active: boolean;

  notes: string | null;

  created_at: string;
  updated_at: string;
}

export type CreateMedicine = Omit<
  Medicine,
  "id" | "created_at" | "updated_at"
>;

export type UpdateMedicine = Partial<CreateMedicine>;