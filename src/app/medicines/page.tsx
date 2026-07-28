import { getMedicines } from "@/lib/medicines";
import MedicineTable from "@/components/medicines/MedicineTable";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const medicines = await getMedicines();

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Medicines
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your pharmacy medicines.
          </p>
        </div>

        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Medicine
        </Button>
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