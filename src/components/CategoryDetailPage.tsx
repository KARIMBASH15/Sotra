import React, { useState, useMemo } from "react";
import { ArrowRight, ArrowLeft, ArrowUpDown, LayoutList, Grid2X2, Grid3X3 } from "lucide-react";
import { Category, Product, ColorVariant } from "../types";
import { ProductCard } from "./ProductCard";

interface CategoryDetailPageProps {
  category: Category;
  allCategories: Category[];
  products: Product[];
  onSelectCategory: (catId: string) => void;
  onOpenProductModal: (product: Product, selectedColorIndex: number) => void;
  onQuickAdd: (product: Product, selectedColor: ColorVariant, size: string) => void;
  onQuickOrderNow: (product: Product, selectedColor: ColorVariant, size: string) => void;
  onBackToHome: () => void;
  onOpenLightbox?: (images: string[], startIndex: number) => void;
  lang: "ar" | "en";
}

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({
  category,
  allCategories,
  products,
  onSelectCategory,
  onOpenProductModal,
  onQuickAdd,
  onQuickOrderNow,
  onBackToHome,
  onOpenLightbox,
  lang,
}) => {
  const [layoutCols, setLayoutCols] = useState(2);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "newest">("featured");
  const [selectedSize, setSelectedSize] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) => {
      if (category.id !== "all" && p.category !== category.id) return false;
      if (selectedSize !== "all" && !p.sizes.includes(selectedSize)) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      result = [...result].sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }
    return result;
  }, [products, category.id, selectedSize, inStockOnly, sortBy]);

  const allAvailableSizes = ["S", "M", "L", "XL", "XXL", "3XL"];

  return (
    <div className="min-h-screen bg-[#fafafa] pb-16 animate-fade-in text-start">
      {/* Top Header */}
      <div className="bg-white border-b border-neutral-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-800 hover:text-black transition-colors group cursor-pointer"
          >
            {lang === "ar" ? (
              <>
                <ArrowRight className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>الرئيسية / الأقسام</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>Home / Categories</span>
              </>
            )}
          </button>
          <span className="text-xs font-black uppercase text-neutral-900 tracking-wider font-brand">
            {lang === "ar" ? category.nameAr : category.name}
          </span>
        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="bg-white border-b border-neutral-200 py-2.5 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          {allCategories.map((cat) => {
            const isSelected = cat.id === category.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase whitespace-nowrap transition-all font-brand cursor-pointer ${
                  isSelected
                    ? "bg-neutral-950 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-black"
                }`}
              >
                {lang === "ar" ? cat.nameAr : cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Quick Sort Toolbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-6 pb-2">
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-neutral-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-neutral-600 me-1">
              {lang === "ar" ? "المقاس:" : "Size:"}
            </span>
            <button
              onClick={() => setSelectedSize("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedSize === "all" ? "bg-neutral-950 text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {lang === "ar" ? "الكل" : "All"}
            </button>
            {allAvailableSizes.map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedSize === sz ? "bg-neutral-950 text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 bg-neutral-100 px-2.5 py-1.5 rounded-xl border border-neutral-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-bold text-neutral-900 focus:outline-none cursor-pointer font-arabic"
              >
                <option value="featured">{lang === "ar" ? "المقترح والمميز" : "Featured"}</option>
                <option value="price-asc">{lang === "ar" ? "السعر: من الأقل للأعلى" : "Price: Low to High"}</option>
                <option value="price-desc">{lang === "ar" ? "السعر: من الأعلى للأقل" : "Price: High to Low"}</option>
                <option value="newest">{lang === "ar" ? "أحدث الإضافات" : "Newest"}</option>
              </select>
            </div>

            <div className="hidden sm:flex items-center gap-1 border border-neutral-200 p-0.5 rounded-xl bg-neutral-50">
              <button
                onClick={() => setLayoutCols(1)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  layoutCols === 1 ? "bg-white shadow-xs text-black" : "text-neutral-400 hover:text-black"
                }`}
                title="Single column"
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayoutCols(2)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  layoutCols === 2 ? "bg-white shadow-xs text-black" : "text-neutral-400 hover:text-black"
                }`}
                title="2 columns"
              >
                <Grid2X2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayoutCols(3)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  layoutCols === 3 ? "bg-white shadow-xs text-black" : "text-neutral-400 hover:text-black"
                }`}
                title="3 columns"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Products */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-neutral-200 my-8">
            <h3 className="text-lg font-bold text-neutral-800">
              {lang === "ar" ? "لا توجد منتجات تطابق هذه الفلاتر" : "No products match your filters"}
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              {lang === "ar" ? "جرب تغيير خيارات المقاس أو الترتيب" : "Try adjusting size filters or sort order"}
            </p>
            <button
              onClick={() => {
                setSelectedSize("all");
                setSortBy("featured");
              }}
              className="mt-4 px-4 py-2 bg-neutral-950 text-white text-xs font-black uppercase rounded-xl font-brand cursor-pointer"
            >
              {lang === "ar" ? "إعادة ضبط الفلاتر" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-3 sm:gap-6 ${
              layoutCols === 1
                ? "grid-cols-1 max-w-2xl mx-auto"
                : layoutCols === 2
                ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
            }`}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenProductModal={onOpenProductModal}
                onQuickAdd={onQuickAdd}
                onQuickOrderNow={onQuickOrderNow}
                onOpenLightbox={onOpenLightbox}
                layoutCols={layoutCols}
                lang={lang}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
