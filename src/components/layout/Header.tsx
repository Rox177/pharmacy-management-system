'use client';

import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Users,
  Menu,
  X,
  Pill,
  ScanBarcode,
  Building2,
  ChevronDown,
  Globe,
  Check,
} from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { Language } from '@/types/pharmacy';
import { formatCurrency } from '@/lib/utils/formatters';
import Link from 'next/link';

interface HeaderProps {
  onOpenBarcodeModal: () => void;
  onOpenAddMedicineModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenBarcodeModal }) => {
  const {
    currentUser,
    staffMembers,
    switchUser,
    settings,
    updateSettings,
    language,
    setLanguage,
    t,
    notifications,
    medicines,
    markNotificationAsRead,
  } = usePharmacy();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const searchResults = searchQuery.trim()
    ? medicines.filter(
        (m) =>
          m.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.barcode.includes(searchQuery) ||
          m.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const toggleLanguage = () => {
    const newLang: Language = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
  };

  return (
    <header className="sticky top-0 z-20 w-full border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 lg:px-8 py-3 transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Mobile Hamburger & Logo */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">{settings.name}</span>
          </div>
        </div>

        {/* Global Instant Search Bar */}
        <div className="relative flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              className="w-full ps-9 pe-12 py-2 text-xs rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-gray-900 text-gray-900 dark:text-white outline-none transition-all"
            />
            <span className="kbd-hint absolute end-3 top-1/2 -translate-y-1/2 text-gray-400">⌘K</span>
          </div>

          {/* Search Dropdown Overlay */}
          {isSearchFocused && searchQuery.trim() !== '' && (
            <div className="absolute start-0 end-0 top-full mt-2 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-2 z-50 max-h-80 overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-gray-500">
                  {language === 'ar' ? `لا توجد نتائج تطابق "${searchQuery}"` : `No medicines match "${searchQuery}"`}
                </div>
              ) : (
                searchResults.map((m) => (
                  <Link
                    key={m.id}
                    href={`/inventory/${m.id}`}
                    className="flex items-center justify-between p-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                        <Pill className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{m.brandName}</p>
                        <p className="text-gray-500 dark:text-gray-400">{m.genericName} • {m.barcode}</p>
                      </div>
                    </div>
                    <div className="text-end">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(m.prices.priceBox, settings.currency, language)}
                      </p>
                      <p className="text-[10px] text-gray-500">{m.totalStockTablets} Tablets</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile Camera Barcode Button */}
          <button
            onClick={onOpenBarcodeModal}
            className="sm:hidden p-2 rounded-xl text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400"
            title={t('cameraScan')}
          >
            <ScanBarcode className="w-5 h-5" />
          </button>

          {/* Language Switcher Button (Arabic / English) */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs font-bold transition-colors"
            title="Toggle Language / تغيير اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>

          {/* Current User Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <div className="flex flex-col text-start">
                <span className="text-[10px] text-emerald-600 font-bold leading-none">{t('currentUser')}</span>
                <span className="font-bold text-gray-900 dark:text-white leading-tight">
                  {currentUser.fullName} <span className="opacity-70 font-normal">({currentUser.role})</span>
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 opacity-60 ms-1" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute end-0 mt-2 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-1.5 z-50">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 text-[10px] uppercase font-bold text-gray-400">
                  {t('switchUser')}
                </div>
                <div className="space-y-1 mt-1">
                  {staffMembers
                    .filter((s) => s.isActive)
                    .map((s) => {
                      const isSelected = currentUser.id === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => {
                            switchUser(s.id);
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full text-start px-3 py-2.5 rounded-xl text-xs flex items-center justify-between font-medium transition-colors ${
                            isSelected
                              ? 'bg-emerald-600 text-white font-bold shadow-sm'
                              : 'text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <div>
                            <p className="font-bold">{s.fullName}</p>
                            <p className={`text-[10px] ${isSelected ? 'text-emerald-100' : 'text-gray-400'}`}>
                              {s.role}
                            </p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Toggle Light/Dark Theme"
          >
            {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
          </button>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 relative transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 end-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-gray-900 animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute end-0 mt-2 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                  <h3 className="font-semibold text-xs text-gray-900 dark:text-white">
                    {t('notifications')} ({unreadNotifCount})
                  </h3>
                  <button
                    onClick={() => setIsNotifOpen(false)}
                    className="text-[10px] text-emerald-600 hover:underline"
                  >
                    {language === 'ar' ? 'إغلاق' : 'Close'}
                  </button>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-xs text-gray-500">
                      {language === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications'}
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationAsRead(n.id)}
                        className={`p-2.5 text-xs transition-colors cursor-pointer rounded-xl ${
                          n.isRead ? 'opacity-60' : 'bg-emerald-50/50 dark:bg-emerald-950/20 font-medium'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white">{n.title}</span>
                          <span className="text-[10px] text-gray-400">{n.createdAt.split(' ')[0]}</span>
                        </div>
                        <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-1">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-gray-200 dark:border-gray-800 flex flex-col gap-1">
          <Link
            href="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('dashboard')}
          </Link>
          <Link
            href="/inventory"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('inventory')}
          </Link>
          <Link
            href="/expiry"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('expiryMatrix')}
          </Link>
          <Link
            href="/stock-ledger"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('stockLedger')}
          </Link>
          <Link
            href="/suppliers"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('suppliers')}
          </Link>
          <Link
            href="/clinical"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('clinicalChecker')}
          </Link>
          <Link
            href="/reports"
            onClick={() => setIsMobileMenuOpen(false)}
            className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            {t('reports')}
          </Link>
          {currentUser.role === 'Owner' && (
            <Link
              href="/employees"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              {t('staffManagement')}
            </Link>
          )}
          {currentUser.role === 'Owner' && (
            <Link
              href="/settings"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              {t('settings')}
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
