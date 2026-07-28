'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { checkDrugInteraction } from '@/lib/openfda';
import { DrugInteractionResult } from '@/types/pharmacy';
import { Stethoscope, ShieldAlert, CheckCircle2, AlertTriangle, Info, RefreshCw } from 'lucide-react';

function ClinicalCheckerForm() {
  const searchParams = useSearchParams();
  const prefilledA = searchParams.get('drugA') || '';

  const { medicines } = usePharmacy();

  const [drugA, setDrugA] = useState(prefilledA || (medicines[0]?.genericName || 'Warfarin'));
  const [drugB, setDrugB] = useState(medicines[1]?.genericName || 'Aspirin');
  const [result, setResult] = useState<DrugInteractionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRunCheck = async () => {
    if (!drugA || !drugB) return;
    setIsLoading(true);
    try {
      const res = await checkDrugInteraction(drugA, drugB);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleRunCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      {/* Drug Selection Form */}
      <div className="apple-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold text-gray-700 dark:text-gray-300">Select Primary Drug (Drug A) *</label>
            <div className="relative mt-1">
              <input
                type="text"
                placeholder="e.g. Warfarin, Amoxicillin, Ciprofloxacin..."
                value={drugA}
                onChange={(e) => setDrugA(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-semibold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[10px]">
              <span className="text-gray-400">Quick Select:</span>
              {['Warfarin', 'Amoxicillin', 'Ciprofloxacin', 'Ibuprofen', 'Omeprazole'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDrugA(name)}
                  className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-emerald-100"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold text-gray-700 dark:text-gray-300">Select Secondary Drug (Drug B) *</label>
            <div className="relative mt-1">
              <input
                type="text"
                placeholder="e.g. Aspirin, Methotrexate, Tizanidine..."
                value={drugB}
                onChange={(e) => setDrugB(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-semibold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[10px]">
              <span className="text-gray-400">Quick Select:</span>
              {['Aspirin', 'Methotrexate', 'Tizanidine', 'Lisinopril', 'Clopidogrel'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDrugB(name)}
                  className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-emerald-100"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleRunCheck}
            disabled={isLoading}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Stethoscope className="w-4 h-4" />}
            <span>Evaluate Clinical Interactions</span>
          </button>
        </div>
      </div>

      {/* Clinical Result Assessment Display */}
      {result && (
        <div className="space-y-4">
          <div
            className={`apple-card p-6 border-l-4 space-y-4 ${
              result.severity === 'Major'
                ? 'border-l-rose-500 bg-rose-50/40 dark:bg-rose-950/20'
                : result.severity === 'Moderate'
                ? 'border-l-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                : 'border-l-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shadow-md ${
                    result.severity === 'Major'
                      ? 'bg-rose-600'
                      : result.severity === 'Moderate'
                      ? 'bg-amber-600'
                      : 'bg-emerald-600'
                  }`}
                >
                  {result.severity === 'Major' ? (
                    <ShieldAlert className="w-6 h-6" />
                  ) : result.severity === 'Moderate' ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h2 className="font-bold text-base text-gray-900 dark:text-white">{result.title}</h2>
                  <p className="text-xs text-gray-500">
                    Co-Prescription Analysis:{' '}
                    <span className="font-semibold text-gray-900 dark:text-white">{result.drugA}</span> +{' '}
                    <span className="font-semibold text-gray-900 dark:text-white">{result.drugB}</span>
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  result.severity === 'Major'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200'
                    : result.severity === 'Moderate'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                }`}
              >
                Severity: {result.severity.toUpperCase()}
              </span>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-gray-200/60 dark:border-gray-800/60">
              <h4 className="font-bold text-gray-800 dark:text-gray-200">Clinical Mechanism & Description:</h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.description}</p>
            </div>

            <div className="space-y-2 text-xs p-3.5 rounded-2xl bg-white/80 dark:bg-gray-900/80 border border-gray-200 dark:border-gray-700">
              <h4 className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Info className="w-4 h-4" /> Pharmacist Advisory & Recommendation:
              </h4>
              <p className="text-gray-800 dark:text-gray-200 font-medium">{result.recommendation}</p>
            </div>

            <div className="text-[10px] text-gray-400 flex items-center justify-between pt-1">
              <span>Verified Source: {result.source}</span>
              <span>Pharmacovigilance Standards Compliant</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClinicalCheckerPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-emerald-600" />
              <span>Clinical Drug-to-Drug Interaction Checker</span>
            </h1>
            <p className="text-xs text-gray-500">
              Integrated with OpenFDA Pharmacovigilance API, RxNorm Monograph DB & DailyMed Clinical Guidance
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="p-6 text-xs text-gray-500">Loading Clinical Module...</div>}>
          <ClinicalCheckerForm />
        </Suspense>
      </div>
    </AppShell>
  );
}
