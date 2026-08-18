import React, { useState, useRef } from "react";
import { Search, User, ShoppingBag, Globe } from "lucide-react";

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onGoHome: () => void;
  lang: "ar" | "en";
  onToggleLang?: () => void;
  onSelectCategory?: (catId: string) => void;
  isVisible?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenMenu,
  onOpenProfile,
  onOpenAdmin,
  onGoHome,
  lang,
  onToggleLang,
  isVisible = true,
}) => {
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleLogoClick = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    if (nextCount >= 10) {
      setClickCount(0);
      onOpenAdmin();
    } else {
      // If single click or less than 10, also navigate home if it's the first click
      if (nextCount === 1) {
        onGoHome();
      }
      timerRef.current = setTimeout(() => {
        setClickCount(0);
      }, 3500);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200 transition-all duration-300 ease-in-out shadow-xs ${
        isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between">
        {/* Left Side: Navigation & Search */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            id="btn-nav-menu"
            onClick={onOpenMenu}
            aria-label="Open menu"
            className="p-2 text-neutral-900 hover:text-black hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
          >
            <div className="w-5 flex flex-col gap-1.5 items-start">
              <span className="w-5 h-[2px] bg-neutral-900 rounded-full" />
              <span className="w-3.5 h-[2px] bg-neutral-900 rounded-full" />
            </div>
          </button>
          <button
            id="btn-search"
            onClick={onOpenSearch}
            aria-label="Search products"
            className="p-2 text-neutral-900 hover:text-black hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Center: Brand Logo with 10-Click Secret Admin Trigger */}
        <div className="flex items-center justify-center">
          <button
            id="header-brand-logo"
            onClick={handleLogoClick}
            className="flex flex-col items-center group cursor-pointer select-none relative"
            title={clickCount > 0 && clickCount < 10 ? `نقرة ${clickCount}/10` : "SOTRA FASHION"}
          >
            <span className="font-brand font-black text-2xl sm:text-3xl tracking-[0.22em] text-neutral-950 group-hover:opacity-85 transition-opacity uppercase leading-none">
              SOTRA
            </span>
            <span className="text-[9px] font-black tracking-[0.35em] text-[#dc2626] uppercase -mt-0.5 group-hover:text-neutral-900 transition-colors">
              FASHION
            </span>
          </button>
        </div>

        {/* Right Side: Language, Profile, Cart */}
        <div className="flex items-center gap-1 sm:gap-2">
          {onToggleLang && (
            <button
              id="btn-lang-toggle"
              onClick={onToggleLang}
              className="hidden md:flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-full transition-colors cursor-pointer"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "EN" : "عربي"}</span>
            </button>
          )}

          <button
            id="btn-user-profile"
            onClick={onOpenProfile}
            aria-label="User account"
            className="p-2 text-neutral-900 hover:text-black hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
            title={lang === "ar" ? "حسابي وتتبع الطلبات" : "My Account & Orders"}
          >
            <User className="w-5 h-5 stroke-[2.2]" />
          </button>

          <button
            id="btn-cart-bag"
            onClick={onOpenCart}
            aria-label="Shopping bag"
            className="relative p-2 text-neutral-900 hover:text-black hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
            title={lang === "ar" ? "حقيبة التسوق" : "Shopping Bag"}
          >
            <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#dc2626] text-[10px] font-bold text-white shadow-xs animate-scale-in font-brand">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
