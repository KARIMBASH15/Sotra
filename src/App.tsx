import React, { useState, useEffect, useMemo } from "react";
import { AnnouncementBar } from "./components/AnnouncementBar";
import { Header } from "./components/Header";
import { PromoBanner } from "./components/PromoBanner";
import { HeroCategorySlider } from "./components/HeroCategorySlider";
import { OfferCategoriesSection } from "./components/OfferCategoriesSection";
import { CategoryPills } from "./components/CategoryPills";
import { FilterBar } from "./components/FilterBar";
import { FilterDrawer } from "./components/FilterDrawer";
import { ProductCard } from "./components/ProductCard";
import { ProductModal } from "./components/ProductModal";
import { ProductDetailPage } from "./components/ProductDetailPage";
import { CategoryDetailPage } from "./components/CategoryDetailPage";
import { OfferCategoryDetailPage } from "./components/OfferCategoryDetailPage";
import { CartDrawer } from "./components/CartDrawer";
import { FastCheckoutModal } from "./components/FastCheckoutModal";
import { OrderSuccessModal } from "./components/OrderSuccessModal";
import { UserProfileModal } from "./components/UserProfileModal";
import { AdminPage } from "./components/AdminPage";
import { AdminPasswordModal } from "./components/AdminPasswordModal";
import { SearchModal } from "./components/SearchModal";
import { NavigationMenuDrawer } from "./components/NavigationMenuDrawer";
import { SizeGuideModal } from "./components/SizeGuideModal";
import { ImageLightbox } from "./components/ImageLightbox";
import { Footer } from "./components/Footer";
import { MobileBottomNav } from "./components/MobileBottomNav";

import {
  AdminData,
  BannerSlide,
  CartItem,
  ColorVariant,
  FilterState,
  Order,
  Product,
  PromoCode,
} from "./types";
import {
  loadAdminData,
  saveAdminData,
  loadCart,
  saveCart,
  loadOrders,
} from "./utils/storage";

