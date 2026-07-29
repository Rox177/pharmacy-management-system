"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Category } from "@/lib/categories";
import { createMedicine } from "@/lib/medicines";
import { CreateMedicine } from "@/types/medicine";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import MedicineForm from "./MedicineForm";

interface AddMedicineDialogProps {
  categories: Category[];
  manufacturers: string[];
}

export default function AddMedicineDialog({
  categories,
  manufacturers,
}: AddMedicineDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleCreateMedicine(medicine: CreateMedicine): Promise<void> {
    try {
      await createMedicine(medicine);
      toast.success("Medicine added successfully");
      setOpen(false);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to add the medicine";
      toast.error(message);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add medicine
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add medicine</DialogTitle>
          <DialogDescription>Create a medicine record for your pharmacy inventory.</DialogDescription>
        </DialogHeader>
        <MedicineForm
          categories={categories}
          manufacturers={manufacturers}
          onCancel={() => setOpen(false)}
          onSubmit={handleCreateMedicine}
        />
      </DialogContent>
    </Dialog>
  );
}
