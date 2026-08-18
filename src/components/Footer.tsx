import React from "react";
import { Truck, ShieldCheck, RefreshCw, MessageSquare, Phone, MapPin } from "lucide-react";

interface FooterProps {
  onOpenAdmin?: () => void;
  onOpenSizeGuide: () => void;
  onOpenProfile: () => void;
  lang: "ar" | "en";
}

export const Footer: React.FC<FooterProps> = ({
  onOpenSizeGuide,
  onOpenProfile,
  lang,
}) => {
  return (
    <footer className="bg-neutral-950 text-white border-t border-neutral-800 text-start pt-12 pb-24 sm:pb-12">
      {/* Guarantees Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 border-b border-neutral-800/80">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-red-500 flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold uppercase font-brand">
                {lang === "ar" ? "شحن سريع لكافة المحافظات" : "Fast Egypt Shipping"}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {lang === "ar" ? "توصيل خلال 24 - 72 ساعة لباب بيتك" : "Delivery in 24 - 72 hours"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold uppercase font-brand">
                {lang === "ar" ? "معاينة واستبدال فوري" : "Easy Exchange & Returns"}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {lang === "ar" ? "افتح وعاين الخامات والمقاس مع المندوب" : "Inspect quality before payment"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400 flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold uppercase font-brand">
                {lang === "ar" ? "أفضل الخامات التركية والعالمية" : "Premium International Fabrics"}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {lang === "ar" ? "أقمشة مستوردة ومصنوعة بأعلى مقاييس الجودة" : "Imported premium materials"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-blue-400 flex-shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold uppercase font-brand">
                {lang === "ar" ? "دعم واتساب مباشر 24/7" : "24/7 Customer Care"}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {lang === "ar" ? "خدمة العملاء: 0100000000" : "Direct WhatsApp: 0100000000"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 select-none">
            <span className="font-black text-xl tracking-wider font-brand text-white">
              SOTRA
            </span>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-red-600 text-white rounded shadow-xs">
              FASHION
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-arabic">
            سترة فاشون (SOTRA FASHION) — أفضل الخامات التركية والعالمية في الملابس والأزياء العصرية بأعلى معايير الجودة والتصنيع الفاخر.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3 font-brand">
            {lang === "ar" ? "روابط سريعة" : "Quick Links"}
          </h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li>
              <button onClick={onOpenProfile} className="hover:text-white transition-colors cursor-pointer">
                {lang === "ar" ? "حسابي وتتبع وإلغاء الطلبات" : "My Account & Orders"}
              </button>
            </li>
            <li>
              <button onClick={onOpenSizeGuide} className="hover:text-white transition-colors cursor-pointer">
                {lang === "ar" ? "دليل المقاسات والأوزان" : "Official Size Guide"}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3 font-brand">
            {lang === "ar" ? "طرق الدفع والتأكيد" : "Payment & Dispatch"}
          </h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span>فودافون كاش (Vodafone Cash: 0100000000)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>الدفع عند الاستلام والمعاينة (COD)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>إنستاباي (InstaPay)</span>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3 font-brand">
            {lang === "ar" ? "تواصل معنا" : "Contact Us"}
          </h4>
          <p className="text-xs text-neutral-400 flex items-center gap-2">
            <Phone className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <a href="tel:0100000000" className="font-mono text-neutral-200 hover:text-white transition-colors">
              0100000000
            </a>
          </p>
          <p className="text-xs text-neutral-400 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <span>مرسي مطروح بجوار فرع بين سبورت</span>
          </p>
        </div>
      </div>

      {/* Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-500">
        <span>© {new Date().getFullYear()} SOTRA FASHION MEN. All Rights Reserved.</span>
        <span>صُنعت بكل فخر في مصر 🇪🇬</span>
      </div>
    </footer>
  );
};
