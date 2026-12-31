import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { AdminCity } from '../adminTypes';
import { ADMIN_CITIES, formatAdminINR } from '../adminData';

export interface ParsedCatalogCsvRow {
  rowNum: number;
  brand: string;
  model: string;
  variant: string;
  category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  city: AdminCity;
  exShowroom: number;
  standardOnRoad: number;
  targetPoolDiscount: number;
  poolTargetSize: number;
  valid: boolean;
  error?: string;
}

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportRows: (rows: ParsedCatalogCsvRow[]) => void;
}

const VALID_CATEGORIES = ['SUV', 'Compact SUV', 'Two-Wheeler', 'EV', 'Sedan'];
const VALID_FUELS = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCatalogCsv(text: string): ParsedCatalogCsvRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  return lines.slice(1).map((line, idx) => {
    const cols = parseCsvLine(line);
    const [
      brand = '',
      model = '',
      variant = '',
      categoryRaw = 'SUV',
      fuelRaw = 'Petrol',
      cityRaw = 'Hyderabad',
      exRaw = '0',
      onRoadRaw = '0',
      discRaw = '0',
      targetRaw = '20',
    ] = cols;

    const exShowroom = Number(exRaw.replace(/[^0-9.]/g, ''));
    const standardOnRoad = Number(onRoadRaw.replace(/[^0-9.]/g, ''));
    const targetPoolDiscount = Number(discRaw.replace(/[^0-9.]/g, ''));
    const poolTargetSize = Math.max(5, Number(targetRaw.replace(/[^0-9]/g, '')) || 20);

    const category = (
      VALID_CATEGORIES.includes(categoryRaw) ? categoryRaw : 'SUV'
    ) as ParsedCatalogCsvRow['category'];
    const fuel = (VALID_FUELS.includes(fuelRaw) ? fuelRaw : 'Petrol') as ParsedCatalogCsvRow['fuel'];
    const city = (
      ADMIN_CITIES.includes(cityRaw as AdminCity) ? cityRaw : 'Hyderabad'
    ) as AdminCity;

    let error: string | undefined;
    if (!brand || !model || !variant) {
      error = 'Missing brand, model, or variant';
    } else if (!(exShowroom > 0) || !(standardOnRoad > 0)) {
      error = 'Invalid price numbers';
    } else if (!ADMIN_CITIES.includes(cityRaw as AdminCity)) {
      error = `Unknown city "${cityRaw}"`;
    }

    return {
      rowNum: idx + 2,
      brand,
      model,
      variant,
      category,
      fuel,
      city,
      exShowroom,
      standardOnRoad,
      targetPoolDiscount: Math.max(0, targetPoolDiscount),
      poolTargetSize,
      valid: !error,
      error,
    };
  });
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  onImportRows,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [rows, setRows] = useState<ParsedCatalogCsvRow[]>([]);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    const csv = [
      'brand,model,variant,category,fuel,city,exShowroom,standardOnRoad,targetPoolDiscount,poolTargetSize',
      'Kia,Seltos,HTX IVT,Compact SUV,Petrol,Hyderabad,1699000,1985000,105000,20',
      'Mahindra,BE 6,Pack Three 79kWh,EV,Electric,Bengaluru,2690000,2850000,145000,15',
      'Skoda,Kylaq,Prestige AT,Compact SUV,Petrol,Pune,1440000,1695000,82000,20',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bharat-autopool-catalog-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRows(parseCatalogCsv(content));
    };
    reader.readAsText(file);
  };

  const handleLoadSampleRows = () => {
    setFileName('sample-city-pricing-update.csv');
    const sample = [
      'brand,model,variant,category,fuel,city,exShowroom,standardOnRoad,targetPoolDiscount,poolTargetSize',
      'Kia,Seltos,HTX IVT,Compact SUV,Petrol,Hyderabad,1699000,1985000,105000,20',
      'Mahindra,BE 6,Pack Three 79kWh,EV,Electric,Bengaluru,2690000,2850000,145000,15',
      'Hyundai,Creta,SX (O) Turbo DCT,Compact SUV,Petrol,Hyderabad,2015000,2310000,128000,20',
    ].join('\n');
    setRows(parseCatalogCsv(sample));
  };

  const validRows = rows.filter((r) => r.valid);

  const handleCommit = () => {
    if (validRows.length === 0) return;
    onImportRows(validRows);
    setRows([]);
    setFileName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-import-title"
    >
      <div className="w-full max-w-3xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#0B192C] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#059669]/25 border border-[#10B981]/40 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 text-[#82F5C1]" />
            </div>
            <div>
              <h2 id="csv-import-title" className="text-base font-extrabold">
                Bulk CSV Import — Catalog &amp; City Prices
              </h2>
              <p className="text-[11px] text-slate-300">
                Upload a CSV to add new vehicles or batch-update city on-road pricing and target rebates.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV import modal"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs text-[#44474C]">
              <div className="font-bold text-[#0B192C]">Step 1: Prepare your CSV file</div>
              <div className="mt-0.5">
                Columns: brand, model, variant, category, fuel, city, exShowroom, standardOnRoad, targetPoolDiscount, poolTargetSize
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="h-9 px-3 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-xs font-bold text-[#0B192C] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Template CSV
              </button>
              <button
                type="button"
                onClick={handleLoadSampleRows}
                className="h-9 px-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#059669] hover:bg-[#D1FAE5] cursor-pointer"
              >
                Load Sample
              </button>
            </div>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#CBD5E1] hover:border-[#059669] rounded-xl p-6 text-center cursor-pointer transition-colors bg-white"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="w-6 h-6 text-[#64748B] mx-auto mb-2" />
            <div className="text-xs font-bold text-[#0B192C]">
              {fileName ? `Loaded: ${fileName}` : 'Click to upload a .csv file'}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              Rows are validated client-side before committing to catalog &amp; audit log.
            </div>
          </div>

          {rows.length > 0 && (
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="font-bold text-[#0B192C]">
                  Preview ({rows.length} rows parsed)
                </span>
                <span className="font-semibold text-[#059669] tabular-nums">
                  {validRows.length} valid · {rows.length - validRows.length} invalid
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white border-b border-[#E2E8F0] text-[10px] uppercase tracking-wider text-[#64748B]">
                      <th className="py-2 px-3">Row</th>
                      <th className="py-2 px-3">Vehicle</th>
                      <th className="py-2 px-3">City</th>
                      <th className="py-2 px-3 text-right">Ex-Showroom</th>
                      <th className="py-2 px-3 text-right">On-Road</th>
                      <th className="py-2 px-3 text-right">Target Disc</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                    {rows.map((r) => (
                      <tr key={r.rowNum} className={r.valid ? '' : 'bg-red-50/60'}>
                        <td className="py-2 px-3 text-[#64748B]">#{r.rowNum}</td>
                        <td className="py-2 px-3 font-semibold text-[#0B192C]">
                          {r.brand} {r.model}
                          <div className="text-[10px] font-normal text-[#64748B]">
                            {r.variant} · {r.fuel}
                          </div>
                        </td>
                        <td className="py-2 px-3">{r.city}</td>
                        <td className="py-2 px-3 text-right">{formatAdminINR(r.exShowroom)}</td>
                        <td className="py-2 px-3 text-right font-bold">
                          {formatAdminINR(r.standardOnRoad)}
                        </td>
                        <td className="py-2 px-3 text-right text-[#059669] font-bold">
                          -{formatAdminINR(r.targetPoolDiscount)}
                        </td>
                        <td className="py-2 px-3">
                          {r.valid ? (
                            <span className="inline-flex items-center gap-1 text-[#059669] font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#BA1A1A] font-bold">
                              <AlertCircle className="w-3.5 h-3.5" />
                              {r.error}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg text-xs font-semibold text-[#44474C] border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={validRows.length === 0}
              onClick={handleCommit}
              className="h-9 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import {validRows.length} Valid Row{validRows.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
