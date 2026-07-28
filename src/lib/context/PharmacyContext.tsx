'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  StaffMember,
  PharmacySettings,
  Category,
  Supplier,
  Medicine,
  StockMovement,
  AuditLogEntry,
  SystemNotification,
  Language,
  ToastMessage,
  PackagingUnit,
} from '@/types/pharmacy';
import {
  INITIAL_STAFF_MEMBERS,
  INITIAL_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_SUPPLIERS,
  INITIAL_MEDICINES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
} from '@/lib/store';
import { translations, TranslationKey } from '@/lib/translations';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface PharmacyContextType {
  // Staff Management (Local & Supabase)
  staffMembers: StaffMember[];
  currentUser: StaffMember;
  switchUser: (staffId: string) => void;
  addStaffMember: (member: Omit<StaffMember, 'id' | 'pharmacyId' | 'createdAt'>) => void;
  updateStaffMember: (id: string, updates: Partial<StaffMember>) => void;
  deleteStaffMember: (id: string) => void;

  // Language & Settings
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  settings: PharmacySettings;
  updateSettings: (newSettings: Partial<PharmacySettings>) => void;

  // Inventory & Medicines CRUD
  medicines: Medicine[];
  addMedicine: (medicineData: Omit<Medicine, 'id' | 'pharmacyId' | 'totalStockTablets' | 'createdAt' | 'updatedAt'>) => void;
  updateMedicine: (id: string, updates: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  getMedicineById: (id: string) => Medicine | undefined;
  getMedicineByBarcode: (barcode: string) => Medicine | undefined;
  adjustStock: (
    medicineId: string,
    batchId: string,
    movementType: StockMovement['movementType'],
    quantityChanged: number,
    unit: PackagingUnit,
    reason: string,
    notes?: string
  ) => void;

  // Categories & Suppliers
  categories: Category[];
  suppliers: Supplier[];
  addSupplier: (sup: Omit<Supplier, 'id' | 'createdAt'>) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  // Stock Audit Ledger & Logs
  stockMovements: StockMovement[];
  reverseStockMovement: (movementId: string, reason: string) => void;
  auditLogs: AuditLogEntry[];
  logAuditAction: (action: string, details: string) => void;

  // Notifications & Toast
  notifications: SystemNotification[];
  markNotificationAsRead: (id: string) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // Permission Checks
  canManageStaff: () => boolean;
  canManageMedicines: () => boolean;
  canDeleteMedicines: () => boolean;
  canManageSettings: () => boolean;
  canEditPrices: () => boolean;
  canManageStock: () => boolean;
}

const PharmacyContext = createContext<PharmacyContextType | undefined>(undefined);

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State Initialization
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF_MEMBERS);
  const [currentUser, setCurrentUser] = useState<StaffMember>(INITIAL_STAFF_MEMBERS[0]);
  const [settings, setSettings] = useState<PharmacySettings>(INITIAL_SETTINGS);
  const [language, setLanguageState] = useState<Language>('ar');
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(INITIAL_STOCK_MOVEMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Fetch initial data from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const fetchAllData = async () => {
      try {
        // Fetch Medicines
        const { data: medData } = await supabase.from('medicines').select('*');
        if (medData && medData.length > 0) {
          const mapped: Medicine[] = medData.map((m: any) => ({
            id: m.id,
            pharmacyId: m.pharmacy_id,
            brandName: m.brand_name,
            genericName: m.generic_name,
            scientificName: m.scientific_name,
            manufacturer: m.manufacturer,
            categoryId: m.category_id || 'cat-1',
            categoryName: m.category_name || 'General',
            supplierId: m.supplier_id || 'sup-1',
            supplierName: m.supplier_name || 'Supplier',
            barcode: m.barcode,
            storageLocation: m.storage_location,
            notes: m.notes,
            minStockLevel: m.min_stock_level || 100,
            maxStockLevel: m.max_stock_level || 2000,
            isArchived: m.is_archived || false,
            totalStockTablets: m.total_stock_tablets || 100,
            packaging: m.packaging || { boxesPerCarton: 10, stripsPerBox: 10, tabletsPerStrip: 10 },
            prices: m.prices || {
              priceCarton: 150000,
              priceBox: 15000,
              priceStrip: 1500,
              priceTablet: 150,
              costCarton: 100000,
              costBox: 10000,
              costStrip: 1000,
              costTablet: 100,
            },
            batches: m.batches || [],
            createdAt: m.created_at,
            updatedAt: m.updated_at,
          }));
          setMedicines(mapped);
        }

        // Fetch Suppliers
        const { data: supData } = await supabase.from('suppliers').select('*');
        if (supData && supData.length > 0) {
          setSuppliers(
            supData.map((s: any) => ({
              id: s.id,
              name: s.name,
              phone: s.phone,
              email: s.email,
              address: s.address,
              notes: s.notes,
              createdAt: s.created_at,
            }))
          );
        }

        // Fetch Categories
        const { data: catData } = await supabase.from('categories').select('*');
        if (catData && catData.length > 0) {
          setCategories(
            catData.map((c: any) => ({
              id: c.id,
              pharmacyId: c.pharmacy_id,
              name: c.name,
              description: c.description,
              colorCode: c.color_code,
            }))
          );
        }
      } catch (err) {
        console.warn('Supabase fetch notice:', err);
      }
    };

    fetchAllData();
  }, []);

  // RTL & Language Effect
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    setSettings((prev) => ({ ...prev, language: lang }));
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || key;
  };

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // User Switcher
  const switchUser = (staffId: string) => {
    const target = staffMembers.find((s) => s.id === staffId);
    if (target && target.isActive) {
      setCurrentUser(target);
      showToast(`${t('switchUser')}: ${target.fullName} (${target.role})`, 'info');
      logAuditAction('USER_SWITCH', `Switched active logged user to ${target.fullName} (${target.role})`);
    } else {
      showToast('Selected user is inactive or not found.', 'error');
    }
  };

  // Staff Management (Owner only)
  const addStaffMember = async (memberData: Omit<StaffMember, 'id' | 'pharmacyId' | 'createdAt'>) => {
    if (!canManageStaff()) {
      showToast(t('permissionError'), 'error');
      return;
    }
    const newStaff: StaffMember = {
      ...memberData,
      id: `staff-${Date.now()}`,
      pharmacyId: settings.id,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setStaffMembers((prev) => [newStaff, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('profiles').insert([
        {
          id: newStaff.id,
          pharmacy_id: newStaff.pharmacyId,
          full_name: newStaff.fullName,
          role: newStaff.role,
          phone: newStaff.phone,
          is_active: newStaff.isActive,
          notes: newStaff.notes,
        },
      ]);
    }

    showToast(language === 'ar' ? `تم إضافة ${newStaff.fullName} للكادر بنجاح` : `Added ${newStaff.fullName} to staff successfully`);
    logAuditAction('ADD_STAFF', `${currentUser.fullName} added staff member ${newStaff.fullName} as ${newStaff.role}`);
  };

  const updateStaffMember = async (id: string, updates: Partial<StaffMember>) => {
    if (!canManageStaff()) {
      showToast(t('permissionError'), 'error');
      return;
    }
    setStaffMembers((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    if (currentUser.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }

    if (isSupabaseConfigured()) {
      await supabase
        .from('profiles')
        .update({
          full_name: updates.fullName,
          role: updates.role,
          phone: updates.phone,
          is_active: updates.isActive,
          notes: updates.notes,
        })
        .eq('id', id);
    }

    showToast(language === 'ar' ? 'تم تحديث بيانات فرد الكادر' : 'Updated staff member details');
    logAuditAction('UPDATE_STAFF', `${currentUser.fullName} updated staff member ID ${id}`);
  };

  const deleteStaffMember = async (id: string) => {
    if (!canManageStaff()) {
      showToast(t('permissionError'), 'error');
      return;
    }
    if (currentUser.id === id) {
      showToast('Cannot delete the currently active logged user.', 'error');
      return;
    }
    setStaffMembers((prev) => prev.filter((s) => s.id !== id));

    if (isSupabaseConfigured()) {
      await supabase.from('profiles').delete().eq('id', id);
    }

    showToast(language === 'ar' ? 'تم حذف الفرد من الكادر' : 'Removed staff member');
    logAuditAction('DELETE_STAFF', `${currentUser.fullName} removed staff member ID ${id}`);
  };

  // Supplier CRUD
  const addSupplier = async (supData: Omit<Supplier, 'id' | 'createdAt'>) => {
    const newSup: Supplier = {
      ...supData,
      id: `sup-${Date.now()}`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setSuppliers((prev) => [newSup, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('suppliers').insert([
        {
          id: newSup.id,
          name: newSup.name,
          phone: newSup.phone,
          email: newSup.email,
          address: newSup.address,
          notes: newSup.notes,
        },
      ]);
    }

    showToast(language === 'ar' ? `تم إضافة المذخر ${newSup.name}` : `Added supplier ${newSup.name}`);
    logAuditAction('ADD_SUPPLIER', `${currentUser.fullName} added supplier ${newSup.name}`);
  };

  const updateSupplier = async (id: string, updates: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));

    if (isSupabaseConfigured()) {
      await supabase.from('suppliers').update(updates).eq('id', id);
    }

    showToast(language === 'ar' ? 'تم تحديث بيانات المذخر' : 'Updated supplier');
    logAuditAction('UPDATE_SUPPLIER', `${currentUser.fullName} updated supplier ID ${id}`);
  };

  const deleteSupplier = async (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));

    if (isSupabaseConfigured()) {
      await supabase.from('suppliers').delete().eq('id', id);
    }

    showToast(language === 'ar' ? 'تم حذف المذخر' : 'Deleted supplier');
    logAuditAction('DELETE_SUPPLIER', `${currentUser.fullName} deleted supplier ID ${id}`);
  };

  // Audit Logging
  const logAuditAction = async (action: string, details: string) => {
    const log: AuditLogEntry = {
      id: `log-${Date.now()}`,
      pharmacyId: settings.id,
      userId: currentUser.id,
      userName: currentUser.fullName,
      userRole: currentUser.role,
      action,
      details,
      ipAddress: '127.0.0.1',
      deviceInfo: 'Local Single Pharmacy System',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setAuditLogs((prev) => [log, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('audit_logs').insert([
        {
          id: log.id,
          pharmacy_id: log.pharmacyId,
          user_id: log.userId,
          user_name: log.userName,
          user_role: log.userRole,
          action: log.action,
          details: log.details,
        },
      ]);
    }
  };

  const updateSettings = (newSettings: Partial<PharmacySettings>) => {
    if (!canManageSettings()) {
      showToast(t('permissionError'), 'error');
      return;
    }
    setSettings((prev) => ({ ...prev, ...newSettings }));
    showToast(language === 'ar' ? 'تم حفظ إعدادات النظام بنجاح' : 'System settings updated');
    logAuditAction('UPDATE_SETTINGS', `${currentUser.fullName} updated system settings`);
  };

  // Permission Checks
  const canManageStaff = () => currentUser.role === 'Owner';
  const canManageSettings = () => currentUser.role === 'Owner';
  const canManageMedicines = () => currentUser.role === 'Owner' || currentUser.role === 'Pharmacist';
  const canDeleteMedicines = () => currentUser.role === 'Owner';
  const canEditPrices = () => currentUser.role === 'Owner';
  const canManageStock = () => currentUser.role === 'Owner' || currentUser.role === 'Pharmacist';

  // Medicine CRUD
  const addMedicine = async (
    medicineData: Omit<Medicine, 'id' | 'pharmacyId' | 'totalStockTablets' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!canManageMedicines()) {
      showToast(t('permissionError'), 'error');
      return;
    }

    const initialStockTablets = medicineData.batches.reduce((sum, b) => sum + b.quantityTablets, 0);
    const newMedId = `med-${Date.now()}`;
    const newMedicine: Medicine = {
      ...medicineData,
      id: newMedId,
      pharmacyId: settings.id,
      totalStockTablets: initialStockTablets,
      batches: medicineData.batches.map((b) => ({ ...b, medicineId: newMedId })),
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setMedicines((prev) => [newMedicine, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('medicines').insert([
        {
          id: newMedicine.id,
          pharmacy_id: newMedicine.pharmacyId,
          brand_name: newMedicine.brandName,
          generic_name: newMedicine.genericName,
          scientific_name: newMedicine.scientificName,
          manufacturer: newMedicine.manufacturer,
          category_id: newMedicine.categoryId,
          category_name: newMedicine.categoryName,
          supplier_id: newMedicine.supplierId,
          supplier_name: newMedicine.supplierName,
          barcode: newMedicine.barcode,
          storage_location: newMedicine.storageLocation,
          notes: newMedicine.notes,
          total_stock_tablets: newMedicine.totalStockTablets,
          packaging: newMedicine.packaging,
          prices: newMedicine.prices,
          batches: newMedicine.batches,
        },
      ]);
    }

    // Stock Ledger Entry
    const initialMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      pharmacyId: settings.id,
      medicineId: newMedicine.id,
      medicineName: newMedicine.brandName,
      batchId: newMedicine.batches[0]?.id,
      batchNumber: newMedicine.batches[0]?.batchNumber,
      userId: currentUser.id,
      userName: currentUser.fullName,
      movementType: 'Initial Stock',
      quantityBefore: 0,
      quantityChanged: initialStockTablets,
      quantityAfter: initialStockTablets,
      unit: 'Tablet',
      reason: language === 'ar' ? `إضافة دواء جديد بواسطة ${currentUser.fullName}` : `New medicine created by ${currentUser.fullName}`,
      notes: newMedicine.notes || 'Initial batch entry',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setStockMovements((prev) => [initialMovement, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('stock_movements').insert([
        {
          id: initialMovement.id,
          pharmacy_id: initialMovement.pharmacyId,
          medicine_id: initialMovement.medicineId,
          user_id: initialMovement.userId,
          user_name: initialMovement.userName,
          movement_type: initialMovement.movementType,
          quantity_before: initialMovement.quantityBefore,
          quantity_changed: initialMovement.quantityChanged,
          quantity_after: initialMovement.quantityAfter,
          unit: initialMovement.unit,
          reason: initialMovement.reason,
        },
      ]);
    }

    showToast(
      language === 'ar'
        ? `تم إضافة الدواء ${newMedicine.brandName} وسُجل في كشف الحركات باسم ${currentUser.fullName}`
        : `Added ${newMedicine.brandName} (Recorded by ${currentUser.fullName})`
    );
    logAuditAction('ADD_MEDICINE', `${currentUser.fullName} created medicine ${newMedicine.brandName}`);
  };

  const updateMedicine = async (id: string, updates: Partial<Medicine>) => {
    if (!canManageMedicines()) {
      showToast(t('permissionError'), 'error');
      return;
    }

    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const updated = {
          ...m,
          ...updates,
          updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        };

        if (updates.batches) {
          updated.totalStockTablets = updates.batches.reduce((sum, b) => sum + b.quantityTablets, 0);
        }
        return updated;
      })
    );

    if (isSupabaseConfigured()) {
      await supabase.from('medicines').update(updates).eq('id', id);
    }

    const med = getMedicineById(id);
    if (med) {
      const movement: StockMovement = {
        id: `mov-${Date.now()}`,
        pharmacyId: settings.id,
        medicineId: med.id,
        medicineName: med.brandName,
        userId: currentUser.id,
        userName: currentUser.fullName,
        movementType: 'Manual Adjustment',
        quantityBefore: med.totalStockTablets,
        quantityChanged: 0,
        quantityAfter: med.totalStockTablets,
        unit: 'Tablet',
        reason: language === 'ar' ? `تحديث بيانات الدواء والسعر بواسطة ${currentUser.fullName}` : `Medicine details updated by ${currentUser.fullName}`,
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      };
      setStockMovements((prev) => [movement, ...prev]);

      if (isSupabaseConfigured()) {
        await supabase.from('stock_movements').insert([
          {
            id: movement.id,
            pharmacy_id: movement.pharmacyId,
            medicine_id: movement.medicineId,
            user_id: movement.userId,
            user_name: movement.userName,
            movement_type: movement.movementType,
            quantity_before: movement.quantityBefore,
            quantity_changed: movement.quantityChanged,
            quantity_after: movement.quantityAfter,
            unit: movement.unit,
            reason: movement.reason,
          },
        ]);
      }
    }

    showToast(language === 'ar' ? 'تم تحديث بيانات الدواء وسجلت باسمك في كشف الحركات' : 'Medicine updated and logged in ledger');
    logAuditAction('UPDATE_MEDICINE', `${currentUser.fullName} updated medicine ID ${id}`);
  };

  const deleteMedicine = async (id: string) => {
    if (!canDeleteMedicines()) {
      showToast(t('permissionError'), 'error');
      return;
    }

    const med = getMedicineById(id);
    if (!med) return;

    setMedicines((prev) => prev.filter((m) => m.id !== id));

    if (isSupabaseConfigured()) {
      await supabase.from('medicines').delete().eq('id', id);
    }

    const deletionMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      pharmacyId: settings.id,
      medicineId: med.id,
      medicineName: med.brandName,
      userId: currentUser.id,
      userName: currentUser.fullName,
      movementType: 'Medicine Deletion',
      quantityBefore: med.totalStockTablets,
      quantityChanged: -med.totalStockTablets,
      quantityAfter: 0,
      unit: 'Tablet',
      reason: language === 'ar' ? `حذف الدواء نهائياً بواسطة ${currentUser.fullName}` : `Medicine permanently deleted by ${currentUser.fullName}`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setStockMovements((prev) => [deletionMovement, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('stock_movements').insert([
        {
          id: deletionMovement.id,
          pharmacy_id: deletionMovement.pharmacyId,
          medicine_id: deletionMovement.medicineId,
          user_id: deletionMovement.userId,
          user_name: deletionMovement.userName,
          movement_type: deletionMovement.movementType,
          quantity_before: deletionMovement.quantityBefore,
          quantity_changed: deletionMovement.quantityChanged,
          quantity_after: deletionMovement.quantityAfter,
          unit: deletionMovement.unit,
          reason: deletionMovement.reason,
        },
      ]);
    }

    showToast(language === 'ar' ? `تم حذف الدواء ${med.brandName} وثُبت في كشف الحركات` : `Deleted ${med.brandName}`);
    logAuditAction('DELETE_MEDICINE', `${currentUser.fullName} deleted medicine ${med.brandName}`);
  };

  const getMedicineById = (id: string) => medicines.find((m) => m.id === id);
  const getMedicineByBarcode = (barcode: string) => medicines.find((m) => m.barcode === barcode);

  const adjustStock = async (
    medicineId: string,
    batchId: string,
    movementType: StockMovement['movementType'],
    quantityChanged: number,
    unit: PackagingUnit,
    reason: string,
    notes?: string
  ) => {
    if (!canManageStock()) {
      showToast(t('permissionError'), 'error');
      return;
    }

    const targetMed = getMedicineById(medicineId);
    if (!targetMed) return;

    const baseTabletsPerBox = targetMed.packaging.stripsPerBox * targetMed.packaging.tabletsPerStrip || 100;
    let tabletsChanged = quantityChanged;

    if (unit === 'Box') tabletsChanged = quantityChanged * baseTabletsPerBox;
    else if (unit === 'Strip') tabletsChanged = quantityChanged * targetMed.packaging.tabletsPerStrip;

    const qtyBefore = targetMed.totalStockTablets;
    const qtyAfter = Math.max(0, qtyBefore + tabletsChanged);

    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id !== medicineId) return m;
        const updatedBatches = m.batches.map((b) => {
          if (b.id !== batchId) return b;
          return {
            ...b,
            quantityTablets: Math.max(0, b.quantityTablets + tabletsChanged),
          };
        });
        return {
          ...m,
          batches: updatedBatches,
          totalStockTablets: qtyAfter,
        };
      })
    );

    if (isSupabaseConfigured()) {
      await supabase
        .from('medicines')
        .update({ total_stock_tablets: qtyAfter })
        .eq('id', medicineId);
    }

    const movement: StockMovement = {
      id: `mov-${Date.now()}`,
      pharmacyId: settings.id,
      medicineId,
      medicineName: targetMed.brandName,
      batchId,
      batchNumber: targetMed.batches.find((b) => b.id === batchId)?.batchNumber,
      userId: currentUser.id,
      userName: currentUser.fullName,
      movementType,
      quantityBefore: qtyBefore,
      quantityChanged: tabletsChanged,
      quantityAfter: qtyAfter,
      unit,
      reason: `${currentUser.fullName}: ${reason}`,
      notes,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setStockMovements((prev) => [movement, ...prev]);

    if (isSupabaseConfigured()) {
      await supabase.from('stock_movements').insert([
        {
          id: movement.id,
          pharmacy_id: movement.pharmacyId,
          medicine_id: movement.medicineId,
          user_id: movement.userId,
          user_name: movement.userName,
          movement_type: movement.movementType,
          quantity_before: movement.quantityBefore,
          quantity_changed: movement.quantityChanged,
          quantity_after: movement.quantityAfter,
          unit: movement.unit,
          reason: movement.reason,
        },
      ]);
    }

    showToast(language === 'ar' ? 'تم تسجيل حركة المخزون بنجاح' : 'Stock ledger movement recorded');
    logAuditAction('STOCK_ADJUSTMENT', `${currentUser.fullName} adjusted stock for ${targetMed.brandName}`);
  };

  const reverseStockMovement = async (movementId: string, reason: string) => {
    if (!canManageStock()) {
      showToast(t('permissionError'), 'error');
      return;
    }

    const orig = stockMovements.find((m) => m.id === movementId);
    if (!orig || orig.isReversal) return;

    const targetMed = getMedicineById(orig.medicineId);
    const reversedQty = -orig.quantityChanged;
    const qtyBefore = targetMed ? targetMed.totalStockTablets : orig.quantityAfter;
    const qtyAfter = Math.max(0, qtyBefore + reversedQty);

    if (targetMed && orig.batchId) {
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id !== targetMed.id) return m;
          const updatedBatches = m.batches.map((b) => {
            if (b.id !== orig.batchId) return b;
            return {
              ...b,
              quantityTablets: Math.max(0, b.quantityTablets + reversedQty),
            };
          });
          return {
            ...m,
            batches: updatedBatches,
            totalStockTablets: qtyAfter,
          };
        })
      );
    }

    const reversalMov: StockMovement = {
      id: `mov-${Date.now()}`,
      pharmacyId: settings.id,
      medicineId: orig.medicineId,
      medicineName: orig.medicineName,
      batchId: orig.batchId,
      batchNumber: orig.batchNumber,
      userId: currentUser.id,
      userName: currentUser.fullName,
      movementType: 'Manual Adjustment',
      quantityBefore: qtyBefore,
      quantityChanged: reversedQty,
      quantityAfter: qtyAfter,
      unit: orig.unit,
      reason: `عكس الحركة بواسطة ${currentUser.fullName}: ${reason}`,
      isReversal: true,
      reversalOfId: orig.id,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    setStockMovements((prev) =>
      prev.map((m) => (m.id === movementId ? { ...m, isReversal: true } : m)).concat(reversalMov)
    );

    if (isSupabaseConfigured()) {
      await supabase.from('stock_movements').insert([
        {
          id: reversalMov.id,
          pharmacy_id: reversalMov.pharmacyId,
          medicine_id: reversalMov.medicineId,
          user_id: reversalMov.userId,
          user_name: reversalMov.userName,
          movement_type: reversalMov.movementType,
          quantity_before: reversalMov.quantityBefore,
          quantity_changed: reversalMov.quantityChanged,
          quantity_after: reversalMov.quantityAfter,
          unit: reversalMov.unit,
          reason: reversalMov.reason,
        },
      ]);
    }

    showToast(language === 'ar' ? 'تم إجراء حركة عكسية متعادلة' : 'Reversal transaction recorded');
    logAuditAction('REVERSE_MOVEMENT', `${currentUser.fullName} reversed movement ID ${movementId}`);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <PharmacyContext.Provider
      value={{
        staffMembers,
        currentUser,
        switchUser,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        language,
        setLanguage,
        t,
        settings,
        updateSettings,
        medicines,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        getMedicineById,
        getMedicineByBarcode,
        adjustStock,
        categories,
        suppliers,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        stockMovements,
        reverseStockMovement,
        auditLogs,
        logAuditAction,
        notifications,
        markNotificationAsRead,
        toasts,
        showToast,
        removeToast,
        canManageStaff,
        canManageMedicines,
        canDeleteMedicines,
        canManageSettings,
        canEditPrices,
        canManageStock,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};
