import React, { useMemo, useState } from 'react';
import { Check, Pencil, Upload } from 'lucide-react';
import { AdminCity, VehicleCatalogItem } from '../adminTypes';
import { ADMIN_CITIES, formatAdminINR, formatAdminLakhs } from '../adminData';

interface CatalogPricesSectionProps {
  catalog: VehicleCatalogItem[];
  searchQuery: string;
  onUpdateCityPrice: (
    itemId: string,
    city: AdminCity,
    exShowroom: number,
    standardOnRoad: number,
    targetPoolDiscount: number
  ) => void;
  onTogglePoolActive: (itemId: string) => void;
  onOpenVehicleEditor: (item: VehicleCatalogItem | null) => void;
  onOpenCsvImport?: () => void;
}

export const CatalogPricesSection: React.FC<CatalogPricesSectionProps> = ({
  catalog,
  searchQuery,
  onUpdateCityPrice,
  onTogglePoolActive,
  onOpenVehicleEditor,
  onOpenCsvImport,
}) => {
  const [selectedCity, setSelectedCity] = useState<AdminCity>('Hyderabad');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEx, setEditEx] = useState<number>(0);
  const [editOnRoad, setEditOnRoad] = useState<number>(0);
  const [editDiscount, setEditDiscount] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter((item) =>
      `${item.brand} ${item.model} ${item.variant} ${item.category}`
        .toLowerCase()
        .includes(q)
    );
  }, [catalog, searchQuery]);

  const startEdit = (item: VehicleCatalogItem) => {
    const quote = item.cityPrices[selectedCity];
    setEditingId(item.id);
    setEditEx(quote.exShowroom);
    setEditOnRoad(quote.standardOnRoad);
    setEditDiscount(quote.targetPoolDiscount);
  };

  const saveEdit = (itemId: string) => {
    onUpdateCityPrice(itemId, selectedCity, editEx, editOnRoad, editDiscount);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* City Selector Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0B192C]">
            City-Wise Pricing Matrix ({selectedCity})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Update Ex-Showroom, RTO-inclusive Standard On-Road prices, and target fleet rebates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ADMIN_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setSelectedCity(city);
                setEditingId(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                selectedCity === city
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-[#F8FAFC] text-[#44474C] border border-[#E2E8F0] hover:border-[#0B192C]/40'
              }`}
            >
              {city}
            </button>
          ))}
          {onOpenCsvImport && (
            <button
              type="button"
              onClick={onOpenCsvImport}
              className="ml-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#059669] hover:bg-[#047857] text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Import CSV
            </button>
          )}
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Model &amp; Variant</th>
                <th className="py-3 px-4">Segment</th>
                <th className="py-3 px-4 text-right">Ex-Showroom ({selectedCity})</th>
                <th className="py-3 px-4 text-right">Market On-Road</th>
                <th className="py-3 px-4 text-right">Target Pool Discount</th>
                <th className="py-3 px-4">Pool Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filtered.map((item) => {
                const quote = item.cityPrices[selectedCity];
                const isEditing = editingId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-[#0B192C]">{item.model}</div>
                      <div className="text-xs text-[#64748B]">
                        {item.variant} · {item.fuel}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs font-semibold text-[#44474C]">
                      {item.category}
                      <div className="text-[11px] font-normal text-[#64748B] tabular-nums">
                        Batch: {item.poolTargetSize} units
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editEx}
                          onChange={(e) => setEditEx(Number(e.target.value))}
                          aria-label="Edit Ex-Showroom price"
                          className="w-32 h-8 px-2 text-right text-xs font-bold border border-[#0B192C] rounded bg-white"
                        />
                      ) : (
                        <span className="font-semibold text-[#0F172A]">
                          {formatAdminINR(quote.exShowroom)}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editOnRoad}
                          onChange={(e) => setEditOnRoad(Number(e.target.value))}
                          aria-label="Edit Market On-Road price"
                          className="w-32 h-8 px-2 text-right text-xs font-bold border border-[#0B192C] rounded bg-white"
                        />
                      ) : (
                        <div>
                          <div className="font-bold text-[#0B192C]">
                            {formatAdminINR(quote.standardOnRoad)}
                          </div>
                          <div className="text-[11px] text-[#64748B]">
                            {formatAdminLakhs(quote.standardOnRoad)}
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editDiscount}
                          onChange={(e) => setEditDiscount(Number(e.target.value))}
                          aria-label="Edit Target Pool Discount"
                          className="w-28 h-8 px-2 text-right text-xs font-bold border border-[#059669] rounded bg-white text-[#059669]"
                        />
                      ) : (
                        <span className="font-extrabold text-[#059669]">
                          -{formatAdminINR(quote.targetPoolDiscount)}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => onTogglePoolActive(item.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                          item.activeInPools
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.activeInPools ? 'Active in Pools' : 'Paused'}
                      </button>
                    </td>

                    <td className="py-4 px-6 text-right">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          className="px-3 py-1.5 bg-[#059669] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Save
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="px-2.5 py-1.5 bg-white text-[#0B192C] border border-[#E2E8F0] hover:border-[#0B192C] text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Quick Price
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenVehicleEditor(item)}
                            className="px-3 py-1.5 bg-[#0B192C] text-white hover:bg-[#162B47] text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            Edit Specs &amp; Pricing
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
