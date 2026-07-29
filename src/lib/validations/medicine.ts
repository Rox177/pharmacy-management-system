import { z } from 'zod';

export const medicineSchema = z.object({
  brand_name: z.string().trim().min(2, 'Brand name must be at least 2 characters'),
  generic_name: z.string().trim().min(1, 'Generic name is required'),
  scientific_name: z.string().trim().optional(),
  manufacturer: z.string().trim().min(1, 'Manufacturer is required'),
  category_id: z.string().uuid().nullable().optional(),
  supplier_id: z.string().uuid().nullable().optional(),
  barcode: z.string().trim().min(1, 'Barcode is required'),
  storage_location: z.string().trim().min(1, 'Storage location is required'),
  description: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  min_stock_level: z.coerce.number().int().min(0, 'Minimum stock cannot be negative'),
  max_stock_level: z.coerce.number().int().min(0, 'Maximum stock cannot be negative'),
});

export type MedicineFormData = z.infer<typeof medicineSchema>;
