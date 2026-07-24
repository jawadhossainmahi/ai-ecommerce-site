// Deterministic demo-data generator for CommerceFlow.
// Run with: node scripts/seed.mjs
// Regenerates every JSON file under src/data from scratch.

import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "src", "data");

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-07-25T09:00:00Z").getTime();
const daysAgo = (n) => new Date(now - n * DAY).toISOString();

const BRANCHES = [
  { id: 1, name: "Dhaka Branch", code: "DHK", address: "Gulshan Ave, Dhaka", phone: "+880-2-9551000" },
  { id: 2, name: "Chittagong Branch", code: "CTG", address: "Agrabad, Chittagong", phone: "+880-31-710000" },
  { id: 3, name: "Khulna Branch", code: "KHL", address: "KDA Ave, Khulna", phone: "+880-41-720500" },
  { id: 4, name: "Sylhet Branch", code: "SYL", address: "Zindabazar, Sylhet", phone: "+880-821-715000" },
];

const branches = BRANCHES.map((b, i) => ({
  ...b,
  status: "active",
  createdAt: daysAgo(365 - i * 10),
}));

const PASSWORD = "demo123";
let userId = 1;
const users = [];
const staff = [];

users.push({
  id: userId++,
  name: "Super Admin",
  email: "super@demo.com",
  password: PASSWORD,
  role: "super_admin",
  branchId: null,
  createdAt: daysAgo(400),
});

const roleTitles = {
  branch_admin: "Branch Admin",
  manager: "Manager",
  cashier: "Cashier",
  inventory_manager: "Inventory Manager",
  delivery_staff: "Delivery Staff",
};
const roleShift = {
  manager: "09:00 - 18:00",
  cashier: "10:00 - 19:00",
  inventory_manager: "08:00 - 17:00",
  delivery_staff: "11:00 - 20:00",
};

const firstNames = ["Rafi", "Nadia", "Tanvir", "Mim", "Shakil", "Farhana", "Imran", "Priya", "Kamal", "Sabrina", "Arif", "Lamia"];

for (const branch of branches) {
  const codeLower = branch.code.toLowerCase();

  const admin = {
    id: userId++,
    name: `${branch.name.split(" ")[0]} Admin`,
    email: `${codeLower}@demo.com`,
    password: PASSWORD,
    role: "branch_admin",
    branchId: branch.id,
    createdAt: daysAgo(350),
  };
  users.push(admin);

  ["manager", "cashier", "inventory_manager", "delivery_staff"].forEach((role, idx) => {
    const name = `${firstNames[(branch.id * 4 + idx) % firstNames.length]} ${roleTitles[role]}`;
    const u = {
      id: userId++,
      name,
      email: `${role.replace("_", "")}.${codeLower}@demo.com`,
      password: PASSWORD,
      role,
      branchId: branch.id,
      createdAt: daysAgo(300 - idx * 5),
    };
    users.push(u);
    staff.push({
      id: staff.length + 1,
      userId: u.id,
      branchId: branch.id,
      position: roleTitles[role],
      shift: roleShift[role],
      status: "active",
    });
  });
}

const customers = [];
for (const branch of branches) {
  const codeLower = branch.code.toLowerCase();
  for (let i = 1; i <= 3; i++) {
    const name = `${firstNames[(branch.id * 7 + i) % firstNames.length]} Customer${i}`;
    const u = {
      id: userId++,
      name,
      email: `customer${i}.${codeLower}@demo.com`,
      password: PASSWORD,
      role: "customer",
      branchId: branch.id,
      createdAt: daysAgo(200 - i * 3),
    };
    users.push(u);
    customers.push({
      id: u.id,
      branchId: branch.id,
      name: u.name,
      email: u.email,
      phone: `+8801${(700000000 + u.id * 111).toString().slice(0, 9)}`,
      addresses: [`${branch.name}, House ${u.id}, Road ${i}`],
      createdAt: u.createdAt,
    });
  }
}

const CATEGORY_NAMES = ["Footwear", "Electronics", "Apparel", "Groceries"];
let categoryId = 1;
const categories = [];
const categoryIdByBranchAndName = {};
for (const branch of branches) {
  for (const name of CATEGORY_NAMES) {
    const cat = { id: categoryId++, branchId: branch.id, name, parentId: null };
    categories.push(cat);
    categoryIdByBranchAndName[`${branch.id}:${name}`] = cat.id;
  }
}

const PRODUCT_TEMPLATES = [
  { name: "Nike Air Runner", category: "Footwear", price: 120, cost: 78 },
  { name: "Classic Leather Loafer", category: "Footwear", price: 85, cost: 52 },
  { name: "Bluetooth Headphones X2", category: "Electronics", price: 45, cost: 26 },
  { name: "SmartWatch Pulse", category: "Electronics", price: 99, cost: 60 },
  { name: "Cotton Crew T-Shirt", category: "Apparel", price: 18, cost: 9 },
  { name: "Denim Slim Jeans", category: "Apparel", price: 42, cost: 24 },
  { name: "Basmati Rice 5kg", category: "Groceries", price: 12, cost: 8 },
  { name: "Organic Olive Oil 1L", category: "Groceries", price: 15, cost: 10 },
];

