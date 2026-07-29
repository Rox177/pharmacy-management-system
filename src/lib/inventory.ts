import { supabase } from '@/lib/supabase';
import { Medicine, MedicineBatch } from '@/types/pharmacy';

export async function getInventoryMedicines(): Promise<Medicine[]> {
  // Fetch medicines, categories, suppliers, packaging, and active batches
  const [medRes, packRes, batchRes, catRes, supRes] = await Promise.all([
    supabase.from('medicines').select('*').eq('is_archived', false),
    supabase.from('medicine_packaging').select('*'),
    supabase.from('medicine_batches').select('*').eq('is_active', true),
    supabase.from('categories').select('*'),
    supabase.from('suppliers').select('*'),
  ]);

  if (medRes.error) throw new Error(`Failed to fetch medicines: ${medRes.error.message}`);
  if (packRes.error) throw new Error(`Failed to fetch packaging: ${packRes.error.message}`);
  if (batchRes.error) throw new Error(`Failed to fetch batches: ${batchRes.error.message}`);

  const medicinesData = medRes.data || [];
  const packData = packRes.data || [];
  const batchData = batchRes.data || [];
  const catData = catRes.data || [];
  const supData = supRes.data || [];

  const categoryMap = new Map(catData.map((c) => [c.id, c.name]));
  const supplierMap = new Map(supData.map((s) => [s.id, s.name]));

  // Map each medicine
  const result: Medicine[] = medicinesData.map((m) => {
    const packagingRow = packData.find((p) => p.medicine_id === m.id);
    const mBatches = batchData.filter((b) => b.medicine_id === m.id);

    const totalStock = mBatches.reduce((acc, b) => acc + (b.quantity_tablets || 0), 0);

    const packaging = {
      boxesPerCarton: packagingRow?.boxes_per_carton ?? 10,
      stripsPerBox: packagingRow?.strips_per_box ?? 10,
      tabletsPerStrip: packagingRow?.tablets_per_strip ?? 10,
    };

    const prices = {
      priceCarton: packagingRow?.price_carton ?? 150000,
      priceBox: packagingRow?.price_box ?? 15000,
      priceStrip: packagingRow?.price_strip ?? 1500,
      priceTablet: packagingRow?.price_tablet ?? 150,
      costCarton: packagingRow?.cost_carton ?? 100000,
      costBox: packagingRow?.cost_box ?? 10000,
      costStrip: packagingRow?.cost_strip ?? 1000,
      costTablet: packagingRow?.cost_tablet ?? 100,
    };

    const mappedBatches: MedicineBatch[] = mBatches.map((b) => ({
      id: b.id,
      medicineId: b.medicine_id,
      batchNumber: b.batch_number,
      manufacturingDate: b.manufacturing_date || undefined,
      expiryDate: b.expiry_date,
      purchasePrice: b.purchase_price || 0,
      sellingPrice: b.selling_price || 0,
      quantityTablets: b.quantity_tablets || 0,
      storageLocation: b.storage_location || m.storage_location,
      supplierId: b.supplier_id || undefined,
    }));

    return {
      id: m.id,
      pharmacyId: m.pharmacy_id,
      genericName: m.generic_name,
      brandName: m.brand_name,
      scientificName: m.scientific_name || undefined,
      manufacturer: m.manufacturer,
      categoryId: m.category_id || '',
      categoryName: m.category_id ? categoryMap.get(m.category_id) || 'General' : 'General',
      supplierId: m.supplier_id || undefined,
      supplierName: m.supplier_id ? supplierMap.get(m.supplier_id) : undefined,
      barcode: m.barcode,
      storageLocation: m.storage_location,
      description: m.description || undefined,
      notes: m.notes || undefined,
      imageUrl: m.image_url || undefined,
      minStockLevel: m.min_stock_level ?? 100,
      maxStockLevel: m.max_stock_level ?? 2000,
      isArchived: m.is_archived ?? false,
      packaging,
      prices,
      batches: mappedBatches,
      totalStockTablets: totalStock,
      createdAt: m.created_at,
      updatedAt: m.updated_at,
    };
  });

  return result;
}

