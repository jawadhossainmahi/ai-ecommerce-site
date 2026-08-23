import type {
  ActivityLog,
  AssistantReport,
  Branch,
  Category,
  Customer,
  InventoryTransfer,
  Order,
  OrderStatus,
  Product,
  ProductImage,
  Purchase,
  Staff,
  Supplier,
  User,
} from "@/lib/types";

/**
 * Repository contracts, implemented against Supabase (see src/repositories).
 * Services and UI depend only on these interfaces.
 */

export interface IBranchRepository {
  findAll(): Promise<Branch[]>;
  findById(id: number): Promise<Branch | undefined>;
  create(data: Omit<Branch, "id" | "createdAt">): Promise<Branch>;
  update(id: number, data: Partial<Branch>): Promise<Branch | undefined>;
}

export interface IUserRepository {
  findAll(branchId?: number): Promise<Omit<User, "password">[]>;
  findById(id: number): Promise<Omit<User, "password"> | undefined>;
  authenticate(email: string, password: string): Promise<Omit<User, "password"> | undefined>;
  create(data: Omit<User, "id" | "createdAt">): Promise<Omit<User, "password">>;
  update(id: number, data: Partial<User>): Promise<Omit<User, "password"> | undefined>;
  remove(id: number): Promise<void>;
}

export interface IProductRepository {
  findAll(branchId?: number): Promise<Product[]>;
  findById(id: number): Promise<Product | undefined>;
  create(data: Omit<Product, "id" | "createdAt">): Promise<Product>;
  update(id: number, data: Partial<Product>): Promise<Product | undefined>;
  adjustStock(id: number, delta: number): Promise<Product | undefined>;
  remove(id: number): Promise<void>;
}

export interface IProductImageRepository {
  findByProduct(productId: number): Promise<ProductImage[]>;
  findByProducts(productIds: number[]): Promise<ProductImage[]>;
  upload(productId: number, file: File, variantLabel: string | null): Promise<ProductImage>;
  setPrimary(imageId: number, productId: number): Promise<void>;
  remove(imageId: number): Promise<void>;
}

export interface ICategoryRepository {
  findAll(branchId?: number): Promise<Category[]>;
  create(data: Omit<Category, "id">): Promise<Category>;
}

export interface IOrderRepository {
  findAll(branchId?: number): Promise<Order[]>;
  findById(id: number): Promise<Order | undefined>;
  findByCustomer(customerId: number): Promise<Order[]>;
  create(data: Omit<Order, "id" | "createdAt">): Promise<Order>;
  updateStatus(id: number, status: OrderStatus): Promise<Order | undefined>;
}

export interface ICustomerRepository {
  findAll(branchId?: number): Promise<Customer[]>;
  findById(id: number): Promise<Customer | undefined>;
  create(data: Omit<Customer, "id" | "createdAt">): Promise<Customer>;
  update(id: number, data: Partial<Customer>): Promise<Customer | undefined>;
}

export interface ISupplierRepository {
  findAll(branchId?: number): Promise<Supplier[]>;
  create(data: Omit<Supplier, "id">): Promise<Supplier>;
}

export interface IPurchaseRepository {
  findAll(branchId?: number): Promise<Purchase[]>;
  create(data: Omit<Purchase, "id" | "createdAt">): Promise<Purchase>;
  updateStatus(id: number, status: Purchase["status"]): Promise<Purchase | undefined>;
}

export interface ITransferRepository {
  findAll(branchId?: number): Promise<InventoryTransfer[]>;
  create(data: Omit<InventoryTransfer, "id" | "createdAt">): Promise<InventoryTransfer>;
  updateStatus(id: number, status: InventoryTransfer["status"]): Promise<InventoryTransfer | undefined>;
}

export interface IActivityLogRepository {
  findAll(branchId?: number): Promise<ActivityLog[]>;
  log(entry: Omit<ActivityLog, "id" | "timestamp">): Promise<ActivityLog>;
}

export interface IStaffRepository {
  findAll(branchId?: number): Promise<Staff[]>;
  create(data: Omit<Staff, "id">): Promise<Staff>;
  update(id: number, data: Partial<Staff>): Promise<Staff | undefined>;
}

export interface IAssistantReportRepository {
  findAll(branchId?: number): Promise<AssistantReport[]>;
  create(data: Omit<AssistantReport, "id" | "createdAt" | "status">): Promise<AssistantReport>;
  resolve(id: number): Promise<AssistantReport | undefined>;
}
