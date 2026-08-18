import React, { useState } from "react";
import { X, Ruler, HelpCircle } from "lucide-react";

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: "ar" | "en";
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose, lang }) => {
  const [activeUnit, setActiveUnit] = useState<"cm" | "in">("cm");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" />

      <div className="min-h-full flex items-center justify-center p-4">
        <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 animate-scale-in text-start">
          {/* Header */}
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
            <div className="flex items-center gap-2">
              <Ruler className="w-5 h-5 text-neutral-900" />
              <h2 className="text-base font-extrabold uppercase tracking-wide text-neutral-900 font-brand">
                {lang === "ar" ? "دليل مقاسات سترة فاشون (SOTRA SIZE GUIDE)" : "Sotra Official Size Guide"}
              </h2>
            </div>
            <button onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-black">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <p className="text-neutral-600 font-bold">
                {lang === "ar" ? "القياسات بالمتر والأوزان التقريبية:" : "Measurements and estimated weights:"}
              </p>
              <div className="flex bg-neutral-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveUnit("cm")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    activeUnit === "cm" ? "bg-black text-white" : "text-neutral-600"
                  }`}
                >
                  CM / KG
                </button>
                <button
                  onClick={() => setActiveUnit("in")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    activeUnit === "in" ? "bg-black text-white" : "text-neutral-600"
                  }`}
                >
                  INCHES
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-neutral-200 rounded-xl">
              <table className="w-full text-center border-collapse">
                <thead className="bg-neutral-900 text-white font-extrabold font-brand">
                  <tr>
                    <th className="p-2.5 border-b border-neutral-800">المقاس (Size)</th>
                    <th className="p-2.5 border-b border-neutral-800">محيط الصدر</th>
                    <th className="p-2.5 border-b border-neutral-800">محيط الخصر</th>
                    <th className="p-2.5 border-b border-neutral-800">الوزن المناسب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 font-bold">
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">S</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "92 - 97 سم" : '36 - 38"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "74 - 79 سم" : '29 - 31"'}</td>
                    <td className="p-2.5 text-neutral-600">55 - 68 كجم</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">M</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "98 - 103 سم" : '38 - 40"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "80 - 85 سم" : '31 - 33"'}</td>
                    <td className="p-2.5 text-neutral-600">69 - 80 كجم</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">L</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "104 - 109 سم" : '41 - 43"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "86 - 91 سم" : '34 - 36"'}</td>
                    <td className="p-2.5 text-neutral-600">81 - 92 كجم</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">XL</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "110 - 116 سم" : '43 - 45"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "92 - 97 سم" : '36 - 38"'}</td>
                    <td className="p-2.5 text-neutral-600">93 - 105 كجم</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">XXL</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "117 - 124 سم" : '46 - 49"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "98 - 105 سم" : '39 - 41"'}</td>
                    <td className="p-2.5 text-neutral-600">106 - 120 كجم</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 bg-neutral-50 font-black font-brand">3XL</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "125 - 132 سم" : '49 - 52"'}</td>
                    <td className="p-2.5">{activeUnit === "cm" ? "106 - 114 سم" : '42 - 45"'}</td>
                    <td className="p-2.5 text-neutral-600">121+ كجم</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-[11px] leading-relaxed">
              💡 <strong>نصيحة اختيار المقاس:</strong> إذا كنت تفضل القصة الرياضية المجسمة المشدودة على العضلات
              (Muscle Fit) اختر مقاسك المعتاد، وإذا كنت تفضل الإحساس الواسع والمريح (Oversized) اختر مقاساً أكبر بدرجة.
            </div>
          </div>

          <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
            <button onClick={onClose} className="px-5 py-2 bg-neutral-900 text-white rounded-xl font-bold text-xs">
              فهمت، إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
