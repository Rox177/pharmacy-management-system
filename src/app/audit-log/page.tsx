'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { ShieldCheck, Search, Monitor, Globe } from 'lucide-react';

export default function AuditLogPage() {
  const { auditLogs } = usePharmacy();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
              <span>System-Wide User Audit Log & Security Trail</span>
            </h1>
            <p className="text-xs text-gray-500">
              Immutable activity records capturing user modifications, IP addresses & device signatures
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="apple-card p-4">
          <div className="relative max-w-md text-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search user, action, details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-transparent focus:border-emerald-500 text-gray-900 dark:text-white outline-none"
            />
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="apple-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="p-4">User & Role</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Activity Details</th>
                  <th className="p-4">IP Address & Device</th>
                  <th className="p-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500">
                      No audit log records match search query.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20">
                      <td className="p-4">
                        <div className="font-bold text-gray-900 dark:text-white">{log.userName}</div>
                        <span className="text-[10px] text-emerald-600 font-semibold">{log.userRole}</span>
                      </td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-md font-semibold bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 text-[11px]">
                          {log.action}
                        </span>
                      </td>

                      <td className="p-4 text-gray-700 dark:text-gray-300 font-medium">
                        {log.details}
                      </td>

                      <td className="p-4 text-gray-500 text-[11px]">
                        <div className="flex items-center gap-1 font-mono">
                          <Globe className="w-3 h-3 text-gray-400" />
                          <span>{log.ipAddress}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5 truncate">
                          <Monitor className="w-3 h-3 text-gray-400 shrink-0" />
                          <span className="truncate">{log.deviceInfo}</span>
                        </div>
                      </td>

                      <td className="p-4 text-right font-mono text-[11px] text-gray-500">
                        {log.createdAt}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