export async function createInventoryMedicine(
  newMed: Omit<Medicine, 'createdAt' | 'updatedAt'>,
  userId: string,
  userName: string
): Promise<Medicine> {
  // 1. Insert medicine record
  const { data: medRow, error: medErr } = await supabase
    .from('medicines')
    .insert([
      {
        id: newMed.id,
        pharmacy_id: newMed.pharmacyId,
        generic_name: newMed.genericName,
        brand_name: newMed.brandName,
        scientific_name: newMed.scientificName || null,
        manufacturer: newMed.manufacturer,
        category_id: newMed.categoryId || null,
        supplier_id: newMed.supplierId || null,
        barcode: newMed.barcode,
        storage_location: newMed.storageLocation,
        description: newMed.description || null,
        notes: newMed.notes || null,
        image_url: newMed.imageUrl || null,
        min_stock_level: newMed.minStockLevel,
        max_stock_level: newMed.maxStockLevel,
        is_archived: false,
      },
    ])
    .select()
    .single();

  if (medErr) throw new Error(`Failed to insert medicine: ${medErr.message}`);

  // 2. Insert packaging
  const { error: packErr } = await supabase.from('medicine_packaging').insert([
    {
      medicine_id: newMed.id,
      boxes_per_carton: newMed.packaging.boxesPerCarton,
      strips_per_box: newMed.packaging.stripsPerBox,
      tablets_per_strip: newMed.packaging.tabletsPerStrip,
      price_carton: newMed.prices.priceCarton,
      price_box: newMed.prices.priceBox,
      price_strip: newMed.prices.priceStrip,
      price_tablet: newMed.prices.priceTablet,
      cost_carton: newMed.prices.costCarton,
      cost_box: newMed.prices.costBox,
      cost_strip: newMed.prices.costStrip,
      cost_tablet: newMed.prices.costTablet,
    },
  ]);

  if (packErr) console.warn('Packaging insert notice:', packErr.message);

  // 3. Insert initial batches
  if (newMed.batches && newMed.batches.length > 0) {
    const batchRows = newMed.batches.map((b) => ({
      id: b.id,
      medicine_id: newMed.id,
      batch_number: b.batchNumber,
      manufacturing_date: b.manufacturingDate || null,
      expiry_date: b.expiryDate,
      purchase_price: b.purchasePrice,
      selling_price: b.sellingPrice,
      quantity_tablets: b.quantityTablets,
      storage_location: b.storageLocation || newMed.storageLocation,
      supplier_id: b.supplierId || newMed.supplierId || null,
      is_active: true,
    }));

    const { error: batchErr } = await supabase.from('medicine_batches').insert(batchRows);
    if (batchErr) console.warn('Batch insert notice:', batchErr.message);

    // 4. Create initial stock movement log
    const totalInitial = newMed.batches.reduce((sum, b) => sum + b.quantityTablets, 0);
    if (totalInitial > 0) {
      await supabase.from('stock_movements').insert([
        {
          id: `mov-${Date.now()}`,
          pharmacy_id: newMed.pharmacyId,
          medicine_id: newMed.id,
          medicine_name: newMed.brandName,
          batch_id: newMed.batches[0]?.id || null,
          batch_number: newMed.batches[0]?.batchNumber || null,
          user_id: userId,
          user_name: userName,
          movement_type: 'Initial Stock',
          quantity_before: 0,
          quantity_changed: totalInitial,
          quantity_after: totalInitial,
          unit: 'Tablet',
          reason: `Initial stock entry for ${newMed.brandName}`,
        },
      ]);
    }
  }

  return {
    ...newMed,
    createdAt: medRow?.created_at || new Date().toISOString(),
    updatedAt: medRow?.updated_at || new Date().toISOString(),
  };
}

