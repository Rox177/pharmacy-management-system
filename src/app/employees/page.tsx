'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { StaffMember, UserRole } from '@/types/pharmacy';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  UserCheck,
  Phone,
  Lock,
} from 'lucide-react';


export default function StaffManagementPage() {
  const {
    staffMembers,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    currentUser,
    canManageStaff,
    t,
    language,
  } = usePharmacy();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  // Form Fields (No email, no password)
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('Pharmacist');
  const [phone, setPhone] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState('');

  const openAddModal = () => {
    setEditingStaff(null);
    setFullName('');
    setRole('Pharmacist');
    setPhone('');
    setIsActive(true);
    setNotes('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (staff: StaffMember) => {
    setEditingStaff(staff);
    setFullName(staff.fullName);
    setRole(staff.role);
    setPhone(staff.phone || '');
    setIsActive(staff.isActive);
    setNotes(staff.notes || '');
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    if (editingStaff) {
      updateStaffMember(editingStaff.id, {
        fullName,
        role,
        phone,
        isActive,
        notes,
      });
    } else {
      addStaffMember({
        fullName,
        role,
        phone,
        isActive,
        notes,
      });
    }
    setIsAddModalOpen(false);
  };

  const toggleStatus = (staff: StaffMember) => {
    updateStaffMember(staff.id, { isActive: !staff.isActive });
  };

  if (!canManageStaff()) {
    return (
      <AppShell>
        <div className="apple-card p-12 text-center space-y-4 max-w-md mx-auto my-12">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('accessDenied')}</h2>
          <p className="text-xs text-gray-500">
            {language === 'ar'
              ? 'إدارة الكادر الطبي مقتصرة حصرياً على المالك (Owner).'
              : 'Staff Management is restricted to the Pharmacy Owner role.'}
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-emerald-600" />
              <span>{t('staffManagement')}</span>
            </h1>
            <p className="text-xs text-gray-500">
              {language === 'ar'
                ? 'إدارة الكادر الطبي في الصيدلية (المالك، الصيدلي، المتدرب) بدون الحاجة لكلمات سر أو بريد إلكتروني'
                : 'Manage local pharmacy staff members and roles (Owner, Pharmacist, Trainee) without passwords or emails'}
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addStaff')}</span>
          </button>
        </div>

        {/* Staff Members Grid / Table */}
        <div className="apple-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4">{t('staffName')}</th>
                  <th className="p-4">{t('staffRole')}</th>
                  <th className="p-4">{t('phone')}</th>
                  <th className="p-4">{t('status')}</th>
                  <th className="p-4">{t('notes')}</th>
                  <th className="p-4 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {staffMembers.map((staff) => {
                  const isCurrent = currentUser.id === staff.id;
                  return (
                    <tr
                      key={staff.id}
                      className={`hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors ${
                        !staff.isActive ? 'opacity-60 bg-gray-50/50 dark:bg-gray-900/50' : ''
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
                            {staff.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gray-900 dark:text-white text-sm">
                                {staff.fullName}
                              </span>
                              {isCurrent && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-600 text-white">
                                  {language === 'ar' ? 'المستخدم الحالي' : 'Current Active'}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-400">ID: {staff.id}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                            staff.role === 'Owner'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                              : staff.role === 'Pharmacist'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{t(staff.role.toLowerCase() as import('@/lib/translations').TranslationKey)}</span>
                        </span>
                      </td>

                      <td className="p-4 font-mono text-gray-700 dark:text-gray-300">
                        {staff.phone ? (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            <span>{staff.phone}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">—</span>
                        )}
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => toggleStatus(staff)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border transition-colors ${
                            staff.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                          title="Click to toggle status"
                        >
                          {staff.isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>{t('active')}</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-rose-600" />
                              <span>{t('inactive')}</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="p-4 max-w-xs text-gray-600 dark:text-gray-400">
                        {staff.notes || <span className="text-gray-400 italic">—</span>}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(staff)}
                            className="p-2 rounded-xl text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                            title={t('editStaff')}
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {!isCurrent && (
                            <button
                              onClick={() => deleteStaffMember(staff.id)}
                              className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                              title={t('deleteStaff')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                  {editingStaff ? t('editStaff') : t('addStaff')}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">{t('staffName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Ahmed Mohammed"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">{t('staffRole')} *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold outline-none focus:border-emerald-500"
                >
                  <option value="Owner">{t('owner')} — Full Access & Settings</option>
                  <option value="Pharmacist">{t('pharmacist')} — Medicines & Inventory Stock</option>
                  <option value="Trainee">{t('trainee')} — View & Search Only</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">{t('phone')} ({language === 'ar' ? 'اختياري' : 'Optional'})</label>
                <input
                  type="text"
                  placeholder="+964 770 000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">{t('status')}</label>
                <select
                  value={isActive ? 'active' : 'inactive'}
                  onChange={(e) => setIsActive(e.target.value === 'active')}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-semibold outline-none"
                >
                  <option value="active">{t('active')}</option>
                  <option value="inactive">{t('inactive')}</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">{t('notes')} ({language === 'ar' ? 'اختياري' : 'Optional'})</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-400 font-medium"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-600/20"
                >
                  {editingStaff ? t('saveChanges') : t('addStaff')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
