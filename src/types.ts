export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  KITCHEN = 'kitchen',
  CASHIER = 'cashier',
  STAFF = 'staff'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  points: number; // For customer loyalty program
  phone?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  preparationTime: number; // in minutes
  salesCount: number;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export enum OrderStatus {
  RECEIVED = 'Received',
  PREPARING = 'Preparing',
  READY = 'Ready',
  SERVED = 'Served',
  DELIVERED = 'Delivered',
  REFUNDED = 'Refunded'
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: 'cash' | 'card' | 'mpesa' | 'paypal';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  tableNumber?: string;
  isQrOrder?: boolean;
}

export interface Reservation {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  guests: number;
  tableNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface TableItem {
  number: string;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  unit: string;
  minStock: number; // threshold for low stock alert
  supplierName: string;
  supplierContact: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  text: string;
  createdAt: string;
  approved: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  active: boolean;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  pointsCost: number;
  discountValue: number;
  description: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
}
