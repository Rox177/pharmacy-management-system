import AddMedicineDialog from "@/components/medicines/AddMedicineDialog";
import { getMedicines } from "@/lib/medicines";
import MedicineTable from "@/components/medicines/MedicineTable";

import { getCategories } from "@/lib/categories";
import { getManufacturers } from "@/lib/manufacturers";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const [medicines, categories, manufacturers] = await Promise.all([
    getMedicines(),
    getCategories(),
    getManufacturers(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medicines</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your pharmacy medicine catalog.
          </p>
        </div>

        <AddMedicineDialog categories={categories} manufacturers={manufacturers} />
      </div>

      {/* Medicines Table */}
      <Card>
        <CardContent className="p-6">
          <MedicineTable medicines={medicines} />
        </CardContent>
      </Card>
    </div>
  );
}
