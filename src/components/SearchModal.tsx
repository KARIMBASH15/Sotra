import React, { useState, useMemo } from "react";
import { X, Search, ArrowRight } from "lucide-react";
import { Product, ColorVariant } from "../types";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onOpenProductModal: (product: Product, selectedColorIndex: number) => void;
  lang: "ar" | "en";
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  onOpenProductModal,
  lang,
}) => {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.titleAr && p.titleAr.toLowerCase().includes(q)) ||
        (p.descriptionAr && p.descriptionAr.toLowerCase().includes(q)) ||
        p.fit.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" />

      <div className="min-h-full flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-20">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 animate-scale-in text-start">
          {/* Search Input Head */}
          <div className="p-4 border-b border-neutral-200 flex items-center gap-3">
            <Search className="w-5 h-5 text-neutral-400" />
            <input
              type="search"
              autoFocus
              placeholder={lang === "ar" ? "ابحث عن أي قطعة، موديل، أو مقاس..." : "Search products, compression, tanks..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 text-sm sm:text-base font-bold text-neutral-900 placeholder-neutral-400 outline-none bg-transparent"
            />
            <button
              onClick={onClose}
              className="p-1 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Results List */}
          <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
            {query.trim() === "" ? (
              <div className="py-8 text-center text-xs text-neutral-400 space-y-2">
                <p className="font-bold text-neutral-700">
                  {lang === "ar" ? "أكثر عمليات البحث شيوعاً:" : "Popular Searches:"}
                </p>
                <div className="flex justify-center flex-wrap gap-2 pt-1">
                  {["كومبريشن", "تانك رياضي", "هودي", "شورت كارغو", "أوفرسايزد"].map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-3 py-1 bg-neutral-100 hover:bg-neutral-200 rounded-full text-neutral-700 font-bold cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-neutral-500">
                {lang === "ar" ? `لم نجد نتائج مطابقة لـ "${query}"` : `No results found for "${query}"`}
              </div>
            ) : (
              filtered.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => {
                    onOpenProductModal(prod, 0);
                    onClose();
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-neutral-50 border border-neutral-100 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={prod.colors[0]?.image}
                      alt={prod.title}
                      className="w-12 h-14 object-cover rounded-lg bg-neutral-100"
                    />
                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-neutral-950 font-brand">
                        {lang === "ar" ? prod.titleAr : prod.title}
                      </h4>
                      <p className="text-[11px] text-neutral-500">
                        {lang === "ar" ? prod.fitAr : prod.fit} • {prod.colors.length}{" "}
                        {lang === "ar" ? "ألوان" : "colors"}
                      </p>
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="text-xs sm:text-sm font-black text-neutral-950 font-brand">
                      {prod.price.toFixed(2)} LE
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
