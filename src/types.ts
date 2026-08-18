export interface ColorVariant {
  name: string;
  nameAr: string;
  hex: string;
  image: string;
  backImage?: string;
}

export interface InventoryItem {
  qty: number;
  wholesalePrice?: number;
  salePrice?: number;
}

export interface ProductBadge {
  text: string;
  textAr: string;
  type: "restocked" | "discount" | "bestseller" | "new" | "exclusive" | "limited" | "";
}

export interface Product {
  id: string;
  title: string;
  titleAr: string;
  fit: string;
  fitAr: string;
  category: string;
  offerCategory?: string;
  price: number;
  originalPrice?: number | null;
  discountPercent?: number | null;
  badge?: ProductBadge | null;
  colors: ColorVariant[];
  sizes: string[];
  rating?: number;
  reviewsCount?: number;
  description: string;
  descriptionAr: string;
  features: string[];
  featuresAr: string[];
  fabric?: string;
  fabricAr?: string;
  inStock: boolean;
  isNewArrival?: boolean;
  inventory?: Record<string, InventoryItem>; // key: `${colorNameAr || colorName}__${size}`
}

export interface Category {
  id: string;
  name: string;
  nameAr: string;
  image: string;
  itemCount?: number;
  isVisible?: boolean;
}

export interface OfferCategory {
  id: string;
  name: string;
  nameAr: string;
  image: string;
  isVisible?: boolean;
}

export interface BannerSlide {
  id: number | string;
  image: string;
  title?: string;
  titleAr?: string;
  targetType?: "category" | "offer_category" | "product";
  targetCategory?: string; // backwards compatibility
  targetOfferCategory?: string;
  targetProduct?: string;
  targetId?: string;
}

export type PromoType = "free_shipping" | "percentage" | "fixed_amount";

export interface PromoCode {
  id: string;
  code: string;
  type: PromoType;
  value: number; // percentage (e.g. 10 for 10%) or fixed amount (e.g. 50 for 50 EGP)
  minOrderAmount?: number;
  descriptionAr: string;
  descriptionEn?: string;
  isActive: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  titleAr: string;
  fit: string;
  fitAr: string;
  price: number;
  originalPrice?: number | null;
  selectedColor: ColorVariant;
  selectedSize: string;
  quantity: number;
}

export interface Governorate {
  id: string;
  nameAr: string;
  nameEn: string;
  shippingCost: number;
  deliveryDays: string;
}

export interface CustomerProfile {
  fullName: string;
  phoneNumber: string;
  secondaryPhone?: string;
  governorateId: string;
  detailedAddress: string;
  notes?: string;
  paymentMethod?: "vodafone_cash" | "cod";
  vodafoneSenderPhone?: string;
  shippingTransferNumber?: string;
}

export type OrderStatus =
  | "pending_payment"
  | "payment_confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "pending_verification"
  | "processing"
  | "out_for_delivery";

export interface Order {
  orderId: string;
  createdAt: string;
  customer: CustomerProfile;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  appliedCouponCode?: string;
  total: number;
  governorateNameAr: string;
  estimatedDelivery: string;
  trackingStatus: OrderStatus;
  vodafoneSenderPhone?: string;
  shippingTransferNumber?: string;
  vodafoneAmount?: number;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface AdminData {
  categories: Category[];
  offerCategories: OfferCategory[];
  products: Product[];
  banners: BannerSlide[];
  coupons?: PromoCode[];
  updatedAt?: number;
}

export interface FilterState {
  category: string;
  fit: string[];
  sizes: string[];
  colors: string[];
  minPrice: number;
  maxPrice: number;
  onlyDiscounted: boolean;
  onlyInStock: boolean;
  sortBy: "featured" | "newest" | "price-asc" | "price-desc" | "discount";
}
