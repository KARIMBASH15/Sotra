import { AdminData, CartItem, ColorVariant, Order, OrderStatus, Product, PromoCode } from "../types";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_OFFER_CATEGORIES,
  DEFAULT_BANNERS,
  DEFAULT_COUPONS,
} from "../data/defaultData";
import { SOTRA_PRODUCT_PLACEHOLDER, SOTRA_BANNER_PLACEHOLDER } from "../assets/placeholder";

export const STORAGE_KEYS = {
  ADMIN_DATA: "sotra_admin_data_v3",
  CART: "sotra_cart_v3",
  ORDERS: "sotra_orders_v3",
  PROFILE: "sotra_profile_v3",
  COUPONS: "sotra_coupons_v3",
};

export function getInvKey(colorNameAr?: string, colorName?: string, size?: string): string {
  const col = (colorNameAr || colorName || "عام").trim();
  const sz = (size || "مقاس واحد").trim();
  return `${col}__${sz}`;
}

export function sanitizeImageUrl(url?: string, fallback: string = SOTRA_PRODUCT_PLACEHOLDER): string {
  if (!url || typeof url !== "string" || url.includes("images.unsplash.com")) {
    return fallback;
  }
  return url;
}

export function normalizeProduct(p: any): Product {
  const rawColors = Array.isArray(p.colors) && p.colors.length > 0
    ? p.colors
    : [{ name: "Black", nameAr: "أسود", colorCode: "#111111", image: SOTRA_PRODUCT_PLACEHOLDER }];

  const safeColors = rawColors.map((col: any) => ({
    ...col,
    image: sanitizeImageUrl(col.image, SOTRA_PRODUCT_PLACEHOLDER),
    backImage: col.backImage ? sanitizeImageUrl(col.backImage, SOTRA_PRODUCT_PLACEHOLDER) : undefined,
  }));

  const safeSizes = Array.isArray(p.sizes) && p.sizes.length > 0
    ? p.sizes
    : ["S", "M", "L", "XL", "XXL"];

  return {
    ...p,
    colors: safeColors,
    sizes: safeSizes,
    features: Array.isArray(p.features) ? p.features : [],
    featuresAr: Array.isArray(p.featuresAr) ? p.featuresAr : [],
    inventory: p.inventory && typeof p.inventory === "object" ? p.inventory : {},
  };
}

export function loadAdminData(): AdminData {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_DATA);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const rawProducts = Array.isArray(parsed.products) && parsed.products.length
          ? parsed.products
          : DEFAULT_PRODUCTS;

        const normalizedProducts = rawProducts.map(normalizeProduct);

        const rawCategories = Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : DEFAULT_CATEGORIES;
        const rawOfferCategories = Array.isArray(parsed.offerCategories) && parsed.offerCategories.length ? parsed.offerCategories : DEFAULT_OFFER_CATEGORIES;
        const rawBanners = Array.isArray(parsed.banners) && parsed.banners.length ? parsed.banners : DEFAULT_BANNERS;

        return {
          categories: rawCategories.map((c: any) => ({ ...c, image: sanitizeImageUrl(c.image, SOTRA_BANNER_PLACEHOLDER) })),
          offerCategories: rawOfferCategories.map((oc: any) => ({ ...oc, image: sanitizeImageUrl(oc.image, SOTRA_BANNER_PLACEHOLDER) })),
          products: normalizedProducts,
          banners: rawBanners.map((b: any) => ({ ...b, image: sanitizeImageUrl(b.image, SOTRA_BANNER_PLACEHOLDER) })),
          coupons: Array.isArray(parsed.coupons) && parsed.coupons.length ? parsed.coupons : structuredClone(DEFAULT_COUPONS),
          updatedAt: parsed.updatedAt || Date.now(),
        };
      }
    }
  } catch (e) {
    console.warn("Could not read admin data from localStorage, falling back to defaults", e);
  }

  const initialData: AdminData = {
    categories: structuredClone(DEFAULT_CATEGORIES),
    offerCategories: structuredClone(DEFAULT_OFFER_CATEGORIES),
    products: structuredClone(DEFAULT_PRODUCTS),
    banners: structuredClone(DEFAULT_BANNERS),
    coupons: structuredClone(DEFAULT_COUPONS),
    updatedAt: Date.now(),
  };
  saveAdminData(initialData);
  return initialData;
}

