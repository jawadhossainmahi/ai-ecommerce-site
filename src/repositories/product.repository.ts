import { db } from "@/lib/db";
import type { IProductRepository } from "@/lib/contracts";
import type { Product } from "@/lib/types";

export const ProductRepository: IProductRepository = {
  findAll(branchId) {
    return branchId ? db.products.filter((p) => p.branchId === branchId) : [...db.products];
  },
  findById(id) {
    return db.products.find((p) => p.id === id);
  },
  create(data) {
    const product: Product = {
      ...data,
      id: db.nextId(db.products),
      createdAt: new Date().toISOString(),
    };
    db.products.push(product);
    db.save();
    return product;
  },
  update(id, data) {
    const product = db.products.find((p) => p.id === id);
    if (!product) return undefined;
    Object.assign(product, data);
    db.save();
    return product;
  },
  adjustStock(id, delta) {
    const product = db.products.find((p) => p.id === id);
    if (!product) return undefined;
    product.stock = Math.max(0, product.stock + delta);
    db.save();
    return product;
  },
  remove(id) {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx !== -1) {
      db.products.splice(idx, 1);
      db.save();
    }
  },
};
