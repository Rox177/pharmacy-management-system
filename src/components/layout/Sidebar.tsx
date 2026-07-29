'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Pill,
  CalendarDays,
  History,
  Truck,
  Stethoscope,
  BarChart3,
  Users,
  ShieldCheck,
  Settings,
  PlusCircle,
  ScanBarcode,
  Building2,
} from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { UserRole } from '@/types/pharmacy';

interface SidebarProps {
  onOpenBarcodeModal: () => void;
  onOpenAddMedicineModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenBarcodeModal, onOpenAddMedicineModal }) => {
  const pathname = usePathname();
  const { settings, currentUser, t, canManageMedicines } = usePharmacy();

  interface NavItem {
    labelKey: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    rolesAllowed?: UserRole[];
  }

  const navItems: NavItem[] = [
    { labelKey: 'dashboard', href: '/dashboard', icon: LayoutDashboard },
    { labelKey: 'inventory', href: '/inventory', icon: Pill },
    { labelKey: 'expiryMatrix', href: '/expiry', icon: CalendarDays },
    { labelKey: 'stockLedger', href: '/stock-ledger', icon: History },
    { labelKey: 'suppliers', href: '/suppliers', icon: Truck },
    { labelKey: 'clinicalChecker', href: '/clinical', icon: Stethoscope },
    { labelKey: 'reports', href: '/reports', icon: BarChart3, rolesAllowed: ['Owner', 'Pharmacist'] },
    { labelKey: 'staffManagement', href: '/employees', icon: Users, rolesAllowed: ['Owner'] },
    { labelKey: 'auditTrail', href: '/audit-log', icon: ShieldCheck, rolesAllowed: ['Owner'] },
    { labelKey: 'settings', href: '/settings', icon: Settings, rolesAllowed: ['Owner'] },
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden md:flex flex-col border-e border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl h-screen sticky top-0 z-30 transition-colors">
      {/* Brand & Pharmacy Header */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="font-semibold text-sm text-gray-900 dark:text-white truncate">{settings.name}</h1>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium truncate">Rx Cloud Enterprise</p>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="p-4 space-y-2">
        <button
          onClick={onOpenBarcodeModal}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-medium text-xs shadow-md shadow-emerald-600/20 transition-all"
        >
          <ScanBarcode className="w-4 h-4" />
          <span>{t('cameraScan')}</span>
        </button>

        {canManageMedicines() && (
          <button
            onClick={onOpenAddMedicineModal}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-medium text-xs border border-emerald-200 dark:border-emerald-800 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('newMedicine')}</span>
          </button>
        )}
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.rolesAllowed && !item.rolesAllowed.includes(currentUser.role)) {
            return null;
          }
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`} />
              <span className="truncate">{t(item.labelKey as import('@/lib/translations').TranslationKey)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Active User Footer */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-200 dark:border-emerald-700 shrink-0">
            {currentUser.fullName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{currentUser.fullName}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{currentUser.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
