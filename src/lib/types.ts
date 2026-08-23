export type Role =
  | "super_admin"
  | "branch_admin"
  | "manager"
  | "cashier"
  | "inventory_manager"
  | "delivery_staff"
  | "customer";

export type BranchStatus = "active" | "inactive";

export interface Branch {
  id: number;
  name: string;
  code: string;
  status: BranchStatus;
  address: string;
  phone: string;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  branchId: number | null;
  avatar?: string;
  createdAt: string;
}

export type ProductStatus = "active" | "draft" | "archived";

export interface Product {
  id: number;
  branchId: number;
  name: string;
  sku: string;
  categoryId: number;
  price: number;
  cost: number;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string;
  status: ProductStatus;
  description: string;
  createdAt: string;
}

export interface ProductImage {
  id: number;
  productId: number;
  variantLabel: string | null;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Category {
  id: number;
  branchId: number;
  name: string;
  parentId: number | null;
}

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Completed"
  | "Cancelled"
  | "Returned";

export type PaymentMethod = "cash" | "card" | "mobile_banking" | "online";

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: number;
  branchId: number;
  customerId: number;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  paymentMethod: PaymentMethod;
  channel: "pos" | "online";
  createdAt: string;
}

export interface Customer {
  id: number;
  branchId: number;
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  createdAt: string;
}

export type TransferStatus = "pending" | "in_transit" | "completed" | "cancelled";

export interface InventoryTransfer {
  id: number;
  fromBranchId: number;
  toBranchId: number;
  productId: number;
  productName: string;
  qty: number;
  status: TransferStatus;
  requestedBy: number;
  createdAt: string;
}

export interface Supplier {
  id: number;
  branchId: number;
  name: string;
  contact: string;
  email: string;
}

export type PurchaseStatus = "pending" | "received" | "cancelled";

export interface PurchaseItem {
  productId: number;
  name: string;
  qty: number;
  cost: number;
}

export interface Purchase {
  id: number;
  branchId: number;
  supplierId: number;
  items: PurchaseItem[];
  status: PurchaseStatus;
  total: number;
  createdAt: string;
}

export type AssistantReportStatus = "open" | "resolved";

export interface AssistantReport {
  id: number;
  branchId: number | null;
  productQuery: string;
  customerName: string | null;
  customerEmail: string | null;
  status: AssistantReportStatus;
  createdAt: string;
}

export interface ActivityLog {
  id: number;
  branchId: number | null;
  userId: number;
  userName: string;
  action: string;
  targetType: string;
  targetId: number | null;
  timestamp: string;
}

export interface Staff {
  id: number;
  userId: number;
  branchId: number;
  position: string;
  shift: string;
  status: "active" | "on_leave" | "inactive";
}

export interface Session {
  id: number;
  name: string;
  email: string;
  role: Role;
  branchId: number | null;
  avatar?: string;
}
