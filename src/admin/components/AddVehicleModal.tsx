import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AdminCity } from '../adminTypes';
import { ADMIN_CITIES } from '../adminData';

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddVehicle: (payload: {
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
    launchPoolNow: boolean;
  }) => void;
}

export const AddVehicleModal: React.FC<AddVehicleModalProps> = ({
  isOpen,
  onClose,
  onAddVehicle,
}) => {
  const [brand, setBrand] = useState('Mahindra');
  const [model, setModel] = useState('Mahindra BE 6');
  const [variant, setVariant] = useState('Pack Three 79 kWh');
  const [category, setCategory] = useState<
    'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan'
  >('EV');
  const [fuel, setFuel] = useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'>('Electric');
  const [city, setCity] = useState<AdminCity>('Bengaluru');
  const [exShowroom, setExShowroom] = useState(2690000);
  const [standardOnRoad, setStandardOnRoad] = useState(2845000);
  const [targetPoolDiscount, setTargetPoolDiscount] = useState(145000);
  const [poolTargetSize, setPoolTargetSize] = useState(15);
  const [launchPoolNow, setLaunchPoolNow] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand.trim() || !model.trim() || !variant.trim()) return;
    onAddVehicle({
      brand: brand.trim(),
      model: model.trim(),
      variant: variant.trim(),
      category,
      fuel,
      city,
      exShowroom,
      standardOnRoad,
      targetPoolDiscount,
      poolTargetSize,
      launchPoolNow,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-vehicle-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_12px_32px_-4px_rgba(11,25,44,0.2)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 id="add-vehicle-title" className="text-base font-extrabold text-[#0B192C]">
              Add New Vehicle &amp; Launch City Pool
            </h2>
            <p className="text-xs text-[#64748B]">
              Register a new model into the catalog and configure initial city-wise pricing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Brand / OEM</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Vehicle Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Variant</label>
              <input
                type="text"
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Segment</label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan'
                  )
                }
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                <option value="SUV">SUV</option>
                <option value="Compact SUV">Compact SUV</option>
                <option value="EV">EV</option>
                <option value="Sedan">Sedan</option>
                <option value="Two-Wheeler">Two-Wheeler</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Powertrain</label>
              <select
                value={fuel}
                onChange={(e) =>
                  setFuel(e.target.value as 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid')
                }
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">Primary Launch City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as AdminCity)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {ADMIN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                Pool Target Buyers
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={poolTargetSize}
                onChange={(e) => setPoolTargetSize(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                Ex-Showroom (₹)
              </label>
              <input
                type="number"
                min={50000}
                step={5000}
                value={exShowroom}
                onChange={(e) => setExShowroom(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-semibold tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                Market On-Road (₹)
              </label>
              <input
                type="number"
                min={50000}
                step={5000}
                value={standardOnRoad}
                onChange={(e) => setStandardOnRoad(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-semibold tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                Target Rebate (₹)
              </label>
              <input
                type="number"
                min={5000}
                step={1000}
                value={targetPoolDiscount}
                onChange={(e) => setTargetPoolDiscount(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm font-semibold text-[#059669] tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={launchPoolNow}
              onChange={(e) => setLaunchPoolNow(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0B192C]"
            />
            Immediately open active buyer pool in {city} (₹5,000 slot deposits enabled)
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 text-sm font-semibold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] h-11 text-sm font-bold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] cursor-pointer"
            >
              Save Vehicle to Catalog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