export function saveAdminData(data: AdminData): void {
  try {
    data.updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEYS.ADMIN_DATA, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save admin data to localStorage", e);
  }
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Could not load cart from localStorage", e);
  }
  return [];
}

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  } catch (e) {
    console.error("Failed to save cart to localStorage", e);
  }
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Could not load orders from localStorage", e);
  }
  return [];
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  } catch (e) {
    console.error("Failed to save orders to localStorage", e);
  }
}

/**
 * Returns available stock for a given product variant (color + size)
 */
export function getVariantStock(product: Product, color?: ColorVariant, size?: string): number {
  if (!product.inventory || Object.keys(product.inventory).length === 0) {
    return product.inStock ? 10 : 0;
  }
  if (!color || !size) {
    // Return sum of all inventory
    return Object.values(product.inventory).reduce((sum, item) => sum + (Number(item?.qty) || 0), 0);
  }
  const key = getInvKey(color.nameAr, color.name, size);
  if (product.inventory[key] !== undefined && product.inventory[key] !== null) {
    return Number(product.inventory[key]?.qty) || 0;
  }
  // Try fallback key with english name
  const fallbackKey = `${color.name}__${size}`;
  if (product.inventory[fallbackKey] !== undefined) {
    return Number(product.inventory[fallbackKey]?.qty) || 0;
  }
  return 0;
}

/**
 * Check if variant is low in stock (exactly 1 left as per prompt: "اذا متبقي قطعه اكتب قريب النفاذ")
 */
export function isLowStock(qty: number): boolean {
  return qty === 1;
}

/**
 * Check if variant is out of stock (0 or less: "واذا لا يوجد بالمخزن اخفي المقاس او اللون تلقائي")
 */
export function isOutOfStock(qty: number): boolean {
  return qty <= 0;
}

/**
 * Deduct inventory when order is completed
 */
export function decrementInventory(orderItems: CartItem[]): void {
  const adminData = loadAdminData();
  let changed = false;

  orderItems.forEach((item) => {
    const product = adminData.products.find((p) => p.id === item.productId);
    if (!product) return;
    if (!product.inventory) product.inventory = {};

    const key = getInvKey(item.selectedColor.nameAr, item.selectedColor.name, item.selectedSize);
    const currentEntry = product.inventory[key];
    const currentQty = currentEntry && typeof currentEntry.qty === "number" ? currentEntry.qty : 10;
    const nextQty = Math.max(0, currentQty - (Number(item.quantity) || 1));

    product.inventory[key] = {
      qty: nextQty,
      wholesalePrice: currentEntry?.wholesalePrice || 0,
      salePrice: currentEntry?.salePrice || item.price,
    };

    // Check if total product qty is 0, update inStock flag
    const totalRemaining = Object.values(product.inventory).reduce((acc, cur) => acc + (Number(cur?.qty) || 0), 0);
    product.inStock = totalRemaining > 0;
    changed = true;
  });

  if (changed) {
    saveAdminData(adminData);
  }
}

/**
 * Restore inventory when an order is cancelled: "ويرجع الكمية للمخزن"
 */
export function restoreInventory(orderItems: CartItem[]): void {
  const adminData = loadAdminData();
  let changed = false;

  orderItems.forEach((item) => {
    const product = adminData.products.find((p) => p.id === item.productId);
    if (!product) return;
    if (!product.inventory) product.inventory = {};

    const key = getInvKey(item.selectedColor.nameAr, item.selectedColor.name, item.selectedSize);
    const currentEntry = product.inventory[key];
    const currentQty = currentEntry && typeof currentEntry.qty === "number" ? currentEntry.qty : 0;
    const nextQty = currentQty + (Number(item.quantity) || 1);

    product.inventory[key] = {
      qty: nextQty,
      wholesalePrice: currentEntry?.wholesalePrice || 0,
      salePrice: currentEntry?.salePrice || item.price,
    };
    product.inStock = true;
    changed = true;
  });

  if (changed) {
    saveAdminData(adminData);
  }
}

/**
 * Cancel an existing order, update its status and return inventory
 */
