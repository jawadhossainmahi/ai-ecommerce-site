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
  Purchase,
  Staff,
  Supplier,
  User,
} from "@/lib/types";

/**
 * Repository contracts. Today these are implemented against the in-memory
 * JSON store (see src/repositories). Swapping to a real backend later means
 * writing new classes/objects that satisfy these same interfaces — services
 * and UI never change.
 */

export interface IBranchRepository {
  findAll(): Branch[];
  findById(id: number): Branch | undefined;
  create(data: Omit<Branch, "id" | "createdAt">): Branch;
  update(id: number, data: Partial<Branch>): Branch | undefined;
}

export interface IUserRepository {
  findAll(branchId?: number): User[];
  findById(id: number): User | undefined;
  findByEmail(email: string): User | undefined;
  create(data: Omit<User, "id" | "createdAt">): User;
  update(id: number, data: Partial<User>): User | undefined;
  remove(id: number): void;
}

export interface IProductRepository {
  findAll(branchId?: number): Product[];
  findById(id: number): Product | undefined;
  create(data: Omit<Product, "id" | "createdAt">): Product;
  update(id: number, data: Partial<Product>): Product | undefined;
  adjustStock(id: number, delta: number): Product | undefined;
  remove(id: number): void;
}

export interface ICategoryRepository {
  findAll(branchId?: number): Category[];
  create(data: Omit<Category, "id">): Category;
}

export interface IOrderRepository {
  findAll(branchId?: number): Order[];
  findById(id: number): Order | undefined;
  findByCustomer(customerId: number): Order[];
  create(data: Omit<Order, "id" | "createdAt">): Order;
  updateStatus(id: number, status: OrderStatus): Order | undefined;
}

export interface ICustomerRepository {
  findAll(branchId?: number): Customer[];
  findById(id: number): Customer | undefined;
  create(data: Omit<Customer, "id" | "createdAt">): Customer;
  update(id: number, data: Partial<Customer>): Customer | undefined;
}

export interface ISupplierRepository {
  findAll(branchId?: number): Supplier[];
  create(data: Omit<Supplier, "id">): Supplier;
}

export interface IPurchaseRepository {
  findAll(branchId?: number): Purchase[];
  create(data: Omit<Purchase, "id" | "createdAt">): Purchase;
  updateStatus(id: number, status: Purchase["status"]): Purchase | undefined;
}

export interface ITransferRepository {
  findAll(branchId?: number): InventoryTransfer[];
  create(data: Omit<InventoryTransfer, "id" | "createdAt">): InventoryTransfer;
  updateStatus(id: number, status: InventoryTransfer["status"]): InventoryTransfer | undefined;
}

export interface IActivityLogRepository {
  findAll(branchId?: number): ActivityLog[];
  log(entry: Omit<ActivityLog, "id" | "timestamp">): ActivityLog;
}

export interface IStaffRepository {
  findAll(branchId?: number): Staff[];
  create(data: Omit<Staff, "id">): Staff;
  update(id: number, data: Partial<Staff>): Staff | undefined;
}

export interface IAssistantReportRepository {
  findAll(branchId?: number): AssistantReport[];
  create(data: Omit<AssistantReport, "id" | "createdAt" | "status">): AssistantReport;
  resolve(id: number): AssistantReport | undefined;
}
