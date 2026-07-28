"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";

import { Medicine } from "@/types/medicine";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function sortableHeader(title: string) {
  return ({ column }: any) => (
    <Button
      variant="ghost"
      className="px-0 hover:bg-transparent"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {title}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  );
}

export const medicineColumns: ColumnDef<Medicine>[] = [
  {
    accessorKey: "name",
    header: sortableHeader("Medicine"),
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "generic_name",
    header: sortableHeader("Generic Name"),
    cell: ({ row }) => row.original.generic_name || "-",
  },
  {
    accessorKey: "strength",
    header: sortableHeader("Strength"),
    cell: ({ row }) => row.original.strength || "-",
  },
  {
    accessorKey: "dosage_form",
    header: sortableHeader("Dosage Form"),
    cell: ({ row }) => row.original.dosage_form || "-",
  },
  {
    accessorKey: "minimum_stock",
    header: sortableHeader("Minimum Stock"),
    cell: ({ row }) => (
      <div className="text-center">
        {row.original.minimum_stock}
      </div>
    ),
  },
  {
    accessorKey: "is_active",
    header: sortableHeader("Status"),
    cell: ({ row }) => (
      <Badge
        variant={row.original.is_active ? "default" : "secondary"}
      >
        {row.original.is_active ? "Active" : "Inactive"}
      </Badge>
    ),
  },
];