import { Language } from '@/types/pharmacy';

export type TranslationKey =
  | 'pharmacyWorkspace'
  | 'welcomeBack'
  | 'dashboard'
  | 'inventory'
  | 'expiryMatrix'
  | 'stockLedger'
  | 'suppliers'
  | 'clinicalChecker'
  | 'reports'
  | 'staffManagement'
  | 'auditTrail'
  | 'settings'
  | 'cameraScan'
  | 'newMedicine'
  | 'role'
  | 'activeRole'
  | 'currentUser'
  | 'switchUser'
  | 'totalMedicines'
  | 'lowStockWarning'
  | 'expiredNearExpiry'
  | 'totalValuation'
  | 'reorderNeeded'
  | 'expiryRiskForecast'
  | 'alreadyExpired'
  | 'expiring30'
  | 'expiring60'
  | 'expiring90'
  | 'recentActivity'
  | 'viewFullAudit'
  | 'searchPlaceholder'
  | 'allCategories'
  | 'allStockStatuses'
  | 'lowStock'
  | 'outOfStock'
  | 'medicineMaster'
  | 'manageInventoryDesc'
  | 'addMedicine'
  | 'editMedicine'
  | 'deleteMedicine'
  | 'viewDetails'
  | 'exportPDF'
  | 'excel'
  | 'csv'
  | 'medicineAndForm'
  | 'categoryCompany'
  | 'barcodeStorage'
  | 'pricePerUnit'
  | 'currentStock'
  | 'status'
  | 'actions'
  | 'genericName'
  | 'brandName'
  | 'barcode'
  | 'manufacturer'
  | 'category'
  | 'supplier'
  | 'purchasePrice'
  | 'sellingPrice'
  | 'quantity'
  | 'batchNumber'
  | 'expiryDate'
  | 'storageLocation'
  | 'notes'
  | 'cancel'
  | 'saveChanges'
  | 'createMaster'
  | 'confirmDeleteTitle'
  | 'confirmDeleteDesc'
  | 'confirmDelete'
  | 'notifications'
  | 'owner'
  | 'pharmacist'
  | 'trainee'
  | 'addStaff'
  | 'editStaff'
  | 'deleteStaff'
  | 'staffName'
  | 'staffRole'
  | 'phone'
  | 'active'
  | 'inactive'
  | 'accessDenied'
  | 'permissionError';

