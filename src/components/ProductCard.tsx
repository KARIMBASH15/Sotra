import React, { useState } from "react";
import { ShoppingBag, Eye, AlertTriangle, Zap, Check } from "lucide-react";
import { Product, ColorVariant } from "../types";
import { getVariantStock, isLowStock, isOutOfStock } from "../utils/storage";

interface ProductCardProps {
  product: Product;
  onOpenProductModal: (product: Product, selectedColorIndex: number) => void;
  onQuickAdd: (product: Product, selectedColor: ColorVariant, size: string) => void;
  onQuickOrderNow: (product: Product, selectedColor: ColorVariant, size: string) => void;
  onOpenLightbox?: (images: string[], startIndex: number) => void;
  layoutCols: number;
  lang: "ar" | "en";
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenProductModal,
  onQuickAdd,
  onQuickOrderNow,
  onOpenLightbox,
  layoutCols,
  lang,
}) => {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showQuickSizes, setShowQuickSizes] = useState(false);

  const safeColors = Array.isArray(product?.colors) && product.colors.length > 0 ? product.colors : [
    { name: "Black", nameAr: "أسود", colorCode: "#111111", image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80" }
  ];
  const safeSizes = Array.isArray(product?.sizes) && product.sizes.length > 0 ? product.sizes : ["S", "M", "L", "XL", "XXL"];

  // Available colors (filter out colors that have 0 total stock across all sizes if inventory is set)
  const availableColors = safeColors.filter((col) => {
    if (!product?.inventory || Object.keys(product.inventory).length === 0) return true;
    const hasAnyStock = safeSizes.some((sz) => getVariantStock(product, col, sz) > 0);
    return hasAnyStock;
  });

  const validColors = availableColors.length > 0 ? availableColors : safeColors;
  const currentColor = validColors[selectedColorIndex] || validColors[0] || safeColors[0];

  // Available sizes for the currently selected color
  const availableSizesForColor = safeSizes.filter((sz) => {
    if (!product?.inventory || Object.keys(product.inventory).length === 0) return true;
    return getVariantStock(product, currentColor, sz) > 0;
  });

  const displayImage = isHovered && currentColor.backImage ? currentColor.backImage : currentColor.image;

  // Check overall stock for the current color
  const totalStockForCurrentColor = safeSizes.reduce(
    (acc, sz) => acc + getVariantStock(product, currentColor, sz),
    0
  );
  const isColorLowStock = totalStockForCurrentColor === 1;
  const isEntirelyOutOfStock = !product.inStock || (product.inventory && totalStockForCurrentColor <= 0 && availableSizesForColor.length === 0);

  const handleColorClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setSelectedColorIndex(index);
  };

  const handleQuickBagClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEntirelyOutOfStock) return;
    setShowQuickSizes(!showQuickSizes);
  };

  const handleSizeSelect = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    onQuickAdd(product, currentColor, size);
    setShowQuickSizes(false);
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const imgs = [currentColor.image, ...(currentColor.backImage ? [currentColor.backImage] : [])];
    if (onOpenLightbox) {
      onOpenLightbox(imgs, 0);
    } else if (typeof window !== "undefined" && (window as any).openSotraLightbox) {
      (window as any).openSotraLightbox(imgs, 0);
    }
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onOpenProductModal(product, selectedColorIndex)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowQuickSizes(false);
      }}
      className={`group relative flex flex-col bg-white rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${
        layoutCols === 1
          ? "sm:flex-row sm:h-72 border border-neutral-200 p-2.5 sm:p-4 gap-4"
          : "hover:shadow-lg border border-neutral-100 hover:border-neutral-300"
      }`}
    >
      {/* Product Image Stage */}
      <div
        className={`relative overflow-hidden bg-neutral-100 ${
          layoutCols === 1 ? "w-full sm:w-56 h-72 sm:h-full rounded-lg flex-shrink-0" : "w-full aspect-[3/4]"
        }`}
      >
        <img
          src={displayImage}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Badges / Low Stock Alert */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
          {isEntirelyOutOfStock ? (
            <span className="inline-block bg-red-600 text-white text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-xs uppercase tracking-wider font-brand">
              {lang === "ar" ? "نفدت الكمية" : "OUT OF STOCK"}
            </span>
          ) : isColorLowStock ? (
            <span className="inline-flex items-center gap-1 bg-amber-500 text-neutral-950 text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-md tracking-wider font-arabic animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              {lang === "ar" ? "قريب النفاذ (آخر قطعة)" : "Low Stock (1 Left)"}
            </span>
          ) : product.badge ? (
            product.badge.type === "restocked" ? (
              <span className="inline-block bg-white/95 backdrop-blur-xs text-neutral-950 text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-xs uppercase tracking-wider font-brand border border-neutral-200">
                {lang === "ar" ? product.badge.textAr : product.badge.text}
              </span>
            ) : product.badge.type === "discount" ? (
              <span className="inline-block bg-[#e11d48] text-white text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-xs uppercase tracking-wider font-brand">
                {lang === "ar" ? product.badge.textAr : product.badge.text}
              </span>
            ) : product.badge.type === "bestseller" ? (
              <span className="inline-block bg-amber-500 text-neutral-950 text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-xs uppercase tracking-wider font-brand">
                {lang === "ar" ? product.badge.textAr : product.badge.text}
              </span>
            ) : (
              <span className="inline-block bg-neutral-950 text-white text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-sm shadow-xs uppercase tracking-wider font-brand">
                {lang === "ar" ? product.badge.textAr : product.badge.text}
              </span>
            )
          ) : null}
        </div>

        {/* Quick Actions overlay buttons */}
        {!isEntirelyOutOfStock && (
          <button
            id={`btn-quick-bag-${product.id}`}
            onClick={handleQuickBagClick}
            aria-label="Quick add to bag"
            title={lang === "ar" ? "إضافة سريعة للسلة" : "Quick Add"}
            className="absolute bottom-2.5 right-2.5 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-black text-neutral-900 hover:text-white shadow-md flex items-center justify-center transition-all duration-200 active:scale-95 border border-neutral-200 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
          </button>
        )}

        <button
          id={`btn-quick-view-${product.id}`}
          onClick={handleQuickViewClick}
          aria-label={lang === "ar" ? "عرض الصور بالكامل وتكبيرها" : "View full images"}
          title={lang === "ar" ? "عرض وتكبير الصور" : "View Full Images"}
          className="absolute bottom-2.5 left-2.5 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-black text-neutral-900 hover:text-white shadow-md flex items-center justify-center transition-all duration-200 active:scale-95 border border-neutral-200 cursor-pointer"
        >
          <Eye className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
        </button>

        {/* Quick Sizes Selector Popup */}
        {showQuickSizes && availableSizesForColor.length > 0 && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-14 z-30 bg-white/95 backdrop-blur-md p-2.5 rounded-xl shadow-xl border border-neutral-200 animate-scale-in text-center"
          >
            <p className="text-[11px] font-bold text-neutral-700 mb-1.5 uppercase">
              {lang === "ar" ? "اختر المقاس المطلوب" : "Select Size"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {availableSizesForColor.map((sz) => {
                const stock = getVariantStock(product, currentColor, sz);
                const isSingleLeft = isLowStock(stock);
                return (
                  <button
                    key={sz}
                    onClick={(e) => handleSizeSelect(e, sz)}
                    className={`px-2 py-1 text-[11px] font-extrabold rounded-md border transition-all cursor-pointer ${
                      isSingleLeft
                        ? "bg-amber-50 text-amber-900 border-amber-400 hover:bg-amber-500 hover:text-white"
                        : "bg-neutral-100 hover:bg-neutral-950 hover:text-white text-neutral-900 border-neutral-300"
                    }`}
                    title={isSingleLeft ? (lang === "ar" ? "متبقي قطعة واحدة فقط!" : "1 left in stock!") : ""}
                  >
                    {sz}
                    {isSingleLeft && <span className="ms-0.5 text-[9px] text-red-600 font-black">•</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className={`p-3 sm:p-3.5 flex flex-col justify-between flex-1 text-start ${layoutCols === 1 ? "sm:py-2" : ""}`}>
        <div>
          {/* Color Switcher */}
          {validColors.length > 1 && (
            <div className="flex items-center gap-1.5 mb-2 overflow-x-auto no-scrollbar py-0.5">
              {validColors.map((color, idx) => {
                const isSelected = idx === selectedColorIndex;
                return (
                  <button
                    key={color.name}
                    onClick={(e) => handleColorClick(e, idx)}
                    title={lang === "ar" ? color.nameAr : color.name}
                    className={`relative w-4 h-4 sm:w-5 sm:h-5 rounded-full transition-transform flex items-center justify-center cursor-pointer ${
                      isSelected ? "ring-2 ring-neutral-950 ring-offset-1 scale-110" : "hover:scale-110 opacity-90"
                    }`}
                    style={{
                      backgroundColor: color.hex,
                      border: color.hex === "#ffffff" || color.hex === "#f8fafc" ? "1px solid #d4d4d8" : "none",
                    }}
                  >
                    {isSelected && (
                      <span
                        className={`w-1 h-1 rounded-full ${
                          color.hex === "#ffffff" || color.hex === "#f8fafc" ? "bg-black" : "bg-white"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Title */}
          <h3 className="font-brand font-bold text-xs sm:text-sm uppercase tracking-wide text-neutral-950 line-clamp-1 group-hover:text-neutral-700 transition-colors">
            {lang === "ar" ? product.titleAr : product.title}
          </h3>

          {/* Available Sizes Pills with Low Stock indicator */}
          {availableSizesForColor.length > 0 ? (
            <div className="mt-2 flex items-center gap-1 flex-wrap">
              <span className="text-[10px] font-bold text-neutral-500 me-0.5">
                {lang === "ar" ? "المقاس:" : "Size:"}
              </span>
              {availableSizesForColor.map((sz) => {
                const stock = getVariantStock(product, currentColor, sz);
                const isSingle = isLowStock(stock);
                return (
                  <button
                    key={sz}
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(product, currentColor, sz);
                    }}
                    title={
                      isSingle
                        ? lang === "ar"
                          ? `مقاس ${sz}: متبقي قطعة واحدة فقط (قريب النفاذ)!`
                          : `Size ${sz}: Only 1 piece left!`
                        : lang === "ar"
                        ? `إضافة مقاس ${sz} للسلة`
                        : `Add size ${sz}`
                    }
                    className={`px-1.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold rounded border transition-all duration-150 active:scale-95 cursor-pointer ${
                      isSingle
                        ? "bg-amber-100/80 text-amber-900 border-amber-300 hover:bg-amber-500 hover:text-white"
                        : "bg-neutral-100 hover:bg-neutral-950 hover:text-white text-neutral-800 border-neutral-200"
                    }`}
                  >
                    {sz}
                    {isSingle && <span className="ms-0.5 text-[9px] text-red-600 font-black">!</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 text-[11px] font-bold text-red-600">
              {lang === "ar" ? "نفدت المقاسات لهذا اللون" : "Out of stock for this color"}
            </p>
          )}
        </div>

        {/* Pricing */}
        <div className="mt-2 pt-1 border-t border-neutral-100/80">
          <div className="flex items-baseline gap-2 flex-wrap">
            {product.originalPrice ? (
              <>
                <span className="text-[11px] sm:text-xs text-neutral-400 line-through font-semibold font-brand">
                  LE {product.originalPrice.toFixed(2)}
                </span>
                <span className="text-xs sm:text-sm font-black text-[#dc2626] font-brand">
                  LE {product.price.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-xs sm:text-sm font-black text-neutral-950 font-brand">
                LE {product.price.toFixed(2)}
              </span>
            )}
          </div>

          {layoutCols === 1 && !isEntirelyOutOfStock && (
            <div className="flex items-center justify-end mt-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickOrderNow(product, currentColor, availableSizesForColor[0] || product.sizes[0] || "L");
                }}
                className="text-xs font-bold text-white bg-neutral-950 hover:bg-[#dc2626] px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 font-brand"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{lang === "ar" ? "طلب فوري" : "Quick Buy"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
