import { orderStatuses, paymentMethods } from "./constants";

export type ProductStatus = "Active" | "Draft" | "Out of Stock";
export type OrderStatus = (typeof orderStatuses)[number];
export type PaymentMethod = (typeof paymentMethods)[number];

export type Product = {
  id: string;
  name: string;
  description: string;
  images: string[];
  category: string;
  price: number;
  discountPrice: number;
  stock: number;
  sku: string;
  rating: number;
  reviewsCount: number;
  status: ProductStatus;
  popularity: number;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  createdAt: string;
};

export type CartItem = Product & { quantity: number; savedForLater?: boolean };

export type Customer = {
  fullName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  customer: Customer;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "Pending" | "Paid" | "Failed";
  status: OrderStatus;
  createdAt: string;
  razorpayOrderId?: string;
};

export type Review = {
  id: string;
  productId: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
};
