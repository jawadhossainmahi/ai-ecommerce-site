import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Product, Session } from "@/lib/types";

export const ProductService = {
  getProducts(branchId?: number): Product[] {
    return ProductRepository.findAll(branchId);
  },
  getProduct(id: number): Product | undefined {
    return ProductRepository.findById(id);
  },
  getLowStock(branchId?: number): Product[] {
    return ProductRepository.findAll(branchId).filter((p) => p.stock <= p.lowStockThreshold);
  },
  createProduct(data: Omit<Product, "id" | "createdAt">, actor: Session): Product {
    const product = ProductRepository.create(data);
    ActivityLogService.log(actor, "created product", "product", product.id);
    return product;
  },
  updateProduct(id: number, data: Partial<Product>, actor: Session): Product | undefined {
    const product = ProductRepository.update(id, data);
    if (product) ActivityLogService.log(actor, "updated product", "product", id);
    return product;
  },
  adjustStock(id: number, delta: number, actor: Session): Product | undefined {
    const product = ProductRepository.adjustStock(id, delta);
    if (product) ActivityLogService.log(actor, "adjusted stock", "product", id);
    return product;
  },
  removeProduct(id: number, actor: Session): void {
    ProductRepository.remove(id);
    ActivityLogService.log(actor, "removed product", "product", id);
  },
};
