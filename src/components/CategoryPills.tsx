import React from "react";

interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
  lang: "ar" | "en";
}

const TABS = [
  { id: "all", labelEn: "View All", labelAr: "الكل" },
  { id: "tops", labelEn: "Tops", labelAr: "توبس وتيشيرتات" },
  { id: "compressions", labelEn: "Compressions", labelAr: "كومبريشن ضغط" },
  { id: "tanks", labelEn: "Tanks", labelAr: "تانكات وكت" },
  { id: "bottoms", labelEn: "Bottoms", labelAr: "شورتات وبنطلونات" },
  { id: "hoodies", labelEn: "Hoodies", labelAr: "هوديز وجاكتات" },
  { id: "sale", labelEn: "Sale & Offers", labelAr: "العروض والتخفيضات" },
];

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  selectedCategory,
  onSelectCategory,
  lang,
}) => {
  return (
    <div className="border-b border-neutral-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-3">
          {TABS.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-pill-${tab.id}`}
                onClick={() => onSelectCategory(tab.id)}
                className={`text-sm sm:text-base font-bold whitespace-nowrap pb-2 pt-1 transition-all relative cursor-pointer ${
                  isActive ? "text-neutral-950 font-black" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {lang === "ar" ? tab.labelAr : tab.labelEn}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-neutral-950 rounded-full animate-fade-in" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
