'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Camera,
  ScanBarcode,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Search,
  Eye,
  History,
  Keyboard,
  Globe,
  ShieldAlert,
} from 'lucide-react';
import { usePharmacy } from '@/lib/context/PharmacyContext';
import { Medicine } from '@/types/pharmacy';
import { formatCurrency } from '@/lib/utils/formatters';
import Link from 'next/link';
import { Html5Qrcode } from 'html5-qrcode';

interface OnlineDrugInfo {
  brandName?: string;
  genericName?: string;
  manufacturer?: string;
}

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAddMedicineWithBarcode: (barcode: string, prefilledData?: OnlineDrugInfo) => void;
  onOpenStockAdjustment?: (medicine: Medicine) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onOpenAddMedicineWithBarcode,
  onOpenStockAdjustment,
}) => {
  const { getMedicineByBarcode, settings, language, t } = usePharmacy();

  const [scannedBarcode, setScannedBarcode] = useState('');
  const [existingMedicine, setExistingMedicine] = useState<Medicine | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineInfo, setOnlineInfo] = useState<OnlineDrugInfo | null>(null);
  const [searched, setSearched] = useState(false);

  // Camera Permission & Html5Qrcode State
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScannerActive, setIsScannerActive] = useState(false);

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Comprehensive scanner resource cleanup (iOS Safari Compatible)
  const cleanupScanner = useCallback(async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
        html5QrcodeRef.current.clear();
      } catch {
        // Teardown cleanup
      }
      html5QrcodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      } catch {
        // Track stop cleanup
      }
      mediaStreamRef.current = null;
    }
    setIsScannerActive(false);
  }, []);

  // Complete state reset and close handler
  const handleClose = useCallback(async () => {
    await cleanupScanner();
    setScannedBarcode('');
    setExistingMedicine(null);
    setShowManualInput(false);
    setIsSearchingOnline(false);
    setOnlineInfo(null);
    setSearched(false);
    setCameraPermissionGranted(null);
    setCameraError(null);
    onClose();
  }, [cleanupScanner, onClose]);

  // Handle Escape Key Listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  // Initialize camera & Html5Qrcode ONLY when modal opens
  useEffect(() => {
    if (!isOpen) {
      cleanupScanner();
      return;
    }

    startCameraScanner();

    return () => {
      cleanupScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // iPhone Safari Optimized Camera Scanner Launcher
  const startCameraScanner = async () => {
    setCameraError(null);
    setCameraPermissionGranted(null);

    // 0. Check Secure Context (HTTPS or localhost requirement for iPhone Safari)
    if (typeof window !== 'undefined') {
      const isLocalhost =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '[::1]';
      const isHttps = window.location.protocol === 'https:';

      if (!isHttps && !isLocalhost) {
        setCameraError(
          language === 'ar'
            ? 'يتطلب متصفح iPhone Safari اتصالاً آمناً (HTTPS) لاستخدام الكاميرا.'
            : 'iPhone Safari requires an HTTPS secure connection to access the camera.'
        );
        setCameraPermissionGranted(false);
        return;
      }
    }

    try {
      // 1. getUserMedia with iOS Safari fallbacks (Rear environment camera preferred)
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
      } catch {
        // Fallback constraint if environment exact/ideal fails
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      mediaStreamRef.current = stream;
      setCameraPermissionGranted(true);

      // 2. Enumerate cameras with iOS Safari label inspection
      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        setCameraError(
          language === 'ar'
            ? 'لم يتم العثور على أجهزة كاميرا متصلة.'
            : 'No camera devices detected on this device.'
        );
        return;
      }

      let selectedCameraId = devices[0].id;
      const backCamera = devices.find(
        (device) =>
          device.label.toLowerCase().includes('back') ||
          device.label.toLowerCase().includes('rear') ||
          device.label.toLowerCase().includes('environment') ||
          device.label.toLowerCase().includes('خلفية')
      );
      if (backCamera) {
        selectedCameraId = backCamera.id;
      }

      const qrElement = document.getElementById('barcode-reader-viewport');
      if (!qrElement) return;

      const html5Qrcode = new Html5Qrcode('barcode-reader-viewport');
      html5QrcodeRef.current = html5Qrcode;

      await html5Qrcode.start(
        selectedCameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 120 },
        },
        (decodedText) => {
          handleLookupBarcode(decodedText);
        },
        () => {
          // Ignore non-fatal frame scan errors
        }
      );

      // 3. Fix inline playback attributes on video element for Safari WebKit
      setTimeout(() => {
        const videoElement = qrElement.querySelector('video');
        if (videoElement) {
          videoElement.setAttribute('playsinline', 'true');
          videoElement.setAttribute('webkit-playsinline', 'true');
          videoElement.muted = true;
          videoElement.play().catch(() => {});
        }
      }, 100);

      setIsScannerActive(true);
    } catch (err: unknown) {
      setCameraPermissionGranted(false);
      const errName = err instanceof Error ? err.name : '';
      let msg = language === 'ar' ? 'فشل في تشغيل الكاميرا' : 'Failed to start camera';

      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        msg =
          language === 'ar'
            ? 'تم رفض الوصول للكاميرا في متصفح Safari. يرجى تفعيل السماح بالكاميرا من إعدادات الموقع أو iPhone.'
            : 'Camera access denied in Safari. Please grant camera permission in iPhone/Safari settings.';
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        msg =
          language === 'ar'
            ? 'الكاميرا مستخدمة حالياً من قبل تطبيق آخر في iPhone.'
            : 'The camera is currently being used by another app on your iPhone.';
      } else if (errName === 'SecurityError') {
        msg =
          language === 'ar'
            ? 'يتطلب متصفح Safari بروتوكول HTTPS لاستخدام الكاميرا.'
            : 'Safari requires HTTPS connection to activate camera.';
      }

      setCameraError(msg);
    }
  };

  const handleLookupBarcode = async (barcodeToSearch: string) => {
    const trimmed = barcodeToSearch.trim();
    if (!trimmed) return;

    setScannedBarcode(trimmed);
    setSearched(true);

    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop();
        setIsScannerActive(false);
      } catch {
        // Ignore stop error
      }
    }

    const med = getMedicineByBarcode(trimmed);
    if (med) {
      setExistingMedicine(med);
      setOnlineInfo(null);
      return;
    }

    setExistingMedicine(null);

    setIsSearchingOnline(true);
    try {
      const res = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.upc:${trimmed}&limit=1`);
      if (res.ok) {
        const data = await res.json();
        const item = data?.results?.[0]?.openfda;
        if (item) {
          setOnlineInfo({
            brandName: item.brand_name?.[0] || '',
            genericName: item.generic_name?.[0] || item.substance_name?.[0] || '',
            manufacturer: item.manufacturer_name?.[0] || '',
          });
        }
      } else {
        setOnlineInfo(null);
      }
    } catch {
      setOnlineInfo(null);
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const handleCreateNewWithBarcode = async () => {
    await handleClose();
    onOpenAddMedicineWithBarcode(scannedBarcode, onlineInfo || undefined);
  };

  if (!isOpen) return null;

  return (
    /* Backdrop Overlay - Clicking outside closes modal */
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in cursor-pointer"
    >
      {/* Modal Dialog Content Container - Stopping Propagation */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col max-h-[92vh] relative z-50 cursor-default"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-emerald-50/60 dark:bg-emerald-950/30 relative z-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <ScanBarcode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-gray-900 dark:text-white">
                {language === 'ar' ? 'مسح الباركود للكاميرا' : 'Barcode Scanner'}
              </h2>
              <p className="text-xs text-gray-500">
                {language === 'ar' ? 'وجّه الكاميرا نحو باركود الدواء أو أدخله يدوياً' : 'Scan medication barcode or enter number manually'}
              </p>
            </div>
          </div>

          {/* Close Button X */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleClose();
            }}
            aria-label="Close Scanner"
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors pointer-events-auto relative z-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Camera Viewport & Feed */}
          <div className="relative aspect-video rounded-2xl bg-gray-900 overflow-hidden flex flex-col items-center justify-center border-2 border-dashed border-emerald-500/50">
            {/* HTML5 QR Code Container Target */}
            <div id="barcode-reader-viewport" className="w-full h-full object-cover" />

            {/* Overlaid Viewfinder Overlay Graphics if error or inactive */}
            {(!isScannerActive || cameraError) && (
              <div className="absolute inset-0 bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
                {cameraError ? (
                  <div className="space-y-2">
                    <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
                    <p className="text-xs text-amber-300 font-semibold max-w-xs">{cameraError}</p>
                    <button
                      type="button"
                      onClick={startCameraScanner}
                      className="px-3 py-1.5 bg-emerald-600 text-white font-semibold rounded-xl text-xs shadow-sm"
                    >
                      {language === 'ar' ? 'إعادة محاولة الاتصال بالكاميرا' : 'Retry Camera Access'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Camera className="w-8 h-8 text-emerald-400/60 mx-auto" />
                    <p className="text-xs text-gray-300 font-medium">
                      {cameraPermissionGranted === null
                        ? language === 'ar'
                          ? 'جاري طلب إذن الكاميرا...'
                          : 'Requesting camera permission...'
                        : language === 'ar'
                        ? 'الكاميرا جاهزة'
                        : 'Camera ready'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Quick Demo Scan Buttons */}
            <div className="absolute bottom-2 start-2 end-2 flex items-center justify-center gap-1.5 z-20">
              <button
                type="button"
                onClick={() => handleLookupBarcode('5000223451123')}
                className="px-2 py-1 text-[10px] bg-white/20 backdrop-blur-md text-white rounded-lg hover:bg-white/30"
              >
                Panadol
              </button>
              <button
                type="button"
                onClick={() => handleLookupBarcode('5000223998811')}
                className="px-2 py-1 text-[10px] bg-white/20 backdrop-blur-md text-white rounded-lg hover:bg-white/30"
              >
                Amoxil
              </button>
              <button
                type="button"
                onClick={() => handleLookupBarcode('7321400123981')}
                className="px-2 py-1 text-[10px] bg-white/20 backdrop-blur-md text-white rounded-lg hover:bg-white/30"
              >
                Losec
              </button>
              <button
                type="button"
                onClick={() => handleLookupBarcode('8901122334455')}
                className="px-2 py-1 text-[10px] bg-rose-500/80 backdrop-blur-md text-white rounded-lg hover:bg-rose-600 font-bold"
              >
                {language === 'ar' ? 'باركود جديد' : 'New Barcode'}
              </button>
            </div>
          </div>

          {/* Manual Entry Button */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowManualInput(!showManualInput)}
              className="px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-semibold text-xs flex items-center gap-1.5"
            >
              <Keyboard className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ar' ? 'إدخال الباركود يدوياً' : 'Enter Barcode Manually'}</span>
            </button>
          </div>

          {/* Manual Input Field */}
          {showManualInput && (
            <div className="space-y-1.5 animate-fade-in">
              <label className="font-semibold text-gray-700 dark:text-gray-300">
                {language === 'ar' ? 'رقم الباركود' : 'Barcode Number'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. 5000223451123"
                  value={scannedBarcode}
                  onChange={(e) => setScannedBarcode(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-mono text-gray-900 dark:text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleLookupBarcode(scannedBarcode)}
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-xl flex items-center gap-1"
                >
                  <Search className="w-4 h-4" />
                  <span>{language === 'ar' ? 'بحث' : 'Search'}</span>
                </button>
              </div>
            </div>
          )}

          {/* RESULTS DIALOG */}
          {searched && (
            <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
              {/* CASE 1: Medicine ALREADY EXISTS locally */}
              {existingMedicine ? (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-3">
                  <div className="flex items-start gap-3 text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm">
                        {language === 'ar' ? 'هذا الدواء موجود بالفعل في النظام' : 'This medicine already exists.'}
                      </h4>
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                        {existingMedicine.brandName} ({existingMedicine.genericName}) — Barcode: {existingMedicine.barcode}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-amber-200/60 dark:border-amber-900/60 flex items-center justify-between text-xs font-semibold">
                    <div>
                      <span className="text-gray-400 text-[10px]">{t('currentStock')}</span>
                      <p className="text-gray-900 dark:text-white font-bold">{existingMedicine.totalStockTablets} قرص</p>
                    </div>
                    <div className="text-end">
                      <span className="text-gray-400 text-[10px]">{t('sellingPrice')}</span>
                      <p className="text-emerald-600 font-bold">{formatCurrency(existingMedicine.prices.priceBox, settings.currency, language)}</p>
                    </div>
                  </div>

                  {/* Explicit Options: View Medicine, Update Stock, Cancel */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-3 py-1.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-white/60 font-medium"
                    >
                      {t('cancel')}
                    </button>

                    {onOpenStockAdjustment && (
                      <button
                        type="button"
                        onClick={async () => {
                          await handleClose();
                          onOpenStockAdjustment(existingMedicine);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1 shadow-sm"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'تحديث المخزون' : 'Update Stock'}</span>
                      </button>
                    )}

                    <Link
                      href={`/inventory/${existingMedicine.id}`}
                      onClick={handleClose}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 shadow-sm"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'عرض الدواء' : 'View Medicine'}</span>
                    </Link>
                  </div>
                </div>
              ) : (
                /* CASE 2: Barcode NOT found locally */
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                        {language === 'ar' ? 'بار كود جديد - غير مسجل سابقاً' : 'New Barcode Detected'}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        {language === 'ar'
                          ? `الباركود "${scannedBarcode}" غير موجود في السجل. يمكن إضافته الآن.`
                          : `Barcode "${scannedBarcode}" is not in local inventory.`}
                      </p>
                    </div>
                  </div>

                  {/* Online Lookup Info Status */}
                  {isSearchingOnline && (
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 flex items-center gap-2 text-xs">
                      <Globe className="w-4 h-4 animate-spin text-blue-600" />
                      <span>{language === 'ar' ? 'جاري البحث عن بيانات الدواء في القاعدة الدولية (OpenFDA)...' : 'Searching online FDA drug database...'}</span>
                    </div>
                  )}

                  {onlineInfo && (
                    <div className="p-3 rounded-xl bg-white dark:bg-gray-900 border border-emerald-200 text-xs space-y-1">
                      <span className="text-[10px] text-emerald-600 font-bold uppercase flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {language === 'ar' ? 'تم استيراد البيانات تلقائياً' : 'Auto-identified Online Drug'}
                      </span>
                      <p className="font-bold text-gray-900 dark:text-white">{onlineInfo.brandName}</p>
                      <p className="text-gray-500">{onlineInfo.genericName} • {onlineInfo.manufacturer}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-3.5 py-1.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 font-medium"
                    >
                      {t('cancel')}
                    </button>

                    <button
                      type="button"
                      onClick={handleCreateNewWithBarcode}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{language === 'ar' ? 'فتح نموذج إضافة الدواء' : 'Open Add Medication Form'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
