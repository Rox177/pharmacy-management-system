'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Save, PackageCheck, DollarSign, Calendar } from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { Medicine, PackagingUnit } from '@/types/pharmacy';

interface OnlineDrugInfo {
  brandName?: string;
  genericName?: string;
  manufacturer?: string;
}

interface MedicineFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBarcode?: string;
  prefilledData?: OnlineDrugInfo;
  medicineToEdit?: Medicine | null;
}




export const MedicineFormModal: React.FC<MedicineFormModalProps> = ({
  isOpen,
  onClose,
  initialBarcode = '',
  prefilledData,
  medicineToEdit = null,
}) => {
  const {
    addMedicine,
    updateMedicine,
    getMedicineByBarcode,
    categories,
    suppliers,
    t,
    language,
    showToast,
  } = usePharmacy();

  // Form Fields
  const [brandName, setBrandName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [barcode, setBarcode] = useState('');

  // Prices in IQD & Stock
  const [costBox, setCostBox] = useState(10000);
  const [priceBox, setPriceBox] = useState(15000);
  const [initialQty, setInitialQty] = useState(10);
  const [packagingType, setPackagingType] = useState<PackagingUnit>('Box');

  // Batch & Location
  const [batchNumber, setBatchNumber] = useState(`BN-${Date.now().toString().slice(-6)}`);
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [storageLocation, setStorageLocation] = useState('Shelf A-01');
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');

  // Packaging Ratio Defaults
  const [boxesPerCarton] = useState(10);
  const [stripsPerBox] = useState(10);
  const [tabletsPerStrip] = useState(10);

  useEffect(() => {
    if (medicineToEdit) {
      setBrandName(medicineToEdit.brandName);
      setGenericName(medicineToEdit.genericName);
      setScientificName(medicineToEdit.scientificName || '');
      setManufacturer(medicineToEdit.manufacturer);
      setCategoryId(medicineToEdit.categoryId);
      setSupplierId(medicineToEdit.supplierId || '');
      setBarcode(medicineToEdit.barcode);
      setStorageLocation(medicineToEdit.storageLocation);
      setNotes(medicineToEdit.notes || '');
      setPriceBox(medicineToEdit.prices.priceBox);
      setCostBox(medicineToEdit.prices.costBox);

      if (medicineToEdit.batches.length > 0) {
        setBatchNumber(medicineToEdit.batches[0].batchNumber);
        setExpiryDate(medicineToEdit.batches[0].expiryDate);
        setInitialQty(
          Math.round(
            medicineToEdit.batches[0].quantityTablets /
              (medicineToEdit.packaging.stripsPerBox * medicineToEdit.packaging.tabletsPerStrip || 100)
          )
        );
      }
    } else {
      setBrandName(prefilledData?.brandName || '');
      setGenericName(prefilledData?.genericName || '');
      setScientificName('');
      setManufacturer(prefilledData?.manufacturer || '');
      setCategoryId(categories[0]?.id || 'cat-1');
      setSupplierId(suppliers[0]?.id || 'sup-1');
      setBarcode(initialBarcode || `${Math.floor(1000000000000 + Math.random() * 9000000000000)}`);
      setStorageLocation('Shelf A-01');
      setNotes('');
      setPriceBox(15000);
      setCostBox(10000);
      setInitialQty(10);
      setPackagingType('Box');
    }
  }, [medicineToEdit, initialBarcode, prefilledData, isOpen, categories, suppliers]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName || !genericName || !barcode) return;

    // Validation: Duplicate Barcode Check
    const existingWithBarcode = getMedicineByBarcode(barcode.trim());
    if (existingWithBarcode && existingWithBarcode.id !== medicineToEdit?.id) {
      showToast(
        language === 'ar'
          ? `الباركود (${barcode}) مسجل بالفعل للدواء "${existingWithBarcode.brandName}". لا يمكن تكرار الباركود.`
          : `Barcode (${barcode}) already belongs to "${existingWithBarcode.brandName}". Duplicates are not allowed.`,
        'error'
      );
      return;
    }

    const selectedCategory = categories.find((c) => c.id === categoryId);
    const selectedSupplier = suppliers.find((s) => s.id === supplierId);

    const baseTabletsPerBox = stripsPerBox * tabletsPerStrip;
    let totalInitialTablets = initialQty;

    if (packagingType === 'Carton') {
      totalInitialTablets = initialQty * boxesPerCarton * baseTabletsPerBox;
    } else if (packagingType === 'Box') {
      totalInitialTablets = initialQty * baseTabletsPerBox;
    } else if (packagingType === 'Strip') {
      totalInitialTablets = initialQty * tabletsPerStrip;
    }

    const calculatedPriceStrip = Math.round(priceBox / stripsPerBox);
    const calculatedPriceTablet = Math.round(priceBox / baseTabletsPerBox);
    const calculatedCostStrip = Math.round(costBox / stripsPerBox);
    const calculatedCostTablet = Math.round(costBox / baseTabletsPerBox);

    if (medicineToEdit) {
      updateMedicine(medicineToEdit.id, {
        brandName,
        genericName,
        scientificName,
        manufacturer,
        categoryId,
        categoryName: selectedCategory?.name,
        supplierId,
        supplierName: selectedSupplier?.name,
        barcode: barcode.trim(),
        storageLocation,
        notes,
        packaging: {
          boxesPerCarton,
          stripsPerBox,
          tabletsPerStrip,
        },
        prices: {
          priceCarton: priceBox * boxesPerCarton,
          priceBox: Number(priceBox),
          priceStrip: calculatedPriceStrip,
          priceTablet: calculatedPriceTablet,
          costCarton: costBox * boxesPerCarton,
          costBox: Number(costBox),
          costStrip: calculatedCostStrip,
          costTablet: calculatedCostTablet,
        },
        batches: [
          {
            id: medicineToEdit.batches[0]?.id || `btc-${Date.now()}`,
            medicineId: medicineToEdit.id,
            batchNumber,
            expiryDate,
            purchasePrice: Number(costBox),
            sellingPrice: Number(priceBox),
            quantityTablets: totalInitialTablets,
            storageLocation,
            supplierId,
          },
        ],
      });
    } else {
      addMedicine({
        brandName,
        genericName,
        scientificName,
        manufacturer,
        categoryId,
        categoryName: selectedCategory?.name || 'General',
        supplierId,
        supplierName: selectedSupplier?.name || 'Wholesale Supplier',
        barcode: barcode.trim(),
        storageLocation,
        notes,
        minStockLevel: 100,
        maxStockLevel: 2000,
        isArchived: false,
        packaging: {
          boxesPerCarton,
          stripsPerBox,
          tabletsPerStrip,
        },
        prices: {
          priceCarton: priceBox * boxesPerCarton,
          priceBox: Number(priceBox),
          priceStrip: calculatedPriceStrip,
          priceTablet: calculatedPriceTablet,
          costCarton: costBox * boxesPerCarton,
          costBox: Number(costBox),
          costStrip: calculatedCostStrip,
          costTablet: calculatedCostTablet,
        },
        batches: [
          {
            id: `btc-${Date.now()}`,
            medicineId: '',
            batchNumber,
            manufacturingDate: '2025-01-01',
            expiryDate,
            purchasePrice: Number(costBox),
            sellingPrice: Number(priceBox),
            quantityTablets: totalInitialTablets,
            storageLocation,
            supplierId,
          },
        ],
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-emerald-50/60 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-gray-900 dark:text-white">
                {medicineToEdit ? t('editMedicine') : (language === 'ar' ? 'إضافة دواء جديد' : 'Add Medication')}
              </h2>
              <p className="text-xs text-gray-500">
                {language === 'ar' ? 'إدخال كافة بيانات الدواء، الأسعار بالدينار العراقي، والوجبة' : 'Fill medication details, IQD prices & initial batch entry'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Section 1: Identification */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
              <PackageCheck className="w-4 h-4" /> 1. {language === 'ar' ? 'بيانات الدواء والتركيبة' : 'Medication Identification'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('brandName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Panadol Extra 500mg"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('genericName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'الاسم العلمي (اختياري)' : 'Scientific Name (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acetaminophen + Caffeine"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('category')} *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('manufacturer')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GSK Healthcare"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('barcode')} *</label>
                <input
                  type="text"
                  required
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-mono outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: IQD Prices & Quantity */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
              <DollarSign className="w-4 h-4" /> 2. {language === 'ar' ? 'الأسعار والتعبئة بالدينار العراقي (IQD)' : 'Prices & Packaging (IQD)'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
              <div>
                <label className="font-bold text-gray-900 dark:text-white">{t('purchasePrice')} (IQD) *</label>
                <input
                  type="number"
                  required
                  value={costBox}
                  onChange={(e) => setCostBox(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-emerald-600 dark:text-emerald-400">{t('sellingPrice')} (IQD) *</label>
                <input
                  type="number"
                  required
                  value={priceBox}
                  onChange={(e) => setPriceBox(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-gray-900 dark:text-white">{language === 'ar' ? 'الكمية الأولية' : 'Initial Quantity'} *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={initialQty}
                  onChange={(e) => setInitialQty(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-gray-900 dark:text-white">{language === 'ar' ? 'نوع التعبئة' : 'Packaging Type'} *</label>
                <select
                  value={packagingType}
                  onChange={(e) => setPackagingType(e.target.value as PackagingUnit)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
                >
                  <option value="Box">{language === 'ar' ? 'علبة (Box)' : 'Box'}</option>
                  <option value="Carton">{language === 'ar' ? 'كرتون (Carton)' : 'Carton'}</option>
                  <option value="Strip">{language === 'ar' ? 'شريط (Strip)' : 'Strip'}</option>
                  <option value="Tablet">{language === 'ar' ? 'قرص (Tablet)' : 'Tablet'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Batch, Expiry & Location */}
          <div className="space-y-3 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> 3. {language === 'ar' ? 'الوجبة، التاريخ والموقع' : 'Batch, Expiry & Supplier'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('batchNumber')} *</label>
                <input
                  type="text"
                  required
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 font-mono"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('expiryDate')} *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{language === 'ar' ? 'موقع الرف' : 'Shelf Location'}</label>
                <input
                  type="text"
                  placeholder="e.g. Shelf A-01"
                  value={storageLocation}
                  onChange={(e) => setStorageLocation(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                />
              </div>
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">{t('supplier')}</label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="font-medium text-gray-700 dark:text-gray-300">{t('notes')}</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 font-semibold"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{language === 'ar' ? 'حفظ' : 'Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
