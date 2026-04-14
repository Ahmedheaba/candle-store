export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: 'candles' | 'concrete' | 'accessories' | 'bundles';
  price: number;
  comparePrice?: number;
  images: { url: string; alt?: string; isPrimary?: boolean }[];
  stock: number;
  scent?: string;
  burnTime?: string;
  material?: string;
  tags?: string[];
  isFeatured?: boolean;
  averageRating: number;
  reviewCount: number;
  soldCount?: number;
  reviews?: Review[];
  discountPercent?: number;
}

export interface Review {
  _id: string;
  user: { _id: string; name: string; avatar?: string };
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  role: 'user' | 'admin';
  wishlist?: string[];
  addresses?: Address[];
}

export interface Address {
  _id?: string;
  street: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: Address & { name: string; phone: string };
  paymentMethod: 'cod' | 'instapay';
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  discountCode?: string;
  total: number;
  notes?: string;
  statusHistory: { status: string; updatedAt: string; note?: string }[];
  createdAt: string;
}

export interface OrderItem {
  product: string | Product;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  variant?: string;
}
