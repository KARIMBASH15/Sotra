import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Package,
  Truck,
  ChevronDown,
  ChevronUp,
  Save,
  ShieldCheck,
  MapPin,
  Phone,
  Ban,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
} from "lucide-react";
import { CustomerProfile, Order } from "../types";
import { EGYPTIAN_GOVERNORATES } from "../data/defaultData";
import { cancelOrder, STORAGE_KEYS } from "../utils/storage";

const VODAFONE_CASH_WALLET_NUMBER = "01019284755";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  onUpdateOrders: (orders: Order[]) => void;
  onRefreshData?: () => void;
  lang: "ar" | "en";
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  orders,
  onUpdateOrders,
  onRefreshData,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<"orders" | "profile">("orders");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<CustomerProfile>({
    fullName: "",
    phoneNumber: "",
    secondaryPhone: "",
    governorateId: "cairo",
    detailedAddress: "",
    notes: "",
  });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [cancelModalOrderId, setCancelModalOrderId] = useState<string | null>(null);
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (saved) {
          setProfileData(JSON.parse(saved));
        }
      } catch (e) {
        console.error(e);
      }
      if (orders.length > 0) {
        setExpandedOrderId(orders[0].orderId);
      }
    }
  }, [isOpen, orders]);

  if (!isOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profileData));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyWallet = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(VODAFONE_CASH_WALLET_NUMBER);
      setCopiedWallet(true);
      setTimeout(() => setCopiedWallet(false), 2000);
    }
  };

  // 🌟 USER INTENT: Cancel order, show it as cancelled, and return items to inventory!
  const handleConfirmCancelOrder = (orderId: string) => {
    const res = cancelOrder(orderId, "تم إلغاء الطلب بناءً على رغبة العميل وإرجاع المنتجات للمخزون");
    if (res.success) {
      onUpdateOrders(res.updatedOrders);
      setCancelFeedback(lang === "ar" ? "تم إلغاء الطلب بنجاح وإرجاع كمية المنتجات للمخزن" : "Order cancelled and stock restored to warehouse!");
      setCancelModalOrderId(null);
      if (onRefreshData) onRefreshData();
      setTimeout(() => setCancelFeedback(null), 3500);
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" />

      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 animate-scale-in text-start">
          {/* Header */}
          <div className="px-5 py-4 bg-neutral-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black uppercase tracking-wide font-brand">
                  {lang === "ar" ? "حسابي وتتبع وإلغاء الطلبات" : "My Account & Orders"}
                </h2>
                <p className="text-[11px] text-neutral-300">
                  {lang === "ar"
                    ? "إدارة بيانات التوصيل، تتبع مراحل الشحن، وإلغاء الطلبات مع استرجاع المخزون"
                    : "Manage profile, track live shipments, and cancel orders"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab buttons */}
          <div className="flex border-b border-neutral-200 bg-neutral-50 px-4 pt-2">
            <button
              onClick={() => setActiveTab("orders")}
              className={`pb-3 px-4 text-xs font-black uppercase transition-all border-b-2 flex items-center gap-2 cursor-pointer font-brand ${
                activeTab === "orders" ? "border-neutral-950 text-neutral-950" : "border-transparent text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>
                {lang === "ar"
                  ? `طلباتي وتتبع الشحن (${orders.length})`
                  : `Orders & Tracking (${orders.length})`}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`pb-3 px-4 text-xs font-black uppercase transition-all border-b-2 flex items-center gap-2 cursor-pointer font-brand ${
                activeTab === "profile" ? "border-neutral-950 text-neutral-950" : "border-transparent text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <User className="w-4 h-4" />
              <span>{lang === "ar" ? "بياناتي المسجلة للشحن" : "Saved Delivery Profile"}</span>
            </button>
          </div>

          {cancelFeedback && (
            <div className="m-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-bold animate-bounce">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{cancelFeedback}</span>
            </div>
          )}

          {/* Tab content */}
          <div className="p-4 sm:p-6 max-h-[75vh] overflow-y-auto no-scrollbar">
            {activeTab === "orders" && (
              <div className="space-y-5">
                {orders.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                      <Package className="w-7 h-7 stroke-1" />
                    </div>
                    <h3 className="text-sm font-extrabold text-neutral-900 uppercase font-brand">
                      {lang === "ar" ? "لا توجد طلبات مسجلة بعد" : "No orders placed yet"}
                    </h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      {lang === "ar"
                        ? "عندما تؤكد أي طلب عبر المتجر سيظهر هنا فوراً مع مراحل تسلسل حالة الطلب وتتبع الشحن."
                        : "Your orders and live tracking progression will automatically appear here once confirmed."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const isExpanded = expandedOrderId === order.orderId;
                      const isCancelled = order.trackingStatus === "cancelled";
                      const hasVodafone = !!order.vodafoneSenderPhone;

                      return (
                        <div
                          key={order.orderId}
                          className={`border rounded-2xl overflow-hidden bg-white shadow-2xs transition-all ${
                            isCancelled ? "border-red-200 bg-red-50/20" : "border-neutral-200"
                          }`}
                        >
                          {/* Order Card Head */}
                          <div
                            onClick={() => setExpandedOrderId(isExpanded ? null : order.orderId)}
                            className="p-4 bg-neutral-50 hover:bg-neutral-100/70 cursor-pointer flex items-center justify-between border-b border-neutral-200/70 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                                  isCancelled ? "bg-red-600 text-white" : "bg-neutral-950 text-white"
                                }`}
                              >
                                {isCancelled ? <Ban className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-sm text-neutral-950 font-brand">
                                    {order.orderId}
                                  </span>
                                  {isCancelled ? (
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-red-100 text-red-700 rounded-md border border-red-200">
                                      {lang === "ar" ? "🚫 ملغي (تم استرجاع المخزون)" : "CANCELLED"}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md border border-emerald-200">
                                      {lang === "ar" ? "قيد التجهيز والشحن" : "ACTIVE"}
                                    </span>
                                  )}
                                  <span className="text-[11px] text-neutral-500 font-medium">
                                    {new Date(order.createdAt).toLocaleDateString("ar-EG", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <p className="text-xs text-neutral-600">
                                  {order.customer.fullName} • {order.governorateNameAr} • {order.items.length}{" "}
                                  {lang === "ar" ? "قطع" : "items"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span
                                className={`text-sm font-black font-brand ${
                                  isCancelled ? "line-through text-neutral-400" : "text-neutral-950"
                                }`}
                              >
                                {order.total.toFixed(2)} LE
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-neutral-500" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-neutral-500" />
                              )}
                            </div>
                          </div>

                          {/* Expanded Order Details */}
                          {isExpanded && (
                            <div className="p-4 sm:p-5 space-y-5 bg-white text-xs">
                              {/* If Cancelled: Show Big Alert */}
                              {isCancelled ? (
                                <div className="p-4 bg-red-50 border border-red-300 rounded-xl space-y-1.5 text-red-900">
                                  <div className="flex items-center gap-2 font-black text-sm">
                                    <Ban className="w-4 h-4 text-red-600" />
                                    <span>{lang === "ar" ? "هذا الطلب ملغي رسمياً" : "This order is cancelled"}</span>
                                  </div>
                                  <p className="text-xs text-red-700">
                                    {lang === "ar"
                                      ? "تم إلغاء الطلب وإعادة جميع القطع والكميات إلى مخزون المتجر بنجاح."
                                      : "Order was cancelled and items have been restored to store inventory."}
                                  </p>
                                  {order.cancelledAt && (
                                    <p className="text-[11px] text-red-500">
                                      {lang === "ar" ? "تاريخ الإلغاء: " : "Cancelled at: "}
                                      {new Date(order.cancelledAt).toLocaleString("ar-EG")}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                /* Live Tracking Progression Steps */
                                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <h4 className="font-black text-xs uppercase tracking-wider text-neutral-950 flex items-center gap-1.5 font-brand">
                                      <Truck className="w-4 h-4 text-red-600" />
                                      <span>
                                        {lang === "ar" ? "مراحل تسلسل الشحنة" : "Shipment Progress"}
                                      </span>
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">
                                      {lang === "ar"
                                        ? `التوصيل المتوقع: ${order.estimatedDelivery}`
                                        : `Est: ${order.estimatedDelivery}`}
                                    </span>
                                  </div>

                                  <div className="space-y-2.5 pt-1">
                                    <div className="flex items-center gap-2.5 text-neutral-800">
                                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                                        ✓
                                      </span>
                                      <span className="font-bold">
                                        1. {lang === "ar" ? "تم تسجيل وتأكيد الطلب وحجز القطع" : "Order Confirmed & Stock Reserved"}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-neutral-800">
                                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                                        ✓
                                      </span>
                                      <span className="font-bold">
                                        2. {lang === "ar" ? "جاري التجهيز والتغليف بمخزن سترة" : "Packaging at Sotra Hub"}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-neutral-400">
                                      <span className="w-5 h-5 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center font-bold text-[10px]">
                                        3
                                      </span>
                                      <span>
                                        3. {lang === "ar" ? "خروج الشحنة مع مندوب التوصيل" : "Out for delivery with courier"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Customer & Address Details */}
                              <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200 space-y-1.5">
                                <h5 className="font-extrabold text-neutral-900 uppercase">
                                  {lang === "ar" ? "بيانات الشحن والتسليم:" : "Delivery Information:"}
                                </h5>
                                <p className="text-neutral-800">
                                  <strong>{lang === "ar" ? "الاسم: " : "Name: "}</strong>
                                  {order.customer.fullName}
                                </p>
                                <p className="text-neutral-800 font-sans">
                                  <strong>{lang === "ar" ? "الهاتف: " : "Phone: "}</strong>
                                  {order.customer.phoneNumber}
                                </p>
                                <p className="text-neutral-800">
                                  <strong>{lang === "ar" ? "المحافظة والعنوان: " : "Address: "}</strong>
                                  {order.governorateNameAr} — {order.customer.detailedAddress}
                                </p>
                              </div>

                              {/* Items list */}
                              <div>
                                <h5 className="font-extrabold text-neutral-900 uppercase mb-2">
                                  {lang === "ar" ? "القطع المطلوبة في الشحنة:" : "Ordered Items:"}
                                </h5>
                                <div className="space-y-2">
                                  {order.items.map((item) => (
                                    <div
                                      key={item.id}
                                      className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 border border-neutral-200"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <img
                                          src={item.selectedColor.image}
                                          alt={item.title}
                                          className="w-9 h-11 object-cover rounded"
                                        />
                                        <div>
                                          <p className="font-bold text-neutral-900">{item.titleAr || item.title}</p>
                                          <p className="text-[10px] text-neutral-500">
                                            {item.selectedColor.nameAr} | مقاس {item.selectedSize} × {item.quantity}
                                          </p>
                                        </div>
                                      </div>
                                      <span className="font-black text-neutral-950 font-brand">
                                        {(item.price * item.quantity).toFixed(2)} LE
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Total & Cancel Order button */}
                              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-200">
                                <div className="flex items-center gap-2">
                                  <span className="text-neutral-500 font-bold">
                                    {lang === "ar" ? "المجموع الإجمالي:" : "Total:"}
                                  </span>
                                  <span className="text-base font-black text-neutral-950 font-brand">
                                    {order.total.toFixed(2)} LE
                                  </span>
                                </div>

                                {!isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => setCancelModalOrderId(order.orderId)}
                                    className="px-4 py-2 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 border border-red-200 rounded-xl font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>{lang === "ar" ? "إلغاء هذا الطلب واسترجاع المخزن" : "Cancel Order & Restock"}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 text-xs text-neutral-600 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    {lang === "ar"
                      ? "هذه البيانات تظهر تلقائياً في خانة الشحن بسطرين مع زر تعديل لتسهيل الطلب السريع."
                      : "Saved profile automatically populates the 2-line shipping summary in your cart."}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    {lang === "ar" ? "الاسم بالكامل *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="كريم محمد علي"
                    value={profileData.fullName}
                    onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "رقم الهاتف الأساسي *" : "Phone Number *"}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="01012345678"
                      value={profileData.phoneNumber}
                      onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black font-sans text-start"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {lang === "ar" ? "رقم هاتف إضافي (اختياري)" : "Secondary Phone"}
                    </label>
                    <input
                      type="tel"
                      placeholder="011xxxxxxxx"
                      value={profileData.secondaryPhone || ""}
                      onChange={(e) => setProfileData({ ...profileData, secondaryPhone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black font-sans text-start"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    {lang === "ar" ? "المحافظة *" : "Governorate *"}
                  </label>
                  <select
                    value={profileData.governorateId}
                    onChange={(e) => setProfileData({ ...profileData, governorateId: e.target.value })}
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
                        ? "المنطقة / الحي، اسم الشارع، رقم العمارة، الدور، رقم الشقة"
                        : "District, Street, Building, Floor, Apartment"
                    }
                    value={profileData.detailedAddress}
                    onChange={(e) => setProfileData({ ...profileData, detailedAddress: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white outline-none focus:border-black"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-neutral-950 hover:bg-black text-white text-xs sm:text-sm font-bold rounded-xl uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{lang === "ar" ? "حفظ وتحديث بيانات الشحن" : "Save Shipping Details"}</span>
                </button>

                {savedSuccess && (
                  <p className="text-xs text-center text-emerald-600 font-bold animate-bounce">
                    ✓ {lang === "ar" ? "تم حفظ بياناتك بنجاح!" : "Profile updated successfully!"}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Cancellation Confirmation Dialog */}
          {cancelModalOrderId && (
            <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-2xl border border-neutral-200 text-start space-y-3 animate-scale-in">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-extrabold text-neutral-900">
                  {lang === "ar" ? `هل أنت متأكد من إلغاء الطلب (${cancelModalOrderId})؟` : `Cancel Order ${cancelModalOrderId}?`}
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {lang === "ar"
                    ? "عند تأكيد الإلغاء سيظهر الطلب كملغي في حسابك وسيتم إرجاع جميع كميات المنتجات فوراً إلى مخزن المتجر."
                    : "Cancelling will update order status to cancelled and automatically return all items to inventory."}
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmCancelOrder(cancelModalOrderId)}
                    className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {lang === "ar" ? "نعم، إلغاء وإرجاع للمخزن" : "Yes, Cancel & Restock"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelModalOrderId(null)}
                    className="flex-1 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {lang === "ar" ? "تراجع" : "Keep Order"}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              {lang === "ar" ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
