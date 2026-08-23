import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Product, Session } from "@/lib/types";

export const ProductService = {
  getProducts(branchId?: number): Promise<Product[]> {
    return ProductRepository.findAll(branchId);
  },
  getProduct(id: number): Promise<Product | undefined> {
    return ProductRepository.findById(id);
  },
  async getLowStock(branchId?: number): Promise<Product[]> {
    const products = await ProductRepository.findAll(branchId);
    return products.filter((p) => p.stock <= p.lowStockThreshold);
  },
  async createProduct(data: Omit<Product, "id" | "createdAt">, actor: Session): Promise<Product> {
    const product = await ProductRepository.create(data);
    await ActivityLogService.log(actor, "created product", "product", product.id);
    return product;
  },
  async updateProduct(id: number, data: Partial<Product>, actor: Session): Promise<Product | undefined> {
    const product = await ProductRepository.update(id, data);
    if (product) await ActivityLogService.log(actor, "updated product", "product", id);
    return product;
  },
  async adjustStock(id: number, delta: number, actor: Session): Promise<Product | undefined> {
    const product = await ProductRepository.adjustStock(id, delta);
    if (product) await ActivityLogService.log(actor, "adjusted stock", "product", id);
    return product;
  },
  async removeProduct(id: number, actor: Session): Promise<void> {
    await ProductRepository.remove(id);
    await ActivityLogService.log(actor, "removed product", "product", id);
  },
};
