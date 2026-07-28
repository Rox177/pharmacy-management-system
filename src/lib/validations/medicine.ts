import { z } from "zod";

export const medicineSchema = z.object({
  name: z.string().min(2, "Medicine name is required"),

  generic_name: z.string().nullable().optional(),

  manufacturer_id: z.string().uuid().nullable().optional(),

  category_id: z.string().uuid().nullable().optional(),

  barcode: z.string().nullable().optional(),

  strength: z.string().nullable().optional(),

  dosage_form: z.string().nullable().optional(),

  requires_prescription: z.boolean(),

  minimum_stock: z.number().min(0),

  is_active: z.boolean(),

  notes: z.string().nullable().optional(),
});

export type MedicineFormData = z.infer<typeof medicineSchema>;