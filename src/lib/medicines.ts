import { supabase } from "@/lib/supabase";
import {
  CreateMedicine,
  Medicine,
  UpdateMedicine,
} from "@/types/medicine";

export async function getMedicines(): Promise<Medicine[]> {
  const { data, error } = await supabase
    .from("medicines")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as Medicine[]) ?? [];
}

export async function getMedicineById(
  id: string
): Promise<Medicine | null> {
  const { data, error } = await supabase
    .from("medicines")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Medicine;
}

export async function createMedicine(
  medicine: CreateMedicine
): Promise<Medicine> {
  const { data, error } = await supabase
    .from("medicines")
    .insert(medicine)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Medicine;
}

export async function updateMedicine(
  id: string,
  medicine: UpdateMedicine
): Promise<Medicine> {
  const { data, error } = await supabase
    .from("medicines")
    .update(medicine)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Medicine;
}

export async function deleteMedicine(id: string): Promise<void> {
  const { error } = await supabase
    .from("medicines")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}