let productId = 1;
const products = [];
const productsByBranch = {};
for (const branch of branches) {
  productsByBranch[branch.id] = [];
  PRODUCT_TEMPLATES.forEach((tpl, idx) => {
    const stockSeed = ((branch.id * 13 + idx * 7) % 60) + 5;
    const p = {
      id: productId++,
      branchId: branch.id,
      name: tpl.name,
      sku: `${branch.code}-${String(idx + 1).padStart(3, "0")}`,
      categoryId: categoryIdByBranchAndName[`${branch.id}:${tpl.category}`],
      price: tpl.price,
      cost: tpl.cost,
      stock: stockSeed,
      lowStockThreshold: 10,
      imageUrl: "",
      status: "active",
      description: `${tpl.name} available at ${branch.name}.`,
      createdAt: daysAgo(180 - idx * 3),
    };
    products.push(p);
    productsByBranch[branch.id].push(p);
  });
}

const STATUSES = ["Completed", "Completed", "Processing", "Pending", "Completed", "Cancelled", "Returned"];
const PAYMENTS = ["cash", "card", "mobile_banking", "online"];
const CHANNELS = ["pos", "pos", "online"];

let orderId = 1;
const orders = [];
for (const branch of branches) {
  const branchCustomers = customers.filter((c) => c.branchId === branch.id);
  const branchProducts = productsByBranch[branch.id];
  for (let i = 0; i < 6; i++) {
    const customer = branchCustomers[i % branchCustomers.length];
    const itemCount = (i % 3) + 1;
    const items = [];
    for (let j = 0; j < itemCount; j++) {
      const product = branchProducts[(i + j) % branchProducts.length];
      const qty = ((i + j) % 3) + 1;
      items.push({ productId: product.id, name: product.name, price: product.price, qty });
    }
    const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    orders.push({
      id: orderId++,
      branchId: branch.id,
      customerId: customer.id,
      items,
      status: STATUSES[i % STATUSES.length],
      total,
      paymentMethod: PAYMENTS[i % PAYMENTS.length],
      channel: CHANNELS[i % CHANNELS.length],
      createdAt: daysAgo(30 - i * 4),
    });
  }
}

let supplierId = 1;
const suppliers = [];
const suppliersByBranch = {};
for (const branch of branches) {
  suppliersByBranch[branch.id] = [];
  ["Global Footwear Co.", "Tech Distributors Ltd."].forEach((name, idx) => {
    const s = {
      id: supplierId++,
      branchId: branch.id,
      name: `${name} (${branch.code})`,
      contact: `+8801${(800000000 + supplierId * 37).toString().slice(0, 9)}`,
      email: `contact${idx}@${name.split(" ")[0].toLowerCase()}.example.com`,
    };
    suppliers.push(s);
    suppliersByBranch[branch.id].push(s);
  });
}

let purchaseId = 1;
const purchases = [];
for (const branch of branches) {
  const branchProducts = productsByBranch[branch.id];
  const branchSuppliers = suppliersByBranch[branch.id];
  for (let i = 0; i < 2; i++) {
    const supplier = branchSuppliers[i % branchSuppliers.length];
    const items = [0, 1].map((j) => {
      const product = branchProducts[(i * 2 + j) % branchProducts.length];
      const qty = 20 + j * 10;
      return { productId: product.id, name: product.name, qty, cost: product.cost };
    });
    const total = items.reduce((sum, it) => sum + it.cost * it.qty, 0);
    purchases.push({
      id: purchaseId++,
      branchId: branch.id,
      supplierId: supplier.id,
      items,
      status: i === 0 ? "received" : "pending",
      total,
      createdAt: daysAgo(60 - i * 10),
    });
  }
}

const inventory_transfers = [
  {
    id: 1,
    fromBranchId: 1,
    toBranchId: 2,
    productId: productsByBranch[1][0].id,
    productName: productsByBranch[1][0].name,
    qty: 15,
    status: "completed",
    requestedBy: 2,
    createdAt: daysAgo(20),
  },
  {
    id: 2,
    fromBranchId: 2,
    toBranchId: 3,
    productId: productsByBranch[2][2].id,
    productName: productsByBranch[2][2].name,
    qty: 8,
    status: "in_transit",
    requestedBy: 3,
    createdAt: daysAgo(5),
  },
  {
    id: 3,
    fromBranchId: 4,
    toBranchId: 1,
    productId: productsByBranch[4][4].id,
    productName: productsByBranch[4][4].name,
    qty: 12,
    status: "pending",
    requestedBy: 5,
    createdAt: daysAgo(2),
  },
];

const activity_logs = [];
let logId = 1;
const sampleActions = [
  { action: "created order", targetType: "order" },
  { action: "updated stock", targetType: "product" },
  { action: "created purchase", targetType: "purchase" },
  { action: "updated order status", targetType: "order" },
  { action: "added product", targetType: "product" },
];
users
  .filter((u) => u.role !== "customer" && u.role !== "super_admin")
  .forEach((u, idx) => {
    const sample = sampleActions[idx % sampleActions.length];
    activity_logs.push({
      id: logId++,
      branchId: u.branchId,
      userId: u.id,
      userName: u.name,
      action: sample.action,
      targetType: sample.targetType,
      targetId: idx + 1,
      timestamp: daysAgo(idx + 1),
    });
  });

const files = {
  "branches.json": branches,
  "users.json": users,
  "products.json": products,
  "categories.json": categories,
  "orders.json": orders,
  "customers.json": customers,
  "suppliers.json": suppliers,
  "purchases.json": purchases,
  "inventory_transfers.json": inventory_transfers,
  "activity_logs.json": activity_logs,
  "staff.json": staff,
};

for (const [filename, data] of Object.entries(files)) {
  writeFileSync(join(DATA_DIR, filename), JSON.stringify(data, null, 2) + "\n");
  console.log(`wrote ${filename} (${data.length} records)`);
}
