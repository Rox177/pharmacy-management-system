export type UserRole = 'Owner' | 'Pharmacist' | 'Trainee';
export type Language = 'en' | 'ar';

export interface StaffMember {
  id: string;
  pharmacyId: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  notes?: string;
  createdAt: string;
}

export interface PharmacySettings {
  id: string;
  name: string;
  licenseNumber: string;
  taxNumber: string;
  phone: string;
  email: string;
  address: string;
  currency: string; // 'IQD' | 'د.ع'
  taxRate: number;
  language: Language;
  theme: 'light' | 'dark' | 'system';
  receiptHeader: string;
  receiptFooter: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  colorCode: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes?: string;
  activeItemsCount?: number;
  createdAt: string;
}

export interface PackagingRatio {
  boxesPerCarton: number;
  stripsPerBox: number;
  tabletsPerStrip: number;
}

export interface PackagingPrices {
  priceCarton: number;
  priceBox: number;
  priceStrip: number;
  priceTablet: number;
  costCarton: number;
  costBox: number;
  costStrip: number;
  costTablet: number;
}

export type PackagingUnit = 'Carton' | 'Box' | 'Strip' | 'Tablet';

export interface MedicineBatch {
  id: string;
  medicineId: string;
  batchNumber: string;
  manufacturingDate?: string;
  expiryDate: string; // YYYY-MM-DD
  purchasePrice: number;
  sellingPrice: number;
  quantityTablets: number;
  storageLocation: string;
  supplierId?: string;
}

export interface Medicine {
  id: string;
  pharmacyId: string;
  genericName: string;
  brandName: string;
  scientificName?: string;
  manufacturer: string;
  categoryId: string;
  categoryName?: string;
  supplierId?: string;
  supplierName?: string;
  barcode: string;
  storageLocation: string;
  description?: string;
  notes?: string;
  imageUrl?: string;
  minStockLevel: number;
  maxStockLevel: number;
  isArchived: boolean;
  packaging: PackagingRatio;
  prices: PackagingPrices;
  batches: MedicineBatch[];
  totalStockTablets: number;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'Initial Stock'
  | 'Purchase'
  | 'Sale'
  | 'Manual Adjustment'
  | 'Return from Customer'
  | 'Return to Supplier'
  | 'Damaged'
  | 'Expired'
  | 'Lost'
  | 'Inventory Count Correction'
  | 'Transfer Between Storage Locations'
  | 'Medicine Deletion';

export interface StockMovement {
  id: string;
  pharmacyId: string;
  medicineId: string;
  medicineName: string;
  batchId?: string;
  batchNumber?: string;
  userId: string;
  userName: string;
  movementType: StockMovementType;
  quantityBefore: number;
  quantityChanged: number;
  quantityAfter: number;
  unit: PackagingUnit;
  reason: string;
  notes?: string;
  relatedPurchaseId?: string;
  relatedSaleId?: string;
  isReversal?: boolean;
  reversalOfId?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  pharmacyId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ipAddress: string;
  deviceInfo: string;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  type: 'expiry' | 'low_stock' | 'duplicate_barcode' | 'system' | 'stock_change';
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  linkUrl?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface DrugInteractionResult {
  drugA: string;
  drugB: string;
  severity: 'Major' | 'Moderate' | 'Minor' | 'None';
  title: string;
  description: string;
  recommendation: string;
  source: string;
}
