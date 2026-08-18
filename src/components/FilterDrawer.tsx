import React from "react";
import { X, RotateCcw, Check } from "lucide-react";
import { FilterState } from "../types";

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onUpdateFilters: (f: FilterState) => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
  lang: "ar" | "en";
}

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];
const AVAILABLE_COLORS = [
  { name: "Black", nameAr: "أسود", hex: "#18181b" },
  { name: "White", nameAr: "أبيض", hex: "#ffffff", border: true },
  { name: "Red", nameAr: "أحمر", hex: "#b91c1c" },
  { name: "Blue", nameAr: "أزرق", hex: "#1e3a8a" },
  { name: "Green", nameAr: "أخضر", hex: "#14532d" },
  { name: "Olive", nameAr: "زيتي", hex: "#3f6212" },
  { name: "Teal", nameAr: "تركواز", hex: "#0891b2" },
  { name: "Charcoal", nameAr: "رمادي", hex: "#475569" },
];
const AVAILABLE_FITS = [
  { id: "Compression Fit", nameAr: "قصة ضغط عضلية (Compression)" },
  { id: "Oversized Fit", nameAr: "قصة واسعة أوفرسايزد" },
  { id: "Athletic Muscle Fit", nameAr: "قصة عضلية مجسمة" },
  { id: "Fitted Tank", nameAr: "تانك رياضي مجسم" },
  { id: "Tapered Cargo Fit", nameAr: "كارغو وتراك" },
];

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilters,
  onResetFilters,
  totalFilteredCount,
  lang,
}) => {
  if (!isOpen) return null;

  const toggleSize = (size: string) => {
    const exists = filters.sizes.includes(size);
    const updated = exists ? filters.sizes.filter((s) => s !== size) : [...filters.sizes, size];
    onUpdateFilters({ ...filters, sizes: updated });
  };

  const toggleColor = (colorName: string) => {
    const exists = filters.colors.includes(colorName);
    const updated = exists ? filters.colors.filter((c) => c !== colorName) : [...filters.colors, colorName];
    onUpdateFilters({ ...filters, colors: updated });
  };

  const toggleFit = (fitName: string) => {
    const exists = filters.fit.includes(fitName);
    const updated = exists ? filters.fit.filter((f) => f !== fitName) : [...filters.fit, fitName];
    onUpdateFilters({ ...filters, fit: updated });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in" />

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold uppercase tracking-wide text-neutral-900 font-brand">
                {lang === "ar" ? "الفلاتر والترتيب" : "Filter & Sort"}
              </h2>
              <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full font-bold">
                {totalFilteredCount} {lang === "ar" ? "منتج" : "items"}
              </span>
            </div>
            <button
              onClick={onClose}
              aria-label="Close filter drawer"
              className="p-1.5 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6 text-start">
            {/* Sort */}
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                {lang === "ar" ? "ترتيب حسب" : "Sort By"}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "featured", labelEn: "Featured", labelAr: "المقترح والأكثر طلباً" },
                  { id: "newest", labelEn: "New Drops", labelAr: "أحدث المنتجات" },
                  { id: "price-asc", labelEn: "Price: Low to High", labelAr: "السعر: الأقل أولاً" },
                  { id: "price-desc", labelEn: "Price: High to Low", labelAr: "السعر: الأعلى أولاً" },
                  { id: "discount", labelEn: "Biggest Discount", labelAr: "أعلى نسبة خصم" },
                ].map((sort) => (
                  <button
                    key={sort.id}
                    onClick={() => onUpdateFilters({ ...filters, sortBy: sort.id as any })}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border text-start transition-all cursor-pointer ${
                      filters.sortBy === sort.id
                        ? "bg-neutral-950 text-white border-neutral-950 shadow-xs"
                        : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    {lang === "ar" ? sort.labelAr : sort.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-neutral-100" />

            {/* Fit */}
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                {lang === "ar" ? "نوع القصة / الموديل" : "Fit & Silhouette"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_FITS.map((fit) => {
                  const isSelected = filters.fit.includes(fit.id);
                  return (
                    <button
                      key={fit.id}
                      onClick={() => toggleFit(fit.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-neutral-950 text-white border-neutral-950 shadow-xs"
                          : "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-500"
                      }`}
                    >
                      {lang === "ar" ? fit.nameAr : fit.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-neutral-100" />

            {/* Sizes */}
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                {lang === "ar" ? "المقاس" : "Size"}
              </h3>
              <div className="grid grid-cols-6 gap-1.5">
                {AVAILABLE_SIZES.map((size) => {
                  const isSelected = filters.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`py-2 text-xs font-extrabold rounded-lg border text-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "bg-white text-neutral-800 border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-neutral-100" />

            {/* Colors */}
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                {lang === "ar" ? "الألوان" : "Colors"}
              </h3>
              <div className="flex flex-wrap gap-3">
                {AVAILABLE_COLORS.map((col) => {
                  const isSelected = filters.colors.includes(col.name);
                  return (
                    <button
                      key={col.name}
                      onClick={() => toggleColor(col.name)}
                      title={lang === "ar" ? col.nameAr : col.name}
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                        isSelected ? "scale-110 ring-2 ring-neutral-950 ring-offset-2" : "hover:scale-105"
                      }`}
                      style={{
                        backgroundColor: col.hex,
                        border: col.border ? "1px solid #d1d5db" : "none",
                      }}
                    >
                      {isSelected && (
                        <Check className={`w-4 h-4 ${col.hex === "#ffffff" ? "text-black" : "text-white"}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-neutral-100" />

            {/* Price Range */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  {lang === "ar" ? "نطاق السعر الأقصى" : "Max Price"}
                </h3>
                <span className="text-xs font-extrabold text-neutral-900 font-brand">
                  {filters.maxPrice} {lang === "ar" ? "ج.م" : "LE"}
                </span>
              </div>
              <input
                type="range"
                min="300"
                max="1200"
                step="20"
                value={filters.maxPrice}
                onChange={(e) => onUpdateFilters({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-neutral-950 cursor-pointer h-1.5 bg-neutral-200 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-neutral-500 mt-1 font-brand">
                <span>300 LE</span>
                <span>1200 LE</span>
              </div>
            </div>

            <hr className="border-neutral-100" />

            {/* Toggles */}
            <div className="space-y-3">
              <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-neutral-50">
                <span className="text-xs sm:text-sm font-semibold text-neutral-800">
                  {lang === "ar" ? "العروض والتخفيضات فقط" : "Discounted items only"}
                </span>
                <input
                  type="checkbox"
                  checked={filters.onlyDiscounted}
                  onChange={(e) => onUpdateFilters({ ...filters, onlyDiscounted: e.target.checked })}
                  className="w-4 h-4 rounded text-neutral-950 accent-neutral-950 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-neutral-50">
                <span className="text-xs sm:text-sm font-semibold text-neutral-800">
                  {lang === "ar" ? "المنتجات المتوفرة بالمخزون فقط" : "In-stock only"}
                </span>
                <input
                  type="checkbox"
                  checked={filters.onlyInStock}
                  onChange={(e) => onUpdateFilters({ ...filters, onlyInStock: e.target.checked })}
                  className="w-4 h-4 rounded text-neutral-950 accent-neutral-950 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex items-center gap-3">
            <button
              onClick={onResetFilters}
              className="flex items-center justify-center gap-1.5 px-4 py-3 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "إعادة ضبط" : "Reset"}</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-neutral-950 hover:bg-black text-white rounded-xl text-sm font-extrabold tracking-wide uppercase transition-all shadow-md active:scale-[0.99] cursor-pointer font-brand"
            >
              {lang === "ar" ? `عرض النتائج (${totalFilteredCount})` : `Apply Filters (${totalFilteredCount})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