export async function updateInventoryMedicine(
  id: string,
  updates: Partial<Medicine>
): Promise<void> {
  const dbUpdates: Record<string, unknown> = {};
  if (updates.genericName !== undefined) dbUpdates.generic_name = updates.genericName;
  if (updates.brandName !== undefined) dbUpdates.brand_name = updates.brandName;
  if (updates.scientificName !== undefined) dbUpdates.scientific_name = updates.scientificName;
  if (updates.manufacturer !== undefined) dbUpdates.manufacturer = updates.manufacturer;
  if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
  if (updates.supplierId !== undefined) dbUpdates.supplier_id = updates.supplierId;
  if (updates.barcode !== undefined) dbUpdates.barcode = updates.barcode;
  if (updates.storageLocation !== undefined) dbUpdates.storage_location = updates.storageLocation;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
  if (updates.minStockLevel !== undefined) dbUpdates.min_stock_level = updates.minStockLevel;
  if (updates.maxStockLevel !== undefined) dbUpdates.max_stock_level = updates.maxStockLevel;

  if (Object.keys(dbUpdates).length > 0) {
    const { error } = await supabase.from('medicines').update(dbUpdates).eq('id', id);
    if (error) throw new Error(`Failed to update medicine: ${error.message}`);
  }

  if (updates.packaging || updates.prices) {
    const packUpdates: Record<string, unknown> = {};
    if (updates.packaging) {
      packUpdates.boxes_per_carton = updates.packaging.boxesPerCarton;
      packUpdates.strips_per_box = updates.packaging.stripsPerBox;
      packUpdates.tablets_per_strip = updates.packaging.tabletsPerStrip;
    }
    if (updates.prices) {
      packUpdates.price_carton = updates.prices.priceCarton;
      packUpdates.price_box = updates.prices.priceBox;
      packUpdates.price_strip = updates.prices.priceStrip;
      packUpdates.price_tablet = updates.prices.priceTablet;
      packUpdates.cost_carton = updates.prices.costCarton;
      packUpdates.cost_box = updates.prices.costBox;
      packUpdates.cost_strip = updates.prices.costStrip;
      packUpdates.cost_tablet = updates.prices.costTablet;
    }

    const { error } = await supabase.from('medicine_packaging').update(packUpdates).eq('medicine_id', id);
    if (error) console.warn('Packaging update notice:', error.message);
  }
}

export async function deleteInventoryMedicine(id: string): Promise<void> {
  const { error } = await supabase.from('medicines').delete().eq('id', id);
  if (error) throw new Error(`Failed to delete medicine: ${error.message}`);
}

export async function adjustInventoryStock(params: {
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNumber: string;
  pharmacyId: string;
  userId: string;
  userName: string;
  movementType: 'Stock In' | 'Stock Out' | 'Adjustment' | 'Expired' | 'Damaged';
  quantityBefore: number;
  quantityChanged: number;
  quantityAfter: number;
  unit: string;
  reason: string;
  notes?: string;
}): Promise<void> {
  // 1. Update batch stock
  const { error: batchErr } = await supabase
    .from('medicine_batches')
    .update({ quantity_tablets: params.quantityAfter })
    .eq('id', params.batchId);

  if (batchErr) throw new Error(`Failed to adjust batch stock: ${batchErr.message}`);

  // 2. Insert stock movement log
  const { error: movErr } = await supabase.from('stock_movements').insert([
    {
      id: `mov-${Date.now()}`,
      pharmacy_id: params.pharmacyId,
      medicine_id: params.medicineId,
      medicine_name: params.medicineName,
      batch_id: params.batchId,
      batch_number: params.batchNumber,
      user_id: params.userId,
      user_name: params.userName,
      movement_type: params.movementType,
      quantity_before: params.quantityBefore,
      quantity_changed: params.quantityChanged,
      quantity_after: params.quantityAfter,
      unit: params.unit,
      reason: params.reason,
      notes: params.notes || null,
    },
  ]);

  if (movErr) console.warn('Stock movement log notice:', movErr.message);
}
