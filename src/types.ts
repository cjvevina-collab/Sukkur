export type OrderStatus =
  | 'Order Received'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Pending' | 'Collected' | 'Refunded';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  is_visible: boolean;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  brand: string;
  price: number;
  sale_price: number | null;
  stock_qty: number;
  stock_status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  short_description: string;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  tags: string[];
  badge: '' | 'New' | 'Sale' | 'Best Seller';
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductReview {
  id: number;
  product_id: number;
  author_name: string;
  city: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface OrderItem {
  product_id: number;
  name: string;
  slug: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  shipping_fee: number;
  total_amount: number;
  payment_method: 'Cash on Delivery';
  payment_status: PaymentStatus;
  status: OrderStatus;
  tracking_note: string;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image: string;
  sort_order: number;
  is_active: boolean;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  city: string;
  rating: number;
  quote: string;
  is_visible: boolean;
  sort_order: number;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_visible: boolean;
}

export interface Inquiry {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Resolved';
  created_at: string;
}

export interface Subscriber {
  id: number;
  email: string;
  created_at: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  secondaryPhone: string;
  whatsapp: string;
  email: string;
  address: string;
  businessHours: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  currency: string;
  flatShippingFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  lowStockThreshold: number;
  maintenanceMode: boolean;
  announcementText: string;
  aboutTitle: string;
  aboutBody: string;
  aboutImage: string;
  workshopTitle: string;
  workshopBody: string;
  privacyPolicy: string;
  termsConditions: string;
  shippingPolicy: string;
  returnPolicy: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  maxStock: number;
}
