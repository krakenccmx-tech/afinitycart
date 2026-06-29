export type ProductType = 'physical' | 'digital' | 'service';
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type DiscountType = 'percentage' | 'fixed';
export type BioPosition = 'left' | 'right' | 'top';

export interface BusinessLayoutConfig {
  bio_position: BioPosition;
  theme: 'dark' | 'light';
  primary_color: string;
  secondary_color?: string;
  font_family?: string;
}

export interface SocialLink {
  platform: string; // e.g. 'instagram', 'whatsapp', 'facebook', 'tiktok', 'website'
  url: string;
}

export interface Business {
  id: string;
  admin_auth_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  layout_config: BusinessLayoutConfig;
  social_links: SocialLink[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  business_id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
}

export interface MediaItem {
  id: string;
  business_id: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_size: number;
  alt_text: string | null;
  created_at: string;
  public_url?: string; // Derived URL from storage
}

export interface Product {
  id: string;
  business_id: string;
  category_id: string | null;
  type: ProductType;
  name: string;
  description: string | null;
  regular_price: number;
  sale_price: number | null;
  is_active: boolean;
  featured_image_id: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  featured_image?: MediaItem | null;
  category?: Category | null;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  product_id: string;
  attribute_name: string;  // e.g. 'Talla', 'Color'
  attribute_value: string; // e.g. 'L', 'Rojo'
  price_modifier: number;
  stock: number;
  created_at: string;
}

export interface CustomerData {
  name: string;
  phone: string;
  email?: string;
  delivery_method?: 'delivery' | 'pickup' | 'on_site';
  address?: string;
  notes?: string;
}

export interface CartItem {
  cart_id: string; // unique string for cart state
  product: Product;
  selected_variant?: ProductVariant | null;
  quantity: number;
  appointment?: {
    datetime_start: string;
    datetime_end: string;
  } | null;
}

export interface Order {
  id: string;
  business_id: string;
  customer_data: CustomerData;
  total_amount: number;
  status: OrderStatus;
  items: CartItem[];
  created_at: string;
}

export interface Appointment {
  id: string;
  business_id: string;
  service_id: string;
  customer_data: CustomerData;
  datetime_start: string;
  datetime_end: string;
  status: AppointmentStatus;
  created_at: string;
  // Relation
  service?: Product;
}

export interface Coupon {
  id: string;
  business_id: string;
  code: string;
  discount_type: DiscountType;
  value: number;
  expiration_date: string | null;
  created_at: string;
}