export const translations: Record<Language, Record<TranslationKey, string>> = {
  ar: {
    pharmacyWorkspace: 'بيئة عمل الصيدلية',
    welcomeBack: 'أهلاً بك',
    dashboard: 'لوحة التحكم',
    inventory: 'سجل الأدوية والمخزون',
    expiryMatrix: 'مصفوفة انتهاء الصلاحية',
    stockLedger: 'سجل تدقيق المخزون (Ledger)',
    suppliers: 'إدارة المذاخر والموردين',
    clinicalChecker: 'الفاحص السريري والتداخلات',
    reports: 'التقارير والإحصائيات',
    staffManagement: 'إدارة الكادر الطبي',
    auditTrail: 'سجل العمليات والتدقيق',
    settings: 'إعدادات النظام والعملة',
    cameraScan: 'مسح الباركود للكاميرا',
    newMedicine: 'إضافة دواء جديد',
    role: 'الصلاحية',
    activeRole: 'الصلاحية الحالية',
    currentUser: 'المستخدم الحالي',
    switchUser: 'تبديل المستخدم',
    totalMedicines: 'إجمالي الأدوية',
    lowStockWarning: 'تنبيهات نقص المخزون',
    expiredNearExpiry: 'منتهي وقريب الانتهاء',
    totalValuation: 'القيمة التقديرية بالدينار (IQD)',
    reorderNeeded: 'يلزم إعادة الطلب',
    expiryRiskForecast: 'توقعات مخاطر انتهاء الصلاحية',
    alreadyExpired: 'منتهي الصلاحية بالفعل',
    expiring30: 'ينتهي خلال أقل من ٣٠ يوماً',
    expiring60: 'ينتهي خلال ٣٠-٦٠ يوماً',
    expiring90: 'ينتهي خلال ٦٠-٩٠ يوماً',
    recentActivity: 'أحدث حركات المخزون والتدقيق',
    viewFullAudit: 'عرض السجل الكامل',
    searchPlaceholder: 'ابحث بالاسم التجاري، العلمي، المانع، أو الباركود...',
    allCategories: 'جميع التصنيفات الدوائية',
    allStockStatuses: 'جميع حالات المخزون',
    lowStock: 'مخزون منخفض فقط',
    outOfStock: 'نفد من المخزون فقط',
    medicineMaster: 'سجل الأدوية العام',
    manageInventoryDesc: 'إدارة الأدوية، الأسعار بالدينار العراقي، والوجبات المخزنية',
    addMedicine: 'إضافة دواء جديد',
    editMedicine: 'تعديل بيانات الدواء',
    deleteMedicine: 'حذف الدواء',
    viewDetails: 'عرض تفاصيل الدواء',
    exportPDF: 'تصدير PDF',
    excel: 'تصدير Excel',
    csv: 'تصدير CSV',
    medicineAndForm: 'الدواء والتركيبة',
    categoryCompany: 'التصنيف والشركة',
    barcodeStorage: 'الباركود والموقع',
    pricePerUnit: 'سعر العلبة والشريط (IQD)',
    currentStock: 'المخزون الحالي',
    status: 'الحالة',
    actions: 'الإجراءات',
    genericName: 'الاسم العلمي / التركيبة',
    brandName: 'الاسم التجاري / الدواء',
    barcode: 'الباركود (Barcode)',
    manufacturer: 'الشركة المصنعة / المانع',
    category: 'التصنيف الدوائي',
    supplier: 'المذخر / المورد',
    purchasePrice: 'سعر الشراء (الكلفة بالدينار)',
    sellingPrice: 'سعر البيع للمستهلك (IQD)',
    quantity: 'الكمية المخزنية',
    batchNumber: 'رقم الوجبة (Batch #)',
    expiryDate: 'تاريخ انتهاء الصلاحية',
    storageLocation: 'موقع التخزين (الرف)',
    notes: 'ملاحظات وتوجيهات الاستخدام',
    cancel: 'إلغاء',
    saveChanges: 'حفظ التغييرات',
    createMaster: 'إنشاء بطاقة الدواء',
    confirmDeleteTitle: 'تأكيد حذف الدواء من النظام',
    confirmDeleteDesc: 'هل أنت تأكد من رغبتك في حذف هذا الدواء؟ سيتم تسجيل حركة حذف معتمدة في سجل التدقيق المخزوني.',
    confirmDelete: 'تأكيد الحذف النهائي',
    notifications: 'التنبيهات والإشعارات',
    owner: 'المالك (Owner)',
    pharmacist: 'صيدلي (Pharmacist)',
    trainee: 'متدرب (Trainee)',
    addStaff: 'إضافة فرد للكادر',
    editStaff: 'تعديل بيانات الفرد',
    deleteStaff: 'إزالة من الكادر',
    staffName: 'الاسم الكامل',
    staffRole: 'الصفة / الدور الطبي',
    phone: 'رقم الهاتف',
    active: 'نشط',
    inactive: 'غير نشط',
    accessDenied: 'غير مسموح',
    permissionError: 'ليس لديك صلاحية لتنفيذ هذا الإجراء.',
  },
  en: {
    pharmacyWorkspace: 'Pharmacy Workspace',
    welcomeBack: 'Welcome Back',
    dashboard: 'Dashboard',
    inventory: 'Inventory Master',
    expiryMatrix: 'Expiry Matrix',
    stockLedger: 'Stock Audit Ledger',
    suppliers: 'Suppliers & Depots',
    clinicalChecker: 'Clinical Drug Checker',
    reports: 'Reports & Analytics',
    staffManagement: 'Staff Management',
    auditTrail: 'Audit Trail',
    settings: 'System & Currency Settings',
    cameraScan: 'Scan Barcode',
    newMedicine: 'Add New Medicine',
    role: 'Role',
    activeRole: 'Active Role',
    currentUser: 'Current User',
    switchUser: 'Switch User',
    totalMedicines: 'Total Medicines',
    lowStockWarning: 'Low Stock Alerts',
    expiredNearExpiry: 'Expired & Near Expiry',
    totalValuation: 'Est. Valuation (IQD)',
    reorderNeeded: 'Reorder Needed',
    expiryRiskForecast: 'Expiry Risk Forecast',
    alreadyExpired: 'Already Expired',
    expiring30: 'Expiring in <30 Days',
    expiring60: 'Expiring in 30-60 Days',
    expiring90: 'Expiring in 60-90 Days',
    recentActivity: 'Recent Stock Movement Ledger',
    viewFullAudit: 'View Full Audit Trail',
    searchPlaceholder: 'Search brand, generic name, barcode or manufacturer...',
    allCategories: 'All Categories',
    allStockStatuses: 'All Stock Statuses',
    lowStock: 'Low Stock Only',
    outOfStock: 'Out of Stock Only',
    medicineMaster: 'Medicine Inventory Master',
    manageInventoryDesc: 'Manage medicines, IQD prices, and batch stock levels',
    addMedicine: 'Add Medicine',
    editMedicine: 'Edit Medicine',
    deleteMedicine: 'Delete Medicine',
    viewDetails: 'View Details',
    exportPDF: 'Export PDF',
    excel: 'Export Excel',
    csv: 'Export CSV',
    medicineAndForm: 'Medicine & Generic',
    categoryCompany: 'Category & Brand',
    barcodeStorage: 'Barcode & Location',
    pricePerUnit: 'Price / Unit (IQD)',
    currentStock: 'Current Stock',
    status: 'Status',
    actions: 'Actions',
    genericName: 'Generic Name',
    brandName: 'Brand Name',
    barcode: 'Barcode',
    manufacturer: 'Manufacturer',
    category: 'Category',
    supplier: 'Supplier',
    purchasePrice: 'Purchase Price (Cost IQD)',
    sellingPrice: 'Selling Price (IQD)',
    quantity: 'Quantity',
    batchNumber: 'Batch Number',
    expiryDate: 'Expiry Date',
    storageLocation: 'Storage Shelf Location',
    notes: 'Notes & Instructions',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    createMaster: 'Create Medicine Record',
    confirmDeleteTitle: 'Confirm Delete Medicine',
    confirmDeleteDesc: 'Are you sure you want to delete this medicine? An immutable deletion entry will be generated in the Stock Ledger.',
    confirmDelete: 'Confirm Permanent Delete',
    notifications: 'System Notifications',
    owner: 'Owner',
    pharmacist: 'Pharmacist',
    trainee: 'Trainee',
    addStaff: 'Add Staff Member',
    editStaff: 'Edit Staff Member',
    deleteStaff: 'Remove Staff Member',
    staffName: 'Full Name',
    staffRole: 'Role',
    phone: 'Phone Number',
    active: 'Active',
    inactive: 'Inactive',
    accessDenied: 'Access Denied',
    permissionError: 'You do not have permission to execute this operation.',
  },
};
