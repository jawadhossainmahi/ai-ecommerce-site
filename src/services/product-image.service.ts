import { ProductImageRepository } from "@/repositories/product-image.repository";
import type { ProductImage } from "@/lib/types";

export const ProductImageService = {
  getImages(productId: number): Promise<ProductImage[]> {
    return ProductImageRepository.findByProduct(productId);
  },
  getImagesForProducts(productIds: number[]): Promise<ProductImage[]> {
    return ProductImageRepository.findByProducts(productIds);
  },
  uploadImage(productId: number, file: File, variantLabel: string | null): Promise<ProductImage> {
    return ProductImageRepository.upload(productId, file, variantLabel);
  },
  setPrimaryImage(imageId: number, productId: number): Promise<void> {
    return ProductImageRepository.setPrimary(imageId, productId);
  },
  removeImage(imageId: number): Promise<void> {
    return ProductImageRepository.remove(imageId);
  },
};
