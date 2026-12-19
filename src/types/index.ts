export type Role = "CUSTOMER" | "SELLER" | "RESELLER" | "ADMIN";
export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";
export type Category = {
  slug: string;
  name: string;
  accent: string;
  description: string;
  banner: string;
};
export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  colors: string[];
  sizes: string[];
  stock: number;
  image: string;
  badge?: string;
  seller: string;
  description: string;
  specs: Record<string, string>;
  featured?: boolean;
};
export type CartItem = {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
  resellerRef?: string;
};
export type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};
export type Order = {
  id: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: number;
  customer: string;
  seller: string;
  reseller?: string;
};