export function cancelOrder(orderId: string, reason?: string): { success: boolean; message: string; updatedOrders: Order[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = raw ? JSON.parse(raw) : [];
    const orderIndex = orders.findIndex((o) => o.orderId === orderId);

    if (orderIndex === -1) {
      return { success: false, message: "لم يتم العثور على الطلب", updatedOrders: orders };
    }

    const targetOrder = orders[orderIndex];
    if (targetOrder.trackingStatus === "cancelled") {
      return { success: false, message: "هذا الطلب ملغي بالفعل", updatedOrders: orders };
    }

    // 1. Return stock
    restoreInventory(targetOrder.items || []);

    // 2. Mark order as cancelled
    targetOrder.trackingStatus = "cancelled";
    targetOrder.cancelledAt = new Date().toISOString();
    targetOrder.cancellationReason = reason || "تم إلغاء الطلب بناءً على رغبة العميل وإرجاع المنتجات للمخزون";

    orders[orderIndex] = targetOrder;
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));

    return { success: true, message: "تم إلغاء الطلب بنجاح وإرجاع الكمية إلى المخزون", updatedOrders: orders };
  } catch (e) {
    console.error("Cancel order error:", e);
    return { success: false, message: "حدث خطأ أثناء إلغاء الطلب", updatedOrders: [] };
  }
}

/**
 * Validate promo code against admin coupons
 */
export function validatePromoCode(
  inputCode: string,
  subtotal: number,
  shippingCost: number,
  adminCoupons: PromoCode[]
): {
  isValid: boolean;
  messageAr: string;
  messageEn: string;
  discountAmount: number;
  freeShipping: boolean;
  coupon?: PromoCode;
} {
  const code = (inputCode || "").trim().toUpperCase();
  if (!code) {
    return {
      isValid: false,
      messageAr: "الرجاء إدخال كود الخصم",
      messageEn: "Please enter promo code",
      discountAmount: 0,
      freeShipping: false,
    };
  }

  const match = adminCoupons.find((c) => c.code.trim().toUpperCase() === code && c.isActive);
  if (!match) {
    return {
      isValid: false,
      messageAr: "كود الخصم غير صالح أو منتهي الصلاحية",
      messageEn: "Invalid or expired promo code",
      discountAmount: 0,
      freeShipping: false,
    };
  }

  if (match.minOrderAmount && subtotal < match.minOrderAmount) {
    return {
      isValid: false,
      messageAr: `هذا الكود يتطلب حداً أدنى للطلب بقيمة ${match.minOrderAmount} ج.م`,
      messageEn: `This coupon requires minimum order of ${match.minOrderAmount} LE`,
      discountAmount: 0,
      freeShipping: false,
    };
  }

  let discountAmount = 0;
  let freeShipping = false;

  if (match.type === "free_shipping") {
    freeShipping = true;
    discountAmount = 0;
  } else if (match.type === "percentage") {
    discountAmount = Math.round((subtotal * match.value) / 100);
  } else if (match.type === "fixed_amount") {
    discountAmount = Math.min(subtotal, match.value);
  }

  return {
    isValid: true,
    messageAr: `تم تفعيل كود الخصم بنجاح (${match.code})`,
    messageEn: `Coupon ${match.code} applied successfully!`,
    discountAmount,
    freeShipping,
    coupon: match,
  };
}

/**
 * Update order status and synchronize with storage and inventory if cancelled
 */
export function updateOrderStatus(orderId: string, newStatus: OrderStatus): { success: boolean; updatedOrders: Order[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = raw ? JSON.parse(raw) : [];
    const idx = orders.findIndex((o) => o.orderId === orderId);

    if (idx === -1) {
      return { success: false, updatedOrders: orders };
    }

    const prevStatus = orders[idx].trackingStatus;
    orders[idx].trackingStatus = newStatus;

    if (newStatus === "cancelled" && prevStatus !== "cancelled") {
      restoreInventory(orders[idx].items || []);
      orders[idx].cancelledAt = new Date().toISOString();
      orders[idx].cancellationReason = "تم إلغاء الطلب من لوحة الإدارة وإرجاع المخزون";
    }

    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    return { success: true, updatedOrders: orders };
  } catch (e) {
    console.error("Update order status error:", e);
    return { success: false, updatedOrders: [] };
  }
}