export default function App() {
  // --- Persistent States ---
  const [adminData, setAdminData] = useState<AdminData>(() => loadAdminData());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  // --- UI Navigation State ---
  const [currentView, setCurrentView] = useState<"home" | "category-detail" | "offer-category-detail" | "product-detail">("home");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedOfferCategoryId, setSelectedOfferCategoryId] = useState<string>("");
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);

  // --- Modals State ---
  const [activeProductModal, setActiveProductModal] = useState<{ product: Product; selectedColorIndex: number } | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFastCheckoutOpen, setIsFastCheckoutOpen] = useState(false);
  const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAdminPasswordOpen, setIsAdminPasswordOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // --- Lightbox ---
  const [lightboxState, setLightboxState] = useState<{ isOpen: boolean; images: string[]; startIndex: number }>({
    isOpen: false,
    images: [],
    startIndex: 0,
  });

  // --- Applied Promo in session ---
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);

  // --- Filters & Sorting ---
  const [layoutCols, setLayoutCols] = useState(2);
  const [filters, setFilters] = useState<FilterState>({
    category: "all",
    sizes: [],
    colors: [],
    fit: [],
    maxPrice: 1200,
    onlyDiscounted: false,
    onlyInStock: false,
    sortBy: "featured",
  });

  const lang: "ar" | "en" = "ar";

  // Synchronize storage
  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // Refresh latest data from storage
  const handleRefreshData = () => {
    setAdminData(loadAdminData());
    setOrders(loadOrders());
  };

  // Cart operations
  const handleAddToCart = (product: Product, selectedColor: ColorVariant, size: string, quantity: number = 1) => {
    const itemId = `${product.id}-${selectedColor.name}-${size}`;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.id === itemId);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          title: product.title,
          titleAr: product.titleAr,
          price: product.price,
          selectedColor,
          selectedSize: size,
          quantity,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleQuickOrderNow = (product: Product, selectedColor: ColorVariant, size: string) => {
    const itemId = `${product.id}-${selectedColor.name}-${size}`;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.id === itemId);
      if (idx >= 0) {
        return prev;
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          title: product.title,
          titleAr: product.titleAr,
          price: product.price,
          selectedColor,
          selectedSize: size,
          quantity: 1,
        },
      ];
    });
    setIsFastCheckoutOpen(true);
  };

  const handleUpdateCartQty = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(id);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item)));
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Filtering products for Home View
  const filteredHomeProducts = useMemo(() => {
    let result = adminData.products.filter((p) => {
      if (selectedCategoryId !== "all" && p.category !== selectedCategoryId) return false;
      if (filters.sizes.length > 0 && !filters.sizes.some((s) => p.sizes.includes(s))) return false;
      if (filters.colors.length > 0 && !filters.colors.some((c) => p.colors.some((pc) => pc.name === c))) return false;
      if (filters.fit.length > 0 && !filters.fit.includes(p.fit)) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.onlyDiscounted && !p.originalPrice) return false;
      if (filters.onlyInStock && !p.inStock) return false;
      return true;
    });

    if (filters.sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === "newest") {
      result = [...result].sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    } else if (filters.sortBy === "discount") {
      result = [...result].sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    }

    return result;
  }, [adminData.products, selectedCategoryId, filters]);

  const activeFiltersCount =
    (filters.sizes.length > 0 ? 1 : 0) +
    (filters.colors.length > 0 ? 1 : 0) +
    (filters.fit.length > 0 ? 1 : 0) +
    (filters.onlyDiscounted ? 1 : 0) +
    (filters.onlyInStock ? 1 : 0) +
    (filters.maxPrice < 1200 ? 1 : 0);

  // Handlers for Views
  const handleOpenCategoryDetail = (catId: string) => {
    setSelectedCategoryId(catId);
    setCurrentView("category-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenOfferCategoryDetail = (catId: string) => {
    setSelectedOfferCategoryId(catId);
    setCurrentView("offer-category-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dedicated product page handler (User requested dedicated page, not popup)
  const handleOpenProductDetail = (product: Product) => {
    setSelectedProductForDetail(product);
    setCurrentView("product-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBannerClick = (banner: BannerSlide) => {
    if (banner.targetType === "product" && banner.targetProduct) {
      const prod = adminData.products.find((p) => p.id === banner.targetProduct);
      if (prod) {
        handleOpenProductDetail(prod);
        return;
      }
    }
    if (banner.targetType === "offer_category") {
      const targetId = banner.targetOfferCategory || banner.targetCategory;
      if (targetId) {
        handleOpenOfferCategoryDetail(targetId);
        return;
      }
    }
    if (banner.targetCategory) {
      handleOpenCategoryDetail(banner.targetCategory);
    }
  };

  const handleOpenProductModal = (product: Product, _selectedColorIndex: number = 0) => {
    // Open full dedicated page
    handleOpenProductDetail(product);
  };

  const handleOpenLightbox = (images: string[], startIndex: number = 0) => {
    setLightboxState({ isOpen: true, images, startIndex });
  };

  const handleOrderSuccess = (order: Order) => {
    setLastPlacedOrder(order);
    const updated = [order, ...orders];
    setOrders(updated);
    localStorage.setItem("sotra_orders", JSON.stringify(updated));
    setCart([]);
    setIsFastCheckoutOpen(false);
    setIsCartOpen(false);
    setIsOrderSuccessOpen(true);
    // Reload admin data for updated inventory
    setAdminData(loadAdminData());
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 font-arabic antialiased selection:bg-neutral-950 selection:text-white pb-14 sm:pb-0">
      {/* Top Announcement Strip */}
      <AnnouncementBar lang={lang} />

      {/* Main App Header */}
      <Header
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMenu={() => setIsNavMenuOpen(true)}
        onOpenAdmin={() => setIsAdminPasswordOpen(true)}
        onSelectCategory={(catId) => {
          setSelectedCategoryId(catId);
          setCurrentView(catId === "all" ? "home" : "category-detail");
        }}
        lang={lang}
      />

      {/* VIEW ROUTING */}
      {currentView === "home" && (
        <main className="animate-fade-in">
          {/* 3D Auto-Rotating Promo Banner with Link to Category, Offer Category, or Product */}
          <PromoBanner
            banners={adminData.banners}
            onSelectCategory={handleOpenCategoryDetail}
            onBannerClick={handleBannerClick}
            lang={lang}
          />

          {/* 3D Modern Category Carousel Slider */}
          <HeroCategorySlider
            categories={adminData.categories}
            onSelectCategory={handleOpenCategoryDetail}
            lang={lang}
          />

          {/* Offer Categories Carousel */}
          <OfferCategoriesSection
            offerCategories={adminData.offerCategories}
            products={adminData.products}
            onSelectOfferCategory={handleOpenOfferCategoryDetail}
            onOpenOfferCategoryPage={handleOpenOfferCategoryDetail}
            onOpenProductModal={handleOpenProductDetail}
            onQuickAdd={handleAddToCart}
            onQuickOrderNow={handleQuickOrderNow}
            onOpenLightbox={handleOpenLightbox}
            lang={lang}
          />

          {/* Category Quick Pills */}
          <CategoryPills
            selectedCategory={selectedCategoryId}
            onSelectCategory={(catId) => setSelectedCategoryId(catId)}
            lang={lang}
          />

          {/* Filter & View Toolbar */}
          <FilterBar
            productsCount={filteredHomeProducts.length}
            layoutCols={layoutCols}
            onChangeLayout={(cols) => setLayoutCols(cols)}
            onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
            activeFiltersCount={activeFiltersCount}
            filters={filters}
            onSortChange={(sortBy) => setFilters({ ...filters, sortBy })}
            lang={lang}
          />

          {/* Products Grid */}
          <section className="max-w-7xl mx-auto px-3 sm:px-6 py-6 text-start">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-5 bg-[#dc2626] rounded-full" />
                <h2 className="text-base sm:text-lg font-black uppercase tracking-wide text-neutral-950 font-brand">
                  {selectedCategoryId === "all"
                    ? lang === "ar"
                      ? "جميع التشكيلات والمنتجات"
                      : "ALL PRODUCTS & DROPS"
                    : adminData.categories.find((c) => c.id === selectedCategoryId)?.nameAr || selectedCategoryId}
                </h2>
                <span className="text-xs font-bold text-neutral-400 font-brand">
                  ({filteredHomeProducts.length})
                </span>
              </div>
            </div>

            {filteredHomeProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-neutral-200 shadow-2xs my-4">
                <h3 className="text-base font-bold text-neutral-800">
                  {lang === "ar" ? "لا توجد منتجات تطابق اختياراتك حالياً" : "No items match your criteria"}
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {lang === "ar" ? "جرب تعديل الفلاتر أو السعر الأقصى" : "Try clearing filters to see all available drops"}
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      category: "all",
                      sizes: [],
                      colors: [],
                      fit: [],
                      maxPrice: 1200,
                      onlyDiscounted: false,
                      onlyInStock: false,
                      sortBy: "featured",
                    })
                  }
                  className="mt-4 px-4 py-2 bg-neutral-950 text-white text-xs font-black uppercase rounded-xl font-brand cursor-pointer"
                >
                  {lang === "ar" ? "إعادة ضبط جميع الفلاتر" : "Reset All Filters"}
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-3 sm:gap-6 ${
                  layoutCols === 1
                    ? "grid-cols-1 max-w-xl mx-auto"
                    : layoutCols === 2
                    ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                }`}
              >
                {filteredHomeProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenProductModal={() => handleOpenProductDetail(product)}
                    onQuickAdd={handleAddToCart}
                    onQuickOrderNow={handleQuickOrderNow}
                    onOpenLightbox={handleOpenLightbox}
                    layoutCols={layoutCols}
                    lang={lang}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {currentView === "category-detail" && (
        <CategoryDetailPage
          category={
            adminData.categories.find((c) => c.id === selectedCategoryId) || {
              id: "all",
              name: "All",
              nameAr: "الكل",
              image: "",
            }
          }
          allCategories={adminData.categories}
          products={adminData.products}
          onSelectCategory={(catId) => setSelectedCategoryId(catId)}
          onOpenProductModal={(p) => handleOpenProductDetail(p)}
          onQuickAdd={handleAddToCart}
          onQuickOrderNow={handleQuickOrderNow}
          onBackToHome={() => setCurrentView("home")}
          onOpenLightbox={handleOpenLightbox}
          lang={lang}
        />
      )}

      {currentView === "offer-category-detail" && (
        <OfferCategoryDetailPage
          offerCategory={
            adminData.offerCategories.find((oc) => oc.id === selectedOfferCategoryId) ||
            adminData.offerCategories[0]
          }
          allOfferCategories={adminData.offerCategories}
          products={adminData.products}
          onSelectOfferCategory={(catId) => setSelectedOfferCategoryId(catId)}
          onOpenProductModal={(p) => handleOpenProductDetail(p)}
          onQuickAdd={handleAddToCart}
          onQuickOrderNow={handleQuickOrderNow}
          onBackToHome={() => setCurrentView("home")}
          onOpenLightbox={handleOpenLightbox}
          lang={lang}
        />
      )}

      {currentView === "product-detail" && selectedProductForDetail && (
        <ProductDetailPage
          product={selectedProductForDetail}
          allProducts={adminData.products}
          relatedProducts={adminData.products.filter(
            (p) => p.category === selectedProductForDetail.category && p.id !== selectedProductForDetail.id
          )}
          onSelectProduct={(p) => setSelectedProductForDetail(p)}
          onAddToCart={handleAddToCart}
          onQuickOrderNow={handleQuickOrderNow}
          onBack={() => setCurrentView("home")}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          onOpenLightbox={handleOpenLightbox}
          lang={lang}
        />
      )}

      {/* Footer with 10-click secret admin entry */}
      <Footer
        onOpenAdmin={() => setIsAdminPasswordOpen(true)}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        lang={lang}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={
          currentView === "home"
            ? "home"
            : currentView === "category-detail"
            ? "categories"
            : "home"
        }
        onSelectTab={(tab) => {
          if (tab === "home") setCurrentView("home");
          if (tab === "categories") handleOpenCategoryDetail("tops");
          if (tab === "cart") setIsCartOpen(true);
          if (tab === "profile") setIsProfileOpen(true);
          if (tab === "admin") setIsAdminPasswordOpen(true);
        }}
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        lang={lang}
      />

      {/* MODALS & DRAWERS */}

      {/* 1. Product Quick View & Order Modal (if used) */}
      {activeProductModal && (
        <ProductModal
          isOpen={true}
          onClose={() => setActiveProductModal(null)}
          product={activeProductModal.product}
          initialColorIndex={activeProductModal.selectedColorIndex}
          onAddToCart={handleAddToCart}
          onQuickOrderNow={handleQuickOrderNow}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          onOpenLightbox={handleOpenLightbox}
          onOpenFullDetail={handleOpenProductDetail}
          lang={lang}
        />
      )}

      {/* 2. Cart Drawer with Compact 2-Line Shipping Box & Promo Code */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsFastCheckoutOpen(true);
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        coupons={adminData.coupons}
        appliedCoupon={appliedPromo}
        onApplyCoupon={(coupon) => {
          setAppliedPromo(coupon);
        }}
        lang={lang}
      />

      {/* 3. Fast Checkout Modal with Vodafone Cash, Shipping Transfer input & Stock Deduction */}
      <FastCheckoutModal
        isOpen={isFastCheckoutOpen}
        onClose={() => setIsFastCheckoutOpen(false)}
        items={cart}
        onOrderSuccess={handleOrderSuccess}
        coupons={adminData.coupons}
        initialCoupon={appliedPromo}
        lang={lang}
      />

      {/* 4. Order Placed Confirmation Modal with Live Tracking & WhatsApp */}
      <OrderSuccessModal
        order={lastPlacedOrder}
        isOpen={isOrderSuccessOpen}
        onClose={() => setIsOrderSuccessOpen(false)}
        onOpenProfile={() => setIsProfileOpen(true)}
        lang={lang}
      />

      {/* 5. User Account Modal with Live Tracking & Cancel Order (Restock to Inventory) */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        orders={orders}
        onUpdateOrders={(up) => {
          setOrders(up);
          localStorage.setItem("sotra_orders", JSON.stringify(up));
        }}
        onRefreshData={handleRefreshData}
        lang={lang}
      />

      {/* 6. Admin Password Modal (Secret Password: admin) */}
      <AdminPasswordModal
        isOpen={isAdminPasswordOpen}
        onClose={() => setIsAdminPasswordOpen(false)}
        onSuccess={() => {
          setIsAdminPasswordOpen(false);
          setIsAdminOpen(true);
        }}
        lang={lang}
      />

      {/* 7. Admin Panel with Products, Categories, Offer Categories, Banners, Inventory, and Orders */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        adminData={adminData}
        orders={orders}
        onUpdateAdminData={(newData) => {
          setAdminData(newData);
          saveAdminData(newData);
        }}
        onUpdateOrders={(newOrders) => {
          setOrders(newOrders);
          localStorage.setItem("sotra_orders", JSON.stringify(newOrders));
        }}
        lang={lang}
      />

      {/* 8. Slide-over Filter & Sort Drawer */}
      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        filters={filters}
        onUpdateFilters={(f) => setFilters(f)}
        onResetFilters={() =>
          setFilters({
            category: "all",
            sizes: [],
            colors: [],
            fit: [],
            maxPrice: 1200,
            onlyDiscounted: false,
            onlyInStock: false,
            sortBy: "featured",
          })
        }
        totalFilteredCount={filteredHomeProducts.length}
        lang={lang}
      />

      {/* 9. Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={adminData.products}
        onOpenProductModal={(p) => handleOpenProductDetail(p)}
        lang={lang}
      />

      {/* 10. Navigation Menu Side-Drawer */}
      <NavigationMenuDrawer
        isOpen={isNavMenuOpen}
        onClose={() => setIsNavMenuOpen(false)}
        categories={adminData.categories}
        offerCategories={adminData.offerCategories}
        onSelectCategory={handleOpenCategoryDetail}
        onSelectOfferCategory={handleOpenOfferCategoryDetail}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenAdmin={() => setIsAdminPasswordOpen(true)}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        lang={lang}
      />

      {/* 11. Official Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        lang={lang}
      />

      {/* 12. Image Zoom Lightbox */}
      <ImageLightbox
        isOpen={lightboxState.isOpen}
        onClose={() => setLightboxState({ ...lightboxState, isOpen: false })}
        images={lightboxState.images}
        startIndex={lightboxState.startIndex}
      />
    </div>
  );
}
