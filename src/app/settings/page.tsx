'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { Settings, Building2, Save, CheckCircle2, Globe, Lock } from 'lucide-react';
import { Language } from '@/types/pharmacy';

export default function SettingsPage() {
  const { settings, updateSettings, language, setLanguage, canManageSettings, t } = usePharmacy();

  const [name, setName] = useState(settings.name);
  const [licenseNumber, setLicenseNumber] = useState(settings.licenseNumber);
  const [taxNumber, setTaxNumber] = useState(settings.taxNumber);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [currency, setCurrency] = useState(settings.currency);
  const [receiptHeader, setReceiptHeader] = useState(settings.receiptHeader);
  const [receiptFooter, setReceiptFooter] = useState(settings.receiptFooter);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!canManageSettings()) {
    return (
      <AppShell>
        <div className="apple-card p-12 text-center space-y-4 max-w-md mx-auto my-12">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('accessDenied')}</h2>
          <p className="text-xs text-gray-500">
            {language === 'ar'
              ? 'تغيير إعدادات النظام مقتصر على المالك (Owner).'
              : 'Changing system configuration is restricted to the Pharmacy Owner role.'}
          </p>
        </div>
      </AppShell>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      name,
      licenseNumber,
      taxNumber,
      phone,
      email,
      address,
      currency,
      receiptHeader,
      receiptFooter,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-emerald-600" />
              <span>{t('settings')}</span>
            </h1>
            <p className="text-xs text-gray-500">
              {language === 'ar'
                ? 'إعدادات الصيدلية، لغة الواجهة (العربية / الإنجليزية)، العملة (IQD) وطباعة الإيصالات'
                : 'Configure currency, interface language (Arabic / English), license credentials & theme preferences'}
            </p>
          </div>
        </div>

        {savedSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{language === 'ar' ? 'تم حفظ الإعدادات بنجاح!' : 'Pharmacy configuration updated successfully!'}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="apple-card p-6 space-y-6 text-xs">
          {/* Section 1: Language & Locale */}
          <div className="space-y-4">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
              <Globe className="w-4 h-4" /> 1. {language === 'ar' ? 'لغة النظام وتنسيق العملة' : 'Language & Currency Setup'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'لغة الواجهة الرئيسية' : 'Interface Language'}
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold outline-none"
                >
                  <option value="ar">العربية (RTL - Arabic Support)</option>
                  <option value="en">English (LTR - English Support)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'رمز العملة الأساسية' : 'Currency Symbol'}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold outline-none"
                >
                  <option value="IQD">IQD (دينار عراقي - Iraqi Dinar)</option>
                  <option value="د.ع">د.ع (دينار عراقي)</option>
                  <option value="$">$ (USD - US Dollar)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Pharmacy Profile */}
          <div className="space-y-4">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
              <Building2 className="w-4 h-4" /> 2. {language === 'ar' ? 'بيانات المؤسسة والترخيص' : 'Organization & License Credentials'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'اسم الصيدلية الرسمي *' : 'Pharmacy Legal Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none font-semibold"
                />
              </div>

              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'رقم ترخيص المهنة *' : 'Pharmacy License # *'}
                </label>
                <input
                  type="text"
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'رقم الهاتف' : 'Contact Phone'}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'العنوان الجغرافي' : 'Physical Address'}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Receipt Template */}
          <div className="space-y-4">
            <h3 className="font-bold text-xs uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
              3. {language === 'ar' ? 'ترويسة وذيل الإيصال' : 'Receipt Print Template'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'ترويسة الفاتورة' : 'Receipt Header Banner'}
                </label>
                <textarea
                  rows={2}
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="font-medium text-gray-700 dark:text-gray-300">
                  {language === 'ar' ? 'تذييل الفاتورة' : 'Receipt Footer Disclaimer'}
                </label>
                <textarea
                  rows={2}
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{t('saveChanges')}</span>
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
