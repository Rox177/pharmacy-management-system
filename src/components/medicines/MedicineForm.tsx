"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Category } from "@/lib/categories";
import { medicineSchema, MedicineFormData } from "@/lib/validations/medicine";
import { CreateMedicine } from "@/types/medicine";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const EMPTY_SELECT_VALUE = "__none__";

interface MedicineFormProps {
  categories: Category[];
  manufacturers: string[];
  initialValues?: Partial<CreateMedicine>;
  onSubmit: (medicine: CreateMedicine) => Promise<void>;
  onCancel: () => void;
}

function emptyToNull(value: string | undefined): string | null {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : null;
}

export default function MedicineForm({
  categories,
  manufacturers,
  initialValues,
  onSubmit,
  onCancel,
}: MedicineFormProps) {
  const {
    control,
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<MedicineFormData>({
    resolver: zodResolver(medicineSchema),
    defaultValues: {
      brand_name: initialValues?.brand_name ?? "",
      generic_name: initialValues?.generic_name ?? "",
      scientific_name: initialValues?.scientific_name ?? "",
      manufacturer: initialValues?.manufacturer ?? "",
      category_id: initialValues?.category_id ?? null,
      supplier_id: initialValues?.supplier_id ?? null,
      barcode: initialValues?.barcode ?? "",
      storage_location: initialValues?.storage_location ?? "",
      description: initialValues?.description ?? "",
      notes: initialValues?.notes ?? "",
      min_stock_level: initialValues?.min_stock_level ?? 10,
      max_stock_level: initialValues?.max_stock_level ?? 500,
    },
  });

  async function submitForm(values: MedicineFormData): Promise<void> {
    await onSubmit({
      pharmacy_id: "",                       // set by the server / RLS context
      brand_name: values.brand_name.trim(),
      generic_name: values.generic_name.trim(),
      scientific_name: emptyToNull(values.scientific_name),
      manufacturer: values.manufacturer.trim(),
      category_id: values.category_id ?? null,
      supplier_id: values.supplier_id ?? null,
      barcode: values.barcode.trim(),
      storage_location: values.storage_location.trim(),
      description: emptyToNull(values.description),
      notes: emptyToNull(values.notes),
      image_url: null,
      min_stock_level: values.min_stock_level,
      max_stock_level: values.max_stock_level,
      is_archived: false,
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submitForm)}>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Brand Name */}
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="brand_name">Brand Name *</Label>
          <Input
            id="brand_name"
            aria-invalid={Boolean(errors.brand_name)}
            placeholder="e.g. Panadol Extra 500mg"
            {...register("brand_name")}
          />
          {errors.brand_name && (
            <p className="text-sm text-destructive">{errors.brand_name.message}</p>
          )}
        </div>

        {/* Generic Name */}
        <div className="space-y-2">
          <Label htmlFor="generic_name">Generic Name *</Label>
          <Input
            id="generic_name"
            aria-invalid={Boolean(errors.generic_name)}
            placeholder="e.g. Paracetamol"
            {...register("generic_name")}
          />
          {errors.generic_name && (
            <p className="text-sm text-destructive">{errors.generic_name.message}</p>
          )}
        </div>

        {/* Scientific Name */}
        <div className="space-y-2">
          <Label htmlFor="scientific_name">Scientific Name</Label>
          <Input
            id="scientific_name"
            placeholder="e.g. Acetaminophen + Caffeine"
            {...register("scientific_name")}
          />
        </div>

        {/* Barcode */}
        <div className="space-y-2">
          <Label htmlFor="barcode">Barcode *</Label>
          <Input
            id="barcode"
            aria-invalid={Boolean(errors.barcode)}
            placeholder="e.g. 5000223451123"
            {...register("barcode")}
          />
          {errors.barcode && (
            <p className="text-sm text-destructive">{errors.barcode.message}</p>
          )}
        </div>

        {/* Storage Location */}
        <div className="space-y-2">
          <Label htmlFor="storage_location">Storage Location *</Label>
          <Input
            id="storage_location"
            aria-invalid={Boolean(errors.storage_location)}
            placeholder="e.g. Shelf A-01"
            {...register("storage_location")}
          />
          {errors.storage_location && (
            <p className="text-sm text-destructive">{errors.storage_location.message}</p>
          )}
        </div>

        {/* Manufacturer */}
        <div className="space-y-2">
          <Label htmlFor="manufacturer">Manufacturer *</Label>
          <Controller
            control={control}
            name="manufacturer"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select or type manufacturer" />
                </SelectTrigger>
                <SelectContent>
                  {manufacturers.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {/* Allow manual entry if not in list */}
          <Input
            id="manufacturer"
            placeholder="Or type a new manufacturer name"
            {...register("manufacturer")}
            className="mt-1"
          />
          {errors.manufacturer && (
            <p className="text-sm text-destructive">{errors.manufacturer.message}</p>
          )}
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Controller
            control={control}
            name="category_id"
            render={({ field }) => (
              <Select
                value={field.value ?? EMPTY_SELECT_VALUE}
                onValueChange={(value) =>
                  field.onChange(value === EMPTY_SELECT_VALUE ? null : value)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EMPTY_SELECT_VALUE}>No category</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {/* Min Stock Level */}
        <div className="space-y-2">
          <Label htmlFor="min_stock_level">Min Stock Level *</Label>
          <Input
            id="min_stock_level"
            type="number"
            min="0"
            aria-invalid={Boolean(errors.min_stock_level)}
            {...register("min_stock_level", { valueAsNumber: true })}
          />
          {errors.min_stock_level && (
            <p className="text-sm text-destructive">{errors.min_stock_level.message}</p>
          )}
        </div>

        {/* Max Stock Level */}
        <div className="space-y-2">
          <Label htmlFor="max_stock_level">Max Stock Level *</Label>
          <Input
            id="max_stock_level"
            type="number"
            min="0"
            aria-invalid={Boolean(errors.max_stock_level)}
            {...register("max_stock_level", { valueAsNumber: true })}
          />
          {errors.max_stock_level && (
            <p className="text-sm text-destructive">{errors.max_stock_level.message}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" placeholder="Optional description" {...register("description")} />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" placeholder="Optional notes (e.g. prescriptions, warnings)" {...register("notes")} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save medicine"}
        </Button>
      </div>
    </form>
  );
}
