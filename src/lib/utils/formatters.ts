import { Medicine } from '@/types/pharmacy';

export const formatCurrency = (amount: number, currencySymbol = 'IQD', language: 'en' | 'ar' = 'en'): string => {
  const formattedNumber = amount.toLocaleString(language === 'ar' ? 'ar-IQ' : 'en-US', {
    maximumFractionDigits: 0, // IQD is usually represented in whole units (e.g. 15,000 IQD)
  });

  if (language === 'ar') {
    const symbol = currencySymbol === 'IQD' || currencySymbol === 'د.ع' ? 'د.ع' : currencySymbol;
    return `${formattedNumber} ${symbol}`;
  }

  const symbol = currencySymbol === 'د.ع' ? 'IQD' : currencySymbol;
  return `${formattedNumber} ${symbol}`;
};

export const formatDate = (dateString?: string, language: 'en' | 'ar' = 'en'): string => {
  if (!dateString) return 'N/A';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString(language === 'ar' ? 'ar-IQ' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getDaysUntilExpiry = (expiryDateStr: string): number => {
  const expiry = new Date(expiryDateStr).getTime();
  const today = new Date().getTime();
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getExpiryBadgeInfo = (expiryDateStr: string, language: 'en' | 'ar' = 'en') => {
  const days = getDaysUntilExpiry(expiryDateStr);
  const isAr = language === 'ar';

  if (days <= 0) {
    return {
      label: isAr ? 'منتهي الصلاحية' : 'EXPIRED',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      days,
    };
  } else if (days <= 30) {
    return {
      label: isAr ? `متبقي ${days} يوم` : `${days}d left`,
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      days,
    };
  } else if (days <= 60) {
    return {
      label: isAr ? `متبقي ${days} يوم` : `${days}d left`,
      badgeClass: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/80 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
      days,
    };
  } else if (days <= 90) {
    return {
      label: isAr ? `متبقي ${days} يوم` : `${days}d left`,
      badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      days,
    };
  }
  return {
    label: isAr ? `متبقي ${days} يوم` : `${days}d left`,
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    days,
  };
};

export const getStockStatusInfo = (medicine: Medicine, language: 'en' | 'ar' = 'en') => {
  const total = medicine.totalStockTablets;
  const isAr = language === 'ar';

  if (total <= 0) {
    return {
      label: isAr ? 'نفد من المخزون' : 'Out of Stock',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    };
  } else if (total <= medicine.minStockLevel) {
    return {
      label: isAr ? 'مخزون منخفض' : 'Low Stock',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    };
  }
  return {
    label: isAr ? 'متوفر' : 'In Stock',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  };
};
