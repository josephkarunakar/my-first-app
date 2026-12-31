import React, { useMemo, useRef, useState } from 'react';
import {
  Bike,
  CarFront,
  ChevronRight,
  ImagePlus,
  Plus,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { AdminCity, VehicleCatalogItem } from '../adminTypes';
import { formatAdminINR, formatAdminLakhs } from '../adminData';

export type EditorCityOption =
  | 'Hyderabad - Telangana'
  | 'Bengaluru - Karnataka'
  | 'Mumbai - Maharashtra'
  | 'Delhi NCR'
  | 'Chennai - Tamil Nadu';

const CITY_OPTIONS: { label: EditorCityOption; cityKey: AdminCity; rtoHint: string }[] = [
  { label: 'Hyderabad - Telangana', cityKey: 'Hyderabad', rtoHint: 'TG-09 · 14% Road Tax' },
  { label: 'Bengaluru - Karnataka', cityKey: 'Bengaluru', rtoHint: 'KA-01 · 17% Road Tax' },
  { label: 'Mumbai - Maharashtra', cityKey: 'Mumbai', rtoHint: 'MH-01 · 13% Road Tax' },
  { label: 'Delhi NCR', cityKey: 'Delhi NCR', rtoHint: 'DL · 10% Road Tax' },
  { label: 'Chennai - Tamil Nadu', cityKey: 'Chennai', rtoHint: 'TN-01 · 15% Road Tax' },
];

const BRAND_LIST = [
  'Tata',
  'Maruti',
  'Hyundai',
  'Mahindra',
  'Royal Enfield',
  'Honda',
  'TVS',
];

interface VariantRow {
  id: string;
  tier: string;
  name: string;
  exShowroom: number;
}

interface ColorTag {
  id: string;
  name: string;
  hex: string;
}

interface UploadedPhoto {
  id: string;
  url: string;
  label: string;
  isPrimary?: boolean;
}

interface CityPriceBreakdown {
  exShowroom: number;
  stateRtoTax: number;
  insuranceAmount: number;
  fastagHandling: number;
  targetPoolSize: number;
  estimatedGroupSavings: number;
}

interface VehicleEditorSectionProps {
  initialVehicle?: VehicleCatalogItem | null;
  onBackToCatalog: () => void;
  onSaveDraft: (payload: {
    brand: string;
    model: string;
    variant: string;
    category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    poolTargetSize: number;
    cityBreakdowns: Record<AdminCity, { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }>;
  }) => void;
  onPublishToApp: (payload: {
    brand: string;
    model: string;
    variant: string;
    category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    primaryCity: AdminCity;
    poolTargetSize: number;
    cityBreakdowns: Record<AdminCity, { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }>;
  }) => void;
}

export const VehicleEditorSection: React.FC<VehicleEditorSectionProps> = ({
  initialVehicle,
  onBackToCatalog,
  onSaveDraft,
  onPublishToApp,
}) => {
  const isEditingTwoWheeler = initialVehicle?.category === 'Two-Wheeler';

  const [vehicleType, setVehicleType] = useState<'4-Wheeler' | '2-Wheeler'>(
    isEditingTwoWheeler ? '2-Wheeler' : '4-Wheeler'
  );
  const [brand, setBrand] = useState<string>(
    initialVehicle?.brand === 'Maruti Suzuki'
      ? 'Maruti'
      : initialVehicle?.brand || 'Hyundai'
  );
  const [modelName, setModelName] = useState<string>(
    initialVehicle?.model || 'Hyundai Creta'
  );

  // Uploaded Vehicle Photos
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([
    {
      id: 'ph-1',
      url: '/src/assets/images/car_creta_white_1795178279879.jpg',
      label: 'Front 3/4 Studio',
      isPrimary: true,
    },
    {
      id: 'ph-2',
      url: '/src/assets/images/car_xuv700_navy_1795178279933.jpg',
      label: 'Midnight Edition',
    },
    {
      id: 'ph-3',
      url: '/src/assets/images/car_harrier_ev_emerald_1795178280780.jpg',
      label: 'Emerald Trim',
    },
  ]);

  // Color Variant Tags
  const [colorTags, setColorTags] = useState<ColorTag[]>([
    { id: 'c1', name: 'Atlas White', hex: '#F1F5F9' },
    { id: 'c2', name: 'Abyss Black', hex: '#0F172A' },
    { id: 'c3', name: 'Emerald Oxide', hex: '#059669' },
    { id: 'c4', name: 'Titan Grey', hex: '#64748B' },
  ]);
  const [newColorName, setNewColorName] = useState('');

  // Key Specs Grid
  const [engineCapacity, setEngineCapacity] = useState(
    isEditingTwoWheeler ? '349 cc Air-Oil Cooled' : '1,497 cc MPi Petrol'
  );
  const [mileageRange, setMileageRange] = useState(
    isEditingTwoWheeler ? '35.2 km/l' : '17.7 km/l'
  );
  const [transmission, setTransmission] = useState(
    isEditingTwoWheeler ? '5-Speed Manual' : 'IVT Automatic'
  );
  const [fuelType, setFuelType] = useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'>(
    initialVehicle?.fuel || 'Petrol'
  );
  const [seatingOrWeight, setSeatingOrWeight] = useState(
    isEditingTwoWheeler ? '195 kg Kerb Weight' : '5 Seater · 1,285 kg'
  );

  // Variant Manager Table
  const [variants, setVariants] = useState<VariantRow[]>([
    { id: 'v-base', tier: 'Base', name: 'E 1.5 Petrol MT', exShowroom: 1100000 },
    { id: 'v-mid', tier: 'Mid', name: initialVehicle?.variant || 'SX 1.5 Petrol IVT', exShowroom: initialVehicle?.cityPrices.Hyderabad.exShowroom || 1549000 },
    { id: 'v-top', tier: 'Top', name: 'SX(O) Knight DCT', exShowroom: 1999000 },
  ]);
  const [newTier, setNewTier] = useState('Top+');
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantPrice, setNewVariantPrice] = useState('');

  // City-Wise On-Road Price Editor State (Right Column 40%)
  const [selectedCityOption, setSelectedCityOption] = useState<EditorCityOption>(
    'Hyderabad - Telangana'
  );

  const [cityBreakdowns, setCityBreakdowns] = useState<Record<EditorCityOption, CityPriceBreakdown>>({
    'Hyderabad - Telangana': {
      exShowroom: initialVehicle?.cityPrices.Hyderabad.exShowroom || 1549000,
      stateRtoTax: 216860,
      insuranceAmount: 64200,
      fastagHandling: 14940,
      targetPoolSize: initialVehicle?.poolTargetSize || 20,
      estimatedGroupSavings: 65000,
    },
    'Bengaluru - Karnataka': {
      exShowroom: initialVehicle?.cityPrices.Bengaluru.exShowroom || 1549000,
      stateRtoTax: 263330,
      insuranceAmount: 66500,
      fastagHandling: 16170,
      targetPoolSize: initialVehicle?.poolTargetSize || 20,
      estimatedGroupSavings: 72000,
    },
    'Mumbai - Maharashtra': {
      exShowroom: initialVehicle?.cityPrices.Mumbai.exShowroom || 1549000,
      stateRtoTax: 201370,
      insuranceAmount: 63800,
      fastagHandling: 14830,
      targetPoolSize: initialVehicle?.poolTargetSize || 20,
      estimatedGroupSavings: 68000,
    },
    'Delhi NCR': {
      exShowroom: initialVehicle?.cityPrices['Delhi NCR'].exShowroom || 1549000,
      stateRtoTax: 154900,
      insuranceAmount: 61400,
      fastagHandling: 12700,
      targetPoolSize: initialVehicle?.poolTargetSize || 20,
      estimatedGroupSavings: 60000,
    },
    'Chennai - Tamil Nadu': {
      exShowroom: initialVehicle?.cityPrices.Chennai.exShowroom || 1549000,
      stateRtoTax: 232350,
      insuranceAmount: 64900,
      fastagHandling: 14750,
      targetPoolSize: initialVehicle?.poolTargetSize || 20,
      estimatedGroupSavings: 65000,
    },
  });

  const activeCityMeta = useMemo(
    () => CITY_OPTIONS.find((c) => c.label === selectedCityOption) || CITY_OPTIONS[0],
    [selectedCityOption]
  );

  const activeBreakdown = cityBreakdowns[selectedCityOption];
  const totalStandardOnRoad =
    activeBreakdown.exShowroom +
    activeBreakdown.stateRtoTax +
    activeBreakdown.insuranceAmount +
    activeBreakdown.fastagHandling;

  const estimatedPoolOnRoad = Math.max(
    0,
    totalStandardOnRoad - activeBreakdown.estimatedGroupSavings
  );

  const updateActiveCityField = (
    field: keyof CityPriceBreakdown,
    value: number
  ) => {
    setCityBreakdowns((prev) => ({
      ...prev,
      [selectedCityOption]: {
        ...prev[selectedCityOption],
        [field]: Math.max(0, value),
      },
    }));
  };

  const handleCategorySwitch = (nextType: '4-Wheeler' | '2-Wheeler') => {
    setVehicleType(nextType);
    if (nextType === '2-Wheeler') {
      if (!['Royal Enfield', 'Honda', 'TVS'].includes(brand)) {
        setBrand('Royal Enfield');
      }
      if (modelName === 'Hyundai Creta') {
        setModelName('Royal Enfield Classic 350');
      }
      setEngineCapacity('349 cc Single-Cylinder');
      setMileageRange('35.2 km/l');
      setTransmission('5-Speed Constant Mesh');
      setSeatingOrWeight('195 kg Kerb Weight');
    } else {
      if (brand === 'Royal Enfield' || brand === 'TVS') {
        setBrand('Hyundai');
      }
      if (modelName === 'Royal Enfield Classic 350') {
        setModelName('Hyundai Creta');
      }
      setEngineCapacity('1,497 cc MPi Petrol');
      setMileageRange('17.7 km/l');
      setTransmission('IVT Automatic');
      setSeatingOrWeight('5 Seater · 1,285 kg');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: UploadedPhoto[] = Array.from(files).map((file, i) => ({
      id: `ph-up-${Date.now()}-${i}`,
      url: URL.createObjectURL(file),
      label: file.name.replace(/\.[^/.]+$/, '').slice(0, 18),
    }));
    setPhotos((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const handleAddColorTag = () => {
    const trimmed = newColorName.trim();
    if (!trimmed) return;
    setColorTags((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, name: trimmed, hex: '#1E293B' },
    ]);
    setNewColorName('');
  };

  const handleAddVariant = () => {
    const name = newVariantName.trim();
    const price = Number(newVariantPrice);
    if (!name || !price || price <= 0) return;
    setVariants((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        tier: newTier.trim() || 'Custom',
        name,
        exShowroom: price,
      },
    ]);
    setNewVariantName('');
    setNewVariantPrice('');
  };

  const buildMappedCityBreakdowns = () => {
    const mapped = {} as Record<
      AdminCity,
      { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }
    >;
    CITY_OPTIONS.forEach((c) => {
      const b = cityBreakdowns[c.label];
      mapped[c.cityKey] = {
        exShowroom: b.exShowroom,
        standardOnRoad:
          b.exShowroom + b.stateRtoTax + b.insuranceAmount + b.fastagHandling,
        targetPoolDiscount: b.estimatedGroupSavings,
      };
    });
    // Ensure Pune has a sensible fallback mapped from Mumbai/Hyderabad
    mapped['Pune'] = {
      exShowroom: cityBreakdowns['Mumbai - Maharashtra'].exShowroom,
      standardOnRoad:
        cityBreakdowns['Mumbai - Maharashtra'].exShowroom +
        cityBreakdowns['Mumbai - Maharashtra'].stateRtoTax +
        cityBreakdowns['Mumbai - Maharashtra'].insuranceAmount +
        cityBreakdowns['Mumbai - Maharashtra'].fastagHandling -
        18000,
      targetPoolDiscount:
        cityBreakdowns['Mumbai - Maharashtra'].estimatedGroupSavings,
    };
    return mapped;
  };

  const resolvedCategory: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan' =
    vehicleType === '2-Wheeler'
      ? 'Two-Wheeler'
      : fuelType === 'Electric'
      ? 'EV'
      : 'Compact SUV';

  const primaryVariantName = variants[1]?.name || variants[0]?.name || 'Standard';

  return (
    <div className="space-y-6">
      {/* 1. Top Breadcrumb & Action Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="font-semibold text-[#64748B] hover:text-[#0B192C] cursor-pointer"
          >
            Vehicle Catalog
          </button>
          <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          <span className="font-extrabold text-[#0B192C]">Add / Edit Vehicle</span>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onSaveDraft({
                brand,
                model: modelName.trim() || 'Untitled Vehicle',
                variant: primaryVariantName,
                category: resolvedCategory,
                fuel: fuelType,
                poolTargetSize: activeBreakdown.targetPoolSize,
                cityBreakdowns: buildMappedCityBreakdowns(),
              })
            }
            className="h-10 px-4 bg-white text-[#0B192C] border border-[#0B192C] text-xs md:text-sm font-bold rounded-lg hover:bg-[#F8FAFC] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() =>
              onPublishToApp({
                brand,
                model: modelName.trim() || 'Untitled Vehicle',
                variant: primaryVariantName,
                category: resolvedCategory,
                fuel: fuelType,
                primaryCity: activeCityMeta.cityKey,
                poolTargetSize: activeBreakdown.targetPoolSize,
                cityBreakdowns: buildMappedCityBreakdowns(),
              })
            }
            className="h-10 px-5 bg-[#0B192C] text-white text-xs md:text-sm font-bold rounded-lg hover:bg-[#162B47] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            Publish to App
          </button>
        </div>
      </div>

      {/* 2. Two-Column Form Layout (60% Left / 40% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6 items-start">
        {/* Left Column (60% width) — Vehicle Details & Specs Card */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-base font-extrabold text-[#0B192C]">
                Vehicle Details &amp; Technical Specs
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Configure vehicle taxonomy, media gallery, powertrain specs, and variant trims
              </p>
            </div>

            {/* Category Selector Pills: 4-Wheeler (Car) vs 2-Wheeler (Bike) */}
            <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-full self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleCategorySwitch('4-Wheeler')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  vehicleType === '4-Wheeler'
                    ? 'bg-[#0B192C] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                <CarFront className="w-3.5 h-3.5" />
                4-Wheeler (Car)
              </button>
              <button
                type="button"
                onClick={() => handleCategorySwitch('2-Wheeler')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  vehicleType === '2-Wheeler'
                    ? 'bg-[#0B192C] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                2-Wheeler (Bike)
              </button>
            </div>
          </div>

          {/* Brand Dropdown & Model Name Input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vehicle-brand-select"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Brand / Manufacturer
              </label>
              <select
                id="vehicle-brand-select"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-11 px-3.5 text-sm font-semibold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] cursor-pointer"
              >
                {BRAND_LIST.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="vehicle-model-input"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Model Name
              </label>
              <input
                id="vehicle-model-input"
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="e.g., Hyundai Creta or Tata Nexon"
                className="w-full h-11 px-3.5 text-sm font-semibold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] focus:ring-3 focus:ring-[#0B192C]/10"
              />
            </div>
          </div>

          {/* Image Upload Dropzone + Thumbnails + Color Variant Tags */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#0F172A]">
                Vehicle Media &amp; Color Variants
              </label>
              <span className="text-[11px] text-[#64748B] tabular-nums">
                {photos.length} Studio Angles Uploaded
              </span>
            </div>

            <div className="border border-dashed border-[#CBD5E1] bg-[#F8FAFC] rounded-xl p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0B192C]">
                      Drop high-res studio PNG/JPG renders or browse files
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Recommended 4:3 aspect ratio · Neutral slate/white background
                    </div>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-3.5 bg-white text-[#0B192C] border border-[#E2E8F0] hover:border-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  Upload Photos
                </button>
              </div>

              {/* Thumbnails Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className={`relative rounded-lg overflow-hidden border bg-white ${
                      photo.isPrimary ? 'border-[#0B192C] ring-1 ring-[#0B192C]' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#F1F5F9]">
                      <img
                        src={photo.url}
                        alt={photo.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2 py-1.5 flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-semibold text-[#0F172A] truncate">
                        {photo.isPrimary ? 'Cover · ' : ''}
                        {photo.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                        }
                        aria-label={`Remove ${photo.label}`}
                        className="text-[#64748B] hover:text-[#BA1A1A] cursor-pointer shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Color Variant Tags */}
              <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
                <div className="text-[11px] font-bold text-[#64748B]">
                  Color Variant Tags
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {colorTags.map((tag) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-full text-xs font-semibold text-[#0F172A]"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-[#CBD5E1]"
                        style={{ backgroundColor: tag.hex }}
                      />
                      <span>{tag.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setColorTags((prev) => prev.filter((c) => c.id !== tag.id))
                        }
                        aria-label={`Remove color ${tag.name}`}
                        className="text-[#94A3B8] hover:text-[#0B192C] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}

                  <div className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddColorTag();
                        }
                      }}
                      placeholder="+ Color tag"
                      aria-label="New color variant tag"
                      className="h-7 w-28 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-full focus:outline-none focus:border-[#0B192C]"
                    />
                    <button
                      type="button"
                      onClick={handleAddColorTag}
                      className="h-7 px-2.5 bg-[#0B192C] text-white text-[11px] font-bold rounded-full cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Specs Input Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#0F172A]">Key Technical Specifications</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  Engine / Battery Capacity
                </label>
                <input
                  type="text"
                  value={engineCapacity}
                  onChange={(e) => setEngineCapacity(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  Mileage / Range
                </label>
                <input
                  type="text"
                  value={mileageRange}
                  onChange={(e) => setMileageRange(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  Transmission
                </label>
                <input
                  type="text"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  Fuel Type
                </label>
                <select
                  value={fuelType}
                  onChange={(e) =>
                    setFuelType(
                      e.target.value as 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'
                    )
                  }
                  className="w-full h-10 px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C] cursor-pointer"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                  {vehicleType === '4-Wheeler' ? 'Seating / Kerb Weight' : 'Kerb Weight / Seat Height'}
                </label>
                <input
                  type="text"
                  value={seatingOrWeight}
                  onChange={(e) => setSeatingOrWeight(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>
            </div>
          </div>

          {/* Variant Manager Table */}
          <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-[#0F172A]">
                  Variant Manager (Base, Mid, Top Trims)
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Add or edit trim levels and base Ex-Showroom prices
                </p>
              </div>
              <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                {variants.length} Variants
              </span>
            </div>

            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                    <th className="py-2.5 px-3">Tier</th>
                    <th className="py-2.5 px-3">Variant Name</th>
                    <th className="py-2.5 px-3 text-right">Base Ex-Showroom (₹)</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {variants.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F8FAFC]/70">
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0B192C] font-bold text-[11px]">
                          {v.tier}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={v.name}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row) =>
                                row.id === v.id ? { ...row, name: e.target.value } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-xs font-semibold text-[#0F172A] bg-transparent border border-transparent hover:border-[#E2E8F0] focus:border-[#0B192C] focus:bg-white rounded"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <input
                          type="number"
                          value={v.exShowroom}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row) =>
                                row.id === v.id
                                  ? { ...row, exShowroom: Math.max(0, Number(e.target.value)) }
                                  : row
                              )
                            )
                          }
                          className="w-32 h-8 px-2 text-right text-xs font-bold text-[#0B192C] tabular-nums bg-transparent border border-transparent hover:border-[#E2E8F0] focus:border-[#0B192C] focus:bg-white rounded"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setVariants((prev) =>
                              prev.length > 1 ? prev.filter((row) => row.id !== v.id) : prev
                            )
                          }
                          aria-label={`Delete variant ${v.name}`}
                          className="p-1.5 text-[#94A3B8] hover:text-[#BA1A1A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Inline Add Variant Row */}
              <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] p-2.5 flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="text"
                  value={newTier}
                  onChange={(e) => setNewTier(e.target.value)}
                  placeholder="Tier"
                  aria-label="New variant tier"
                  className="w-20 h-9 px-2.5 text-xs font-semibold bg-white border border-[#E2E8F0] rounded-lg"
                />
                <input
                  type="text"
                  value={newVariantName}
                  onChange={(e) => setNewVariantName(e.target.value)}
                  placeholder="Variant name (e.g., SX(O) Diesel AT)"
                  aria-label="New variant name"
                  className="flex-1 min-w-[150px] h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-lg"
                />
                <input
                  type="number"
                  value={newVariantPrice}
                  onChange={(e) => setNewVariantPrice(e.target.value)}
                  placeholder="Ex-Showroom ₹"
                  aria-label="New variant ex-showroom price"
                  className="w-36 h-9 px-2.5 text-xs font-semibold tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="h-9 px-3 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Variant
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column (40% width) — City-Wise On-Road Price Editor Card */}
        <aside className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6 lg:sticky lg:top-24">
          <div className="pb-4 border-b border-[#E2E8F0]">
            <h2 className="text-base font-extrabold text-[#0B192C]">
              City-Wise On-Road Price Editor
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Configure state RTO taxes, insurance, and pool discount slabs per city
            </p>
          </div>

          {/* City Selector Dropdown */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="city-price-selector"
                className="text-xs font-bold text-[#0F172A]"
              >
                Select Registration City &amp; State
              </label>
              <span className="text-[11px] font-semibold text-[#059669]">
                {activeCityMeta.rtoHint}
              </span>
            </div>
            <select
              id="city-price-selector"
              value={selectedCityOption}
              onChange={(e) => setSelectedCityOption(e.target.value as EditorCityOption)}
              className="w-full h-11 px-3.5 text-sm font-bold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C] cursor-pointer"
            >
              {CITY_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Editable Currency Input Fields in ₹ */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="city-ex-showroom"
                className="block text-xs font-semibold text-[#44474C] mb-1.5"
              >
                Ex-Showroom Price
              </label>
              <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C] focus-within:ring-3 focus-within:ring-[#0B192C]/10">
                <span className="px-3.5 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0] bg-[#F8FAFC] h-full flex items-center">
                  ₹
                </span>
                <input
                  id="city-ex-showroom"
                  type="number"
                  step={1000}
                  value={activeBreakdown.exShowroom}
                  onChange={(e) => updateActiveCityField('exShowroom', Number(e.target.value))}
                  className="w-full px-3.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="city-rto-tax"
                className="block text-xs font-semibold text-[#44474C] mb-1.5"
              >
                State RTO &amp; Road Tax
              </label>
              <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C] focus-within:ring-3 focus-within:ring-[#0B192C]/10">
                <span className="px-3.5 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0] bg-[#F8FAFC] h-full flex items-center">
                  ₹
                </span>
                <input
                  id="city-rto-tax"
                  type="number"
                  step={500}
                  value={activeBreakdown.stateRtoTax}
                  onChange={(e) => updateActiveCityField('stateRtoTax', Number(e.target.value))}
                  className="w-full px-3.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="city-insurance"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Insurance Amount
                </label>
                <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C]">
                  <span className="px-3 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0] bg-[#F8FAFC] h-full flex items-center">
                    ₹
                  </span>
                  <input
                    id="city-insurance"
                    type="number"
                    step={500}
                    value={activeBreakdown.insuranceAmount}
                    onChange={(e) =>
                      updateActiveCityField('insuranceAmount', Number(e.target.value))
                    }
                    className="w-full px-3 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="city-fastag"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Fastag / Handling Charges
                </label>
                <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C]">
                  <span className="px-3 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0] bg-[#F8FAFC] h-full flex items-center">
                    ₹
                  </span>
                  <input
                    id="city-fastag"
                    type="number"
                    step={500}
                    value={activeBreakdown.fastagHandling}
                    onChange={(e) =>
                      updateActiveCityField('fastagHandling', Number(e.target.value))
                    }
                    className="w-full px-3 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Auto-Calculated Total Standard On-Road Price */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between gap-4 tabular-nums">
              <div>
                <div className="text-xs font-bold text-[#0B192C]">
                  Total Standard On-Road Price
                </div>
                <div className="text-[11px] text-[#64748B]">
                  {activeCityMeta.cityKey} Auto-Calculated Sum
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-[#0B192C]">
                  {formatAdminINR(totalStandardOnRoad)}
                </div>
                <div className="text-[11px] font-semibold text-[#64748B]">
                  {formatAdminLakhs(totalStandardOnRoad)}
                </div>
              </div>
            </div>
          </div>

          {/* Target Group Discount Section */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
            <div className="text-xs font-extrabold text-[#0B192C]">
              Target Group Discount &amp; Pool Cohort
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="target-pool-size"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Target Pool Size (Buyers)
                </label>
                <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C]">
                  <input
                    id="target-pool-size"
                    type="number"
                    min={5}
                    max={100}
                    value={activeBreakdown.targetPoolSize}
                    onChange={(e) =>
                      updateActiveCityField('targetPoolSize', Number(e.target.value))
                    }
                    className="w-full px-3 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none"
                  />
                  <span className="px-2.5 text-xs font-semibold text-[#64748B] border-l border-[#E2E8F0] bg-[#F8FAFC] h-full flex items-center">
                    Buyers
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="estimated-group-savings"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Estimated Group Savings
                </label>
                <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#059669]">
                  <span className="px-3 text-sm font-bold text-[#059669] border-r border-[#E2E8F0] bg-[#ECFDF5] h-full flex items-center">
                    ₹
                  </span>
                  <input
                    id="estimated-group-savings"
                    type="number"
                    step={1000}
                    value={activeBreakdown.estimatedGroupSavings}
                    onChange={(e) =>
                      updateActiveCityField('estimatedGroupSavings', Number(e.target.value))
                    }
                    className="w-full px-3 text-sm font-extrabold text-[#059669] tabular-nums focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Live Emerald Preview Callout */}
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4 flex items-center justify-between gap-4 tabular-nums">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#065F46]">
                    Effective Buyer Pool Target
                  </div>
                  <div className="text-[11px] text-[#047857]">
                    {activeBreakdown.targetPoolSize} Buyers · Save{' '}
                    {formatAdminINR(activeBreakdown.estimatedGroupSavings)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-extrabold text-[#059669]">
                  {formatAdminINR(estimatedPoolOnRoad)}
                </div>
                <div className="text-[11px] font-semibold text-[#047857]">
                  Est. Pool On-Road
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
