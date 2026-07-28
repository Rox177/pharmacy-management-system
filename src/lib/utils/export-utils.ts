import { Medicine, StockMovement, AuditLogEntry } from '@/types/pharmacy';
import { formatCurrency, formatDate } from './formatters';

// CSV Export
export const exportToCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join(
      '\n'
    );

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Excel Export using XLSX
export const exportToExcel = async (filename: string, sheetName: string, headers: string[], rows: (string | number)[][]) => {
  try {
    const XLSX = await import('xlsx');
    const worksheetData = [headers, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
  } catch (err) {
    console.error('Excel export failed, falling back to CSV', err);
    exportToCSV(filename, headers, rows);
  }
};

// PDF Export using jsPDF & autoTable
export const exportMedicinesToPDF = async (medicines: Medicine[], currencySymbol = '$') => {
  try {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ApexCare Pharmacy - Inventory Master Report', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 27);
    doc.text(`Total Items: ${medicines.length}`, 14, 32);

    const headers = [['Brand Name', 'Generic Name', 'Category', 'Barcode', 'Box Price', 'Stock (Tablets)', 'Location']];
    const data = medicines.map((m) => [
      m.brandName,
      m.genericName,
      m.categoryName || 'N/A',
      m.barcode,
      formatCurrency(m.prices.priceBox, currencySymbol),
      m.totalStockTablets.toLocaleString(),
      m.storageLocation,
    ]);

    autoTable(doc, {
      startY: 38,
      head: headers,
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [5, 150, 105] }, // Emerald green
      styles: { fontSize: 8 },
    });

    doc.save(`Inventory_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (err) {
    console.error('PDF export failed', err);
  }
};

export const exportStockLedgerToPDF = async (movements: StockMovement[]) => {
  try {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ApexCare Pharmacy - Stock Audit Ledger', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 27);
    doc.text(`Total Records: ${movements.length}`, 14, 32);

    const headers = [['Date/Time', 'User', 'Medicine', 'Type', 'Change', 'Balance', 'Reason']];
    const data = movements.map((m) => [
      m.createdAt,
      m.userName,
      m.medicineName,
      m.movementType,
      `${m.quantityChanged > 0 ? '+' : ''}${m.quantityChanged} ${m.unit}`,
      m.quantityAfter,
      m.reason,
    ]);

    autoTable(doc, {
      startY: 38,
      head: headers,
      body: data,
      theme: 'striped',
      headStyles: { fillColor: [5, 150, 105] },
      styles: { fontSize: 8 },
    });

    doc.save(`Stock_Audit_Ledger_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (err) {
    console.error('PDF export failed', err);
  }
};
