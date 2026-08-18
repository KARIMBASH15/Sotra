import React, { useState, useEffect } from "react";
import { X, ShoppingBag, Trash2, ArrowRight, Truck, Tag, Check, Edit2, MapPin, User, AlertCircle } from "lucide-react";
import { CartItem, CustomerProfile, PromoCode } from "../types";
import { STORAGE_KEYS, validatePromoCode } from "../utils/storage";
import { EGYPTIAN_GOVERNORATES } from "../data/defaultData";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
  onOpenProfile?: () => void;
  coupons?: PromoCode[];
  appliedCoupon?: PromoCode | null;
  onApplyCoupon?: (coupon: PromoCode | null, discountAmount: number, freeShipping: boolean) => void;
  lang: "ar" | "en";
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onOpenProfile,
  coupons = [],
  appliedCoupon,
  onApplyCoupon,
  lang,
}) => {
  const [savedProfile, setSavedProfile] = useState<CustomerProfile | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (isOpen) {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (raw) {
          const profile = JSON.parse(raw);
          if (profile.fullName && profile.phoneNumber && profile.detailedAddress) {
            setSavedProfile(profile);
          } else {
            setSavedProfile(null);
          }
        } else {
          setSavedProfile(null);
        }
      } catch (e) {
        setSavedProfile(null);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const freeShippingThreshold = 1500;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  const selectedGovernorate = savedProfile
    ? EGYPTIAN_GOVERNORATES.find((g) => g.id === savedProfile.governorateId) || EGYPTIAN_GOVERNORATES[0]
    : EGYPTIAN_GOVERNORATES[0];

  const handleApplyPromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    const result = validatePromoCode(promoInput, subtotal, selectedGovernorate.shippingCost, coupons);
    if (result.isValid && result.coupon) {
      setPromoMessage({ text: lang === "ar" ? result.messageAr : result.messageEn, isError: false });
      if (onApplyCoupon) {
        onApplyCoupon(result.coupon, result.discountAmount, result.freeShipping);
      }
    } else {
      setPromoMessage({ text: lang === "ar" ? result.messageAr : result.messageEn, isError: true });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in" />

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-neutral-900" />
              <h2 className="text-base font-extrabold uppercase tracking-wide text-neutral-900 font-brand">
                {lang === "ar" ? "حقيبة التسوق" : "Shopping Bag"}
              </h2>
              <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-800 rounded-full font-bold font-brand">
                {items.length}
              </span>
            </div>
            <button
              onClick={onClose}
              aria-label="Close cart"
              className="p-1.5 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-200 text-start">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-800 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-600" />
                {remainingForFree === 0
                  ? lang === "ar"
                    ? "🎉 مبروك! حصلت على شحن مجاني لكافة المحافظات"
                    : "🎉 You unlocked Free Shipping!"
                  : lang === "ar"
                  ? `باقي ${remainingForFree} ج.م للحصول على شحن مجاني`
                  : `Add ${remainingForFree} LE more for Free Shipping`}
              </span>
              <span className="font-brand">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* 🌟 USER INTENT REQUIREMENT: Compact 2-line Saved Shipping Info Box with Edit Button */}
          {savedProfile && (
            <div className="px-5 pt-3 text-start">
              <div className="bg-neutral-50/90 border border-neutral-200 rounded-xl p-3 flex items-center justify-between gap-2 shadow-2xs">
                <div className="min-w-0 flex-1 space-y-0.5 text-xs text-neutral-800">
                  {/* Line 1 */}
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
                    <span className="font-bold truncate">{savedProfile.fullName}</span>
                    <span className="text-neutral-400">•</span>
                    <span className="font-mono text-[11px] text-neutral-600">{savedProfile.phoneNumber}</span>
                  </div>
                  {/* Line 2 */}
                  <div className="flex items-center gap-1.5 truncate text-[11px] text-neutral-600">
                    <MapPin className="w-3.5 h-3.5 text-[#dc2626] flex-shrink-0" />
                    <span className="font-bold text-neutral-900">{selectedGovernorate.nameAr}:</span>
                    <span className="truncate">{savedProfile.detailedAddress}</span>
                  </div>
                </div>

                {/* Edit Button beside it */}
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenProfile) {
                      onClose();
                      onOpenProfile();
                    } else {
                      onProceedToCheckout();
                    }
                  }}
                  className="px-2.5 py-1.5 bg-white hover:bg-neutral-950 hover:text-white border border-neutral-300 rounded-lg text-xs font-bold text-neutral-800 transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer shadow-2xs"
                  title={lang === "ar" ? "تعديل بيانات الشحن" : "Edit shipping info"}
                >
                  <Edit2 className="w-3 h-3" />
                  <span>{lang === "ar" ? "تعديل" : "Edit"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-start">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-neutral-500 space-y-3">
                <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-neutral-400 stroke-1" />
                </div>
                <p className="text-sm font-bold text-neutral-800">
                  {lang === "ar" ? "حقيبتك فارغة حالياً" : "Your bag is empty"}
                </p>
                <p className="text-xs text-neutral-500 max-w-xs">
                  {lang === "ar"
                    ? "تصفح أحدث قطع SOTRA وأضف ما يعجبك للمتابعة"
                    : "Discover new athletic drops and add your favorites"}
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 px-5 py-2.5 bg-neutral-950 text-white text-xs font-bold rounded-xl tracking-wider uppercase hover:bg-black cursor-pointer font-brand"
                >
                  {lang === "ar" ? "ابدأ التسوق" : "Shop New Arrivals"}
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex gap-3 pb-4 border-b border-neutral-100 relative group">
                  <img
                    src={item.selectedColor.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-24 object-cover rounded-lg bg-neutral-100 flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="text-xs sm:text-sm font-extrabold uppercase text-neutral-950 font-brand line-clamp-1">
                          {lang === "ar" ? item.titleAr : item.title}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          aria-label="Remove item"
                          className="text-neutral-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        {lang === "ar" ? item.selectedColor.nameAr : item.selectedColor.name} |{" "}
                        {lang === "ar" ? "مقاس:" : "Size:"} {item.selectedSize}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-neutral-300 rounded-md bg-neutral-50">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="px-2.5 py-0.5 text-neutral-700 hover:bg-neutral-200 font-bold text-xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-extrabold font-brand">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="px-2.5 py-0.5 text-neutral-700 hover:bg-neutral-200 font-bold text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs sm:text-sm font-black text-neutral-950 font-brand">
                        {(item.price * item.quantity).toFixed(2)} LE
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer with Promo Code and Checkout Button */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-neutral-200 bg-neutral-50 space-y-3">
              {/* Promo Code Input in Cart */}
              <form onSubmit={handleApplyPromoCode} className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder={lang === "ar" ? "كود الخصم (برومو كود)" : "Promo Code (e.g. SOTRA10)"}
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-bold uppercase rounded-lg border border-neutral-300 bg-white outline-none focus:border-black font-brand"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-neutral-950 hover:bg-black text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === "ar" ? "تطبيق" : "Apply"}
                  </button>
                </div>
                {promoMessage && (
                  <p
                    className={`text-[11px] font-bold ${
                      promoMessage.isError ? "text-red-600" : "text-emerald-700 flex items-center gap-1"
                    }`}
                  >
                    {!promoMessage.isError && <Check className="w-3 h-3 text-emerald-600" />}
                    {promoMessage.text}
                  </p>
                )}
                {appliedCoupon && (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-900 font-bold">
                    <span>
                      {appliedCoupon.code} - {appliedCoupon.descriptionAr}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (onApplyCoupon) onApplyCoupon(null, 0, false);
                        setPromoMessage(null);
                        setPromoInput("");
                      }}
                      className="text-red-600 hover:text-red-800 text-[10px] underline cursor-pointer"
                    >
                      {lang === "ar" ? "إلغاء الكود" : "Remove"}
                    </button>
                  </div>
                )}
              </form>

              {/* Subtotal */}
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-xs font-bold uppercase text-neutral-600">
                  {lang === "ar" ? "المجموع الفرعي:" : "Subtotal:"}
                </span>
                <span className="text-lg font-black text-neutral-950 font-brand">
                  {subtotal.toFixed(2)} LE
                </span>
              </div>

              <p className="text-[11px] text-neutral-500">
                {lang === "ar"
                  ? "الشحن يُحسب في الخطوة التالية حسب محافظتك (الدفع عند الاستلام متاح)"
                  : "Shipping calculated at checkout. Cash on delivery available."}
              </p>

              <button
                id="btn-cart-checkout"
                onClick={onProceedToCheckout}
                className="w-full py-4 bg-neutral-950 hover:bg-black active:scale-[0.99] text-white rounded-xl font-extrabold text-sm tracking-wider uppercase shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer font-brand"
              >
                <span>{lang === "ar" ? "متابعة وإتمام الطلب السريع" : "PROCEED TO CHECKOUT"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
