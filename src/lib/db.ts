import branchesSeed from "@/data/branches.json";
import usersSeed from "@/data/users.json";
import productsSeed from "@/data/products.json";
import categoriesSeed from "@/data/categories.json";
import ordersSeed from "@/data/orders.json";
import customersSeed from "@/data/customers.json";
import suppliersSeed from "@/data/suppliers.json";
import purchasesSeed from "@/data/purchases.json";
import transfersSeed from "@/data/inventory_transfers.json";
import activityLogsSeed from "@/data/activity_logs.json";
import staffSeed from "@/data/staff.json";
import assistantReportsSeed from "@/data/assistant_reports.json";
import type {
  ActivityLog,
  AssistantReport,
  Branch,
  Category,
  Customer,
  InventoryTransfer,
  Order,
  Product,
  Purchase,
  Staff,
  Supplier,
  User,
} from "@/lib/types";

/**
 * In-memory "database" seeded from JSON, persisted to localStorage so demo
 * writes (new orders, stock adjustments, etc.) survive a refresh. This is the
 * only module that is allowed to touch the raw JSON seed files — every
 * repository reads/writes through the collection accessors below, so this is
 * the single place to swap for a real backend later.
 */

const STORAGE_KEY = "commerceflow_db_v1";

interface Snapshot {
  branches: Branch[];
  users: User[];
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  suppliers: Supplier[];
  purchases: Purchase[];
  transfers: InventoryTransfer[];
  activityLogs: ActivityLog[];
  staff: Staff[];
  assistantReports: AssistantReport[];
}

function seedSnapshot(): Snapshot {
  return {
    branches: structuredClone(branchesSeed) as Branch[],
    users: structuredClone(usersSeed) as User[],
    products: structuredClone(productsSeed) as Product[],
    categories: structuredClone(categoriesSeed) as Category[],
    orders: structuredClone(ordersSeed) as Order[],
    customers: structuredClone(customersSeed) as Customer[],
    suppliers: structuredClone(suppliersSeed) as Supplier[],
    purchases: structuredClone(purchasesSeed) as Purchase[],
    transfers: structuredClone(transfersSeed) as InventoryTransfer[],
    activityLogs: structuredClone(activityLogsSeed) as ActivityLog[],
    staff: structuredClone(staffSeed) as Staff[],
    assistantReports: structuredClone(assistantReportsSeed) as AssistantReport[],
  };
}

let snapshot: Snapshot | null = null;

function load(): Snapshot {
  if (snapshot) return snapshot;

  if (typeof window !== "undefined") {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        snapshot = JSON.parse(raw) as Snapshot;
        return snapshot;
      } catch {
        // fall through to reseed on parse failure
      }
    }
  }

  snapshot = seedSnapshot();
  persist();
  return snapshot;
}

function persist() {
  if (typeof window === "undefined" || !snapshot) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export const db = {
  get branches() {
    return load().branches;
  },
  get users() {
    return load().users;
  },
  get products() {
    return load().products;
  },
  get categories() {
    return load().categories;
  },
  get orders() {
    return load().orders;
  },
  get customers() {
    return load().customers;
  },
  get suppliers() {
    return load().suppliers;
  },
  get purchases() {
    return load().purchases;
  },
  get transfers() {
    return load().transfers;
  },
  get activityLogs() {
    return load().activityLogs;
  },
  get staff() {
    return load().staff;
  },
  get assistantReports() {
    return load().assistantReports;
  },
  save() {
    persist();
  },
  reset() {
    snapshot = seedSnapshot();
    persist();
  },
  nextId<T extends { id: number }>(collection: T[]): number {
    return collection.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  },
};
