"use client";

import { ColumnDef, Column } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";

import { Medicine } from "@/types/medicine";

import { Button } from "@/components/ui/button";

interface SortableHeaderProps {
  column: Column<Medicine, unknown>;
  title: string;
}

function SortableHeader({ column, title }: SortableHeaderProps) {
  return (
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

function makeSortableHeader(title: string): ColumnDef<Medicine>["header"] {
  const Header = ({ column }: { column: Column<Medicine, unknown> }) => (
    <SortableHeader column={column} title={title} />
  );
  Header.displayName = `SortableHeader_${title}`;
  return Header;
}

export const medicineColumns: ColumnDef<Medicine>[] = [
  {
    accessorKey: "brand_name",
    header: makeSortableHeader("Brand Name"),
    cell: ({ row }) => (
      <span className="font-medium">{row.original.brand_name}</span>
    ),
  },
  {
    accessorKey: "generic_name",
    header: makeSortableHeader("Generic Name"),
    cell: ({ row }) => row.original.generic_name || "-",
  },
  {
    accessorKey: "manufacturer",
    header: makeSortableHeader("Manufacturer"),
    cell: ({ row }) => row.original.manufacturer || "-",
  },
  {
    accessorKey: "barcode",
    header: makeSortableHeader("Barcode"),
    cell: ({ row }) => (
      <span className="font-mono text-sm">{row.original.barcode || "-"}</span>
    ),
  },
  {
    accessorKey: "storage_location",
    header: makeSortableHeader("Location"),
    cell: ({ row }) => row.original.storage_location || "-",
  },
  {
    accessorKey: "min_stock_level",
    header: makeSortableHeader("Min Stock"),
    cell: ({ row }) => (
      <div className="text-center">{row.original.min_stock_level}</div>
    ),
  },
];