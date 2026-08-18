import React, { useState, useEffect } from "react";
import {
  X,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Edit2,
  MapPin,
  User,
  Tag,
  AlertCircle,
  Truck,
} from "lucide-react";
import { CartItem, CustomerProfile, Order, PromoCode } from "../types";
import { EGYPTIAN_GOVERNORATES } from "../data/defaultData";
import { STORAGE_KEYS, decrementInventory, validatePromoCode } from "../utils/storage";

const VODAFONE_CASH_WALLET_NUMBER = "0100000000";

interface FastCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderSuccess: (order: Order) => void;
  coupons?: PromoCode[];
  initialCoupon?: PromoCode | null;
  lang: "ar" | "en";
}

export const FastCheckoutModal: React.FC<FastCheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderSuccess,
  coupons = [],
  initialCoupon,
  lang,
}) => {
  const [formData, setFormData] = useState<CustomerProfile>({
    fullName: "",
    phoneNumber: "",
    secondaryPhone: "",
    governorateId: "cairo",
    detailedAddress: "",
    notes: "",
    paymentMethod: "vodafone_cash",
    vodafoneSenderPhone: "",
  });

  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [isEditingDelivery, setIsEditingDelivery] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(initialCoupon || null);
  const [promoDiscountAmount, setPromoDiscountAmount] = useState(0);
  const [promoHasFreeShipping, setPromoHasFreeShipping] = useState(false);
  const [promoFeedback, setPromoFeedback] = useState<{ message: string; isError: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (saved) {
          const profile = JSON.parse(saved);
          setFormData((prev) => ({
            ...prev,
            fullName: profile.fullName || prev.fullName,
            phoneNumber: profile.phoneNumber || prev.phoneNumber,
            secondaryPhone: profile.secondaryPhone || prev.secondaryPhone,
            governorateId: profile.governorateId || prev.governorateId,
            detailedAddress: profile.detailedAddress || prev.detailedAddress,
            notes: profile.notes || prev.notes,
          }));

          if (profile.fullName && profile.phoneNumber && profile.detailedAddress) {
            setHasSavedProfile(true);
            setIsEditingDelivery(false);
          } else {
            setHasSavedProfile(false);
            setIsEditingDelivery(true);
          }
        } else {
          setHasSavedProfile(false);
          setIsEditingDelivery(true);
        }
      } catch (e) {
        setIsEditingDelivery(true);
      }
    }
  }, [isOpen]);

  const selectedGovernorate =
    EGYPTIAN_GOVERNORATES.find((g) => g.id === formData.governorateId) || EGYPTIAN_GOVERNORATES[0];

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Recalculate discount & shipping
  useEffect(() => {
    if (appliedPromo) {
      const val = validatePromoCode(appliedPromo.code, subtotal, selectedGovernorate.shippingCost, coupons);
      if (val.isValid) {
        setPromoDiscountAmount(val.discountAmount);
        setPromoHasFreeShipping(val.freeShipping);
      } else {
        setAppliedPromo(null);
        setPromoDiscountAmount(0);
        setPromoHasFreeShipping(false);
      }
    } else {
      setPromoDiscountAmount(0);
      setPromoHasFreeShipping(false);
    }
  }, [appliedPromo, subtotal, selectedGovernorate.shippingCost, coupons]);

  if (!isOpen) return null;

  const baseShipping = subtotal > 1500 ? 0 : selectedGovernorate.shippingCost;
  const finalShipping = promoHasFreeShipping ? 0 : baseShipping;
  const discount = promoDiscountAmount;
  const total = Math.max(0, subtotal - discount + finalShipping);

  const handleCopyWallet = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(VODAFONE_CASH_WALLET_NUMBER);
      setCopiedWallet(true);
      setTimeout(() => setCopiedWallet(false), 2500);
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    const res = validatePromoCode(promoCodeInput, subtotal, selectedGovernorate.shippingCost, coupons);
    if (res.isValid && res.coupon) {
      setAppliedPromo(res.coupon);
      setPromoDiscountAmount(res.discountAmount);
      setPromoHasFreeShipping(res.freeShipping);
      setPromoFeedback({ message: lang === "ar" ? res.messageAr : res.messageEn, isError: false });
    } else {
      setPromoFeedback({ message: lang === "ar" ? res.messageAr : res.messageEn, isError: true });
    }
  };

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim() || formData.fullName.trim().split(" ").length < 2) {
      errs.fullName =
        lang === "ar"
          ? "يرجى إدخال الاسم ثنائي على الأقل"
          : "Please enter your full name (at least 2 words)";
    }
    const cleanPhone = formData.phoneNumber.replace(/\s+/g, "");
    if (!cleanPhone || cleanPhone.length < 10 || !/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      errs.phoneNumber =
        lang === "ar"
          ? "يرجى إدخال رقم هاتف مصري صحيح (مثال: 01012345678)"
          : "Please enter a valid 11-digit Egyptian phone number";
    }
    if (!formData.governorateId) {
      errs.governorateId = lang === "ar" ? "يرجى اختيار المحافظة" : "Please select your governorate";
    }
    if (!formData.detailedAddress.trim() || formData.detailedAddress.trim().length < 8) {
      errs.detailedAddress =
        lang === "ar"
          ? "يرجى كتابة العنوان بالتفصيل (المنطقة، الشارع، رقم العمارة، الشقة)"
          : "Please enter your detailed address with building & apartment numbers";
    }
    if (formData.paymentMethod === "vodafone_cash" && formData.vodafoneSenderPhone) {
      const cleanVF = formData.vodafoneSenderPhone.replace(/\s+/g, "");
      if (cleanVF.length < 10 || !/^01[0125][0-9]{8}$/.test(cleanVF)) {
        errs.vodafoneSenderPhone =
          lang === "ar"
            ? "يرجى كتابة رقم فودافون كاش المحول منه بشكل صحيح"
            : "Please enter a valid Vodafone Cash transfer number";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (items.length === 0) return;

    setIsSubmitting(true);

    // Save profile for future visits
    try {
      const profileToSave = {
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        secondaryPhone: formData.secondaryPhone,
        governorateId: formData.governorateId,
        detailedAddress: formData.detailedAddress,
        notes: formData.notes,
      };
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profileToSave));
      setHasSavedProfile(true);
      setIsEditingDelivery(false);
    } catch (err) {
      console.error(err);
    }

    setTimeout(() => {
      // 1. Decrement Stock from inventory
      decrementInventory(items);

      // 2. Create Completed Order
      const completed: Order = {
        orderId: "SOTRA-" + Math.floor(100000 + Math.random() * 900000),
        createdAt: new Date().toISOString(),
        customer: formData,
        items,
        subtotal,
        shippingCost: finalShipping,
        discount,
        appliedCouponCode: appliedPromo?.code,
        total,
        governorateNameAr: selectedGovernorate.nameAr,
        estimatedDelivery: selectedGovernorate.deliveryDays,
        trackingStatus:
          formData.paymentMethod === "vodafone_cash" && formData.vodafoneSenderPhone
            ? "processing"
            : "pending_verification",
        vodafoneSenderPhone: formData.vodafoneSenderPhone,
        vodafoneAmount: finalShipping,
      };

      setIsSubmitting(false);
      onOrderSuccess(completed);
    }, 750);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 animate-scale-in text-start">
          {/* Header */}
          <div className="px-5 py-4 bg-neutral-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold">
                ⚡
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-wide uppercase font-brand">
                  {lang === "ar" ? "إتمام الطلب السريع والشحن" : "Express Checkout & Order"}
                </h2>
                <p className="text-[11px] text-neutral-300">
                  {lang === "ar"
                    ? "أدخل بيانات التوصيل وأكد شحن طلبك خلال ثوانٍ"
                    : "Fill shipping info and confirm your order in seconds"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close checkout"
              className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitOrder} className="p-4 sm:p-6 space-y-6">
            {/* Order Items Preview */}
            <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-neutral-500">
                  {lang === "ar" ? "المنتجات المطلوبة" : "Order Items"} ({items.length})
                </span>
                <span className="text-xs font-bold text-neutral-900 font-brand">
                  {subtotal.toFixed(2)} {lang === "ar" ? "ج.م" : "LE"}
                </span>
              </div>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-white p-2 rounded-lg border border-neutral-100 shadow-2xs"
                  >
                    <img
                      src={item.selectedColor.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 object-cover rounded-md flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-neutral-900 truncate">
                        {lang === "ar" ? item.titleAr : item.title}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {lang === "ar" ? item.selectedColor.nameAr : item.selectedColor.name} |{" "}
                        {lang === "ar" ? "مقاس" : "Size"} {item.selectedSize} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-neutral-950 font-brand">
                      {(item.price * item.quantity).toFixed(2)} LE
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 🌟 USER INTENT: Compact 2-line Saved Shipping Info Box with Edit Button */}
            <div className="space-y-3">
              <div className="border-b border-neutral-100 pb-2 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-wide">
                  {hasSavedProfile && !isEditingDelivery
                    ? lang === "ar"
                      ? "بيانات الشحن المسجلة"
                      : "Saved Shipping Info"
                    : lang === "ar"
                    ? "بيانات الشحن والتوصيل"
                    : "Customer Delivery Details"}
                </h3>
                {hasSavedProfile && !isEditingDelivery ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingDelivery(true)}
                    className="text-xs font-bold text-neutral-800 hover:text-black flex items-center gap-1 bg-neutral-100 hover:bg-neutral-200 px-3 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>{lang === "ar" ? "تعديل" : "Edit"}</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {lang === "ar" ? "بيانات آمنة 100%" : "100% Secure"}
                  </span>
                )}
              </div>

              {hasSavedProfile && !isEditingDelivery ? (
                /* Compact 2-Line Shipping Box */
                <div className="bg-neutral-50/90 border border-neutral-200 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="min-w-0 flex-1 space-y-1 text-xs text-neutral-800">
                    {/* Line 1: Name & Phone */}
                    <div className="flex items-center gap-2 truncate">
                      <User className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                      <span className="font-extrabold truncate text-neutral-900 text-sm">
                        {formData.fullName}
                      </span>
                      <span className="text-neutral-400">•</span>
                      <span className="font-mono text-neutral-700 font-bold">
                        {formData.phoneNumber}
                        {formData.secondaryPhone ? ` / ${formData.secondaryPhone}` : ""}
                      </span>
                    </div>
                    {/* Line 2: Governorate & Detailed Address */}
                    <div className="flex items-center gap-2 truncate text-xs text-neutral-600">
                      <MapPin className="w-4 h-4 text-[#dc2626] flex-shrink-0" />
                      <span className="font-bold text-neutral-900">
                        {selectedGovernorate.nameAr}:
                      </span>
                      <span className="truncate">{formData.detailedAddress}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingDelivery(true)}
                    className="px-3 py-2 bg-white hover:bg-neutral-950 hover:text-white border border-neutral-300 rounded-lg text-xs font-bold text-neutral-800 transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer shadow-2xs"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>{lang === "ar" ? "تعديل" : "Edit"}</span>
                  </button>
                </div>
              ) : (
                /* Editable Form Inputs */
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "الاسم بالكامل *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={lang === "ar" ? "مثال: كريم محمد علي" : "e.g. Karim Mohamed"}
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-neutral-50 focus:bg-white transition-all outline-none ${
                        errors.fullName ? "border-red-500 ring-2 ring-red-200" : "border-neutral-300 focus:border-black"
                      }`}
                    />
                    {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">
                        {lang === "ar" ? "رقم الهاتف الأساسي (واتساب) *" : "Phone (WhatsApp) *"}
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="01012345678"
                        value={formData.phoneNumber}
                        onChange={(e) => {
                          setFormData({ ...formData, phoneNumber: e.target.value });
                          if (errors.phoneNumber) setErrors({ ...errors, phoneNumber: "" });
                        }}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-neutral-50 focus:bg-white transition-all outline-none font-sans text-start ${
                          errors.phoneNumber ? "border-red-500 ring-2 ring-red-200" : "border-neutral-300 focus:border-black"
                        }`}
                      />
                      {errors.phoneNumber && <p className="text-xs text-red-500 mt-1">{errors.phoneNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">
                        {lang === "ar" ? "رقم هاتف إضافي (اختياري للطوارئ)" : "Backup Phone (Optional)"}
                      </label>
                      <input
                        type="tel"
                        placeholder={lang === "ar" ? "رقم احتياطي لتسهيل الوصول" : "Emergency backup number"}
                        value={formData.secondaryPhone || ""}
                        onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black font-sans text-start"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "المحافظة *" : "Governorate *"}
                    </label>
                    <select
                      value={formData.governorateId}
                      onChange={(e) => {
                        setFormData({ ...formData, governorateId: e.target.value });
                        if (errors.governorateId) setErrors({ ...errors, governorateId: "" });
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black cursor-pointer font-arabic"
                    >
                      {EGYPTIAN_GOVERNORATES.map((gov) => (
                        <option key={gov.id} value={gov.id}>
                          {lang === "ar" ? gov.nameAr : gov.nameEn} —{" "}
                          {lang === "ar" ? `شحن: ${gov.shippingCost} ج.م` : `Shipping: ${gov.shippingCost} LE`} ({gov.deliveryDays})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "العنوان بالتفصيل *" : "Detailed Address *"}
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder={
                        lang === "ar"
                          ? "المنطقة / الحي، اسم الشارع، رقم العمارة، الدور، رقم الشقة، علامة مميزة"
                          : "District/Area, Street name, Building No, Floor, Apartment No, Landmark"
                      }
                      value={formData.detailedAddress}
                      onChange={(e) => {
                        setFormData({ ...formData, detailedAddress: e.target.value });
                        if (errors.detailedAddress) setErrors({ ...errors, detailedAddress: "" });
                      }}
                      className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-neutral-50 focus:bg-white outline-none ${
                        errors.detailedAddress ? "border-red-500 ring-2 ring-red-200" : "border-neutral-300 focus:border-black"
                      }`}
                    />
                    {errors.detailedAddress && <p className="text-xs text-red-500 mt-1">{errors.detailedAddress}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "ملاحظات إضافية للتوصيل (اختياري)" : "Delivery Notes (Optional)"}
                    </label>
                    <input
                      type="text"
                      placeholder={
                        lang === "ar"
                          ? "مثال: التسليم بعد الساعة 4 عصراً، أو الاتصال قبل الوصول"
                          : "e.g. Call before arrival, deliver after 4 PM"
                      }
                      value={formData.notes || ""}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black"
                    />
                  </div>

                  {hasSavedProfile && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setIsEditingDelivery(false)}
                        className="px-4 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-bold hover:bg-black cursor-pointer"
                      >
                        {lang === "ar" ? "حفظ وإغلاق التعديل" : "Done Editing"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 🌟 Promo Code Section in Checkout */}
              <div className="pt-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={lang === "ar" ? "كود الخصم / البرومو كود" : "Promo Code (e.g. SOTRA10)"}
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    className="flex-1 px-3.5 py-2 text-xs font-bold uppercase rounded-xl border border-neutral-300 bg-neutral-50 outline-none focus:bg-white focus:border-black font-brand"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2 bg-neutral-950 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer font-brand"
                  >
                    {lang === "ar" ? "تطبيق الكود" : "Apply"}
                  </button>
                </div>

                {promoFeedback && (
                  <p
                    className={`text-xs font-bold mt-1.5 ${
                      promoFeedback.isError ? "text-red-600" : "text-emerald-700 flex items-center gap-1"
                    }`}
                  >
                    {!promoFeedback.isError && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    {promoFeedback.message}
                  </p>
                )}

                {appliedPromo && (
                  <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900 font-bold">
                    <span>
                      🎟️ {appliedPromo.code}: {appliedPromo.descriptionAr}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoFeedback(null);
                        setPromoCodeInput("");
                      }}
                      className="text-red-600 hover:text-red-800 text-[11px] underline cursor-pointer"
                    >
                      {lang === "ar" ? "إلغاء الخصم" : "Remove"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Methods & Vodafone Cash */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wide">
                {lang === "ar" ? "طريقة الدفع وتأكيد الشحن" : "Payment Method & Verification"}
              </label>

              <div className="grid grid-cols-1 gap-2.5">
                <label
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.paymentMethod === "vodafone_cash"
                      ? "border-red-600 bg-red-50/40 ring-2 ring-red-500/20"
                      : "border-neutral-200 hover:border-neutral-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={formData.paymentMethod === "vodafone_cash"}
                      onChange={() => setFormData({ ...formData, paymentMethod: "vodafone_cash" })}
                      className="accent-red-600 mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-neutral-950 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                          {lang === "ar"
                            ? "فودافون كاش (تحويل مصاريف الشحن لتأكيد الطلب وأولويته)"
                            : "Vodafone Cash (Transfer shipping fees for instant priority dispatch)"}
                        </p>
                        <span className="px-2 py-0.5 bg-red-600 text-white rounded font-bold text-[10px]">
                          {lang === "ar" ? "الأسرع تجهيزاً" : "Fastest"}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
                        {lang === "ar"
                          ? `حول مصاريف الشحن (${finalShipping} ج.م) على فودافون كاش وباقي الحساب (${(
                              subtotal - discount
                            ).toFixed(2)} ج.م) عند الاستلام والمعاينة.`
                          : `Transfer shipping fees (${finalShipping} LE) via Vodafone Cash, and pay remaining product price on delivery.`}
                      </p>
                    </div>
                  </div>
                </label>

                <label
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.paymentMethod === "cod"
                      ? "border-neutral-950 bg-neutral-50 ring-1 ring-neutral-950"
                      : "border-neutral-200 hover:border-neutral-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={formData.paymentMethod === "cod"}
                      onChange={() => setFormData({ ...formData, paymentMethod: "cod" })}
                      className="accent-black mt-0.5"
                    />
                    <div>
                      <p className="text-xs font-extrabold text-neutral-900">
                        {lang === "ar" ? "الدفع نقداً بالكامل عند الاستلام (COD)" : "Full Cash on Delivery"}
                      </p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        {lang === "ar"
                          ? "دفع المبلغ بالكامل مع المندوب بعد فتح ومعاينة الشحنة"
                          : "Pay in cash after inspecting products with courier"}
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {formData.paymentMethod === "vodafone_cash" && (
                <div className="bg-gradient-to-br from-red-950 to-neutral-950 text-white p-4 rounded-2xl border border-red-900/50 shadow-md space-y-3 animate-scale-in">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center font-black text-xs text-white font-brand">
                        VF
                      </div>
                      <div>
                        <span className="text-xs font-black uppercase tracking-wider block font-brand text-red-100">
                          {lang === "ar" ? "محفظة فودافون كاش المعتمدة لسترة" : "Sotra Vodafone Cash Wallet"}
                        </span>
                        <span className="text-[10px] text-neutral-300">
                          {lang === "ar"
                            ? `المبلغ المطلوب تحويله لتأكيد الشحن: ${finalShipping} ج.م`
                            : `Amount to transfer: ${finalShipping} LE`}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyWallet}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      {copiedWallet ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">{lang === "ar" ? "تم النسخ!" : "Copied!"}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-white" />
                          <span>{lang === "ar" ? "نسخ الرقم" : "Copy"}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-black/40 p-3 rounded-xl flex items-center justify-between border border-white/10">
                    <span className="text-xs text-neutral-300">
                      {lang === "ar" ? "رقم المحفظة:" : "Wallet Number:"}
                    </span>
                    <span className="text-base sm:text-lg font-black tracking-widest text-white font-mono select-all">
                      {VODAFONE_CASH_WALLET_NUMBER}
                    </span>
                  </div>

                  <div className="pt-1">
                    <label className="block text-[11px] font-bold text-red-200 mb-1">
                      {lang === "ar"
                        ? "رقم المحفظة التي قمت بالتحويل منها (لتأكيد الدفع فوراً):"
                        : "Your Vodafone Cash Number (Sender number for verification):"}
                    </label>
                    <input
                      type="tel"
                      placeholder={lang === "ar" ? "مثال: 010xxxxxxxx" : "e.g. 010xxxxxxxx"}
                      value={formData.vodafoneSenderPhone || ""}
                      onChange={(e) => {
                        setFormData({ ...formData, vodafoneSenderPhone: e.target.value });
                        if (errors.vodafoneSenderPhone) setErrors({ ...errors, vodafoneSenderPhone: "" });
                      }}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white/10 border border-white/20 text-white placeholder-neutral-400 outline-none focus:border-red-500 focus:bg-white/15 font-sans text-start"
                    />
                    {errors.vodafoneSenderPhone && (
                      <p className="text-[11px] text-red-400 mt-1 font-bold">{errors.vodafoneSenderPhone}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="bg-neutral-100/70 p-4 rounded-xl space-y-1.5 text-xs font-semibold text-neutral-700">
              <div className="flex justify-between">
                <span>{lang === "ar" ? "قيمة المنتجات" : "Subtotal"}</span>
                <span className="font-brand">{subtotal.toFixed(2)} LE</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>
                    {lang === "ar" ? "الخصم المطبق" : "Discount"} ({appliedPromo?.code})
                  </span>
                  <span className="font-brand">-{discount.toFixed(2)} LE</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>
                  {lang === "ar"
                    ? `مصاريف الشحن (${selectedGovernorate.nameAr})`
                    : `Shipping (${selectedGovernorate.nameEn})`}
                </span>
                <span>
                  {finalShipping === 0 ? (
                    <span className="text-emerald-600 font-bold">{lang === "ar" ? "مجاني" : "FREE"}</span>
                  ) : (
                    `${finalShipping.toFixed(2)} LE`
                  )}
                </span>
              </div>

              <div className="border-t border-neutral-300 pt-2 flex justify-between text-sm sm:text-base font-black text-neutral-950">
                <span>{lang === "ar" ? "المبلغ الإجمالي للطلب" : "Total Amount"}</span>
                <span className="text-[#dc2626] font-brand">{total.toFixed(2)} LE</span>
              </div>
            </div>

            {/* Confirm Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="w-full py-4 bg-neutral-950 hover:bg-black disabled:bg-neutral-400 active:scale-[0.99] text-white rounded-xl font-extrabold text-sm sm:text-base tracking-wide uppercase shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer font-brand"
            >
              {isSubmitting ? (
                <span>{lang === "ar" ? "جاري تسجيل وتأكيد الطلب وحجز المخزون..." : "Processing Order..."}</span>
              ) : (
                <>
                  <span>
                    {lang === "ar"
                      ? `تأكيد وتسجيل الطلب (${total.toFixed(2)} ج.م)`
                      : `CONFIRM ORDER NOW (${total.toFixed(2)} LE)`}
                  </span>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
