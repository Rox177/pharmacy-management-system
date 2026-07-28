"use client";

import { DataTable } from "@/components/data-table/data-table";
import { Medicine } from "@/types/medicine";

import { medicineColumns } from "./medicine-columns";

interface MedicineTableProps {
  medicines: Medicine[];
}

export default function MedicineTable({
  medicines,
}: MedicineTableProps) {
  return (
    <DataTable
      columns={medicineColumns}
      data={medicines}
    />
  );
}