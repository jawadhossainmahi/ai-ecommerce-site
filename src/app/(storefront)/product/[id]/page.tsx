"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { ProductService } from "@/services/product.service";
import { ProductImageService } from "@/services/product-image.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { useCart } from "@/context/cart-context";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useAsyncData } from "@/hooks/use-async-data";
import { ProductZoomImage } from "@/components/storefront/product-zoom-image";
import { ProductCard } from "@/components/storefront/product-card";
import { SectionHeader } from "@/components/storefront/section-header";
import { ParallaxLayer } from "@/components/storefront/motion/parallax-layer";
import { StaggerGroup, StaggerItem } from "@/components/storefront/motion/animated-section";
import { getColorOptions } from "@/lib/product-variants";
import type { Product, ProductImage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const productId = Number(id);

  const { data: product } = useAsyncData<Product | undefined>(
    () => ProductService.getProduct(productId),
    [productId],
    undefined
  );
  const { data: images } = useAsyncData<ProductImage[]>(
    () => (Number.isNaN(productId) ? Promise.resolve([]) : ProductImageService.getImages(productId)),
    [productId],
    []
  );
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(), [], []);
  const { data: branches } = useAsyncData(() => BranchService.getBranches(), [], []);
  const { toggleWishlist, isWishlisted } = useCart();
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);

  const categoryName = product ? categories.find((c) => c.id === product.categoryId)?.name : undefined;

  // Real uploaded images take priority. Distinct non-null variant labels become the
  // selector; a product with no uploaded photos falls back to the old presentational
  // category-swatch behavior unchanged.
  const variantLabels = useMemo(
    () => Array.from(new Set(images.map((i) => i.variantLabel).filter((v): v is string => !!v))),
    [images]
  );
  const colorOptions = useMemo(() => (images.length === 0 ? getColorOptions(categoryName) : []), [images, categoryName]);

  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(0);

  useEffect(() => {
    setSelectedVariant(variantLabels[0] ?? null);
  }, [variantLabels]);

  const activeImage = useMemo(() => {
    if (images.length === 0) return undefined;
    const pool = selectedVariant ? images.filter((i) => i.variantLabel === selectedVariant) : images;
    return pool.find((i) => i.isPrimary) ?? pool[0] ?? images.find((i) => i.isPrimary) ?? images[0];
  }, [images, selectedVariant]);

  const related = useAsyncData(
    () =>
      product
        ? ProductService.getProducts().then((all) =>
            all.filter((p) => p.status === "active" && p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4)
          )
        : Promise.resolve([]),
    [product?.id],
    []
  ).data;

  if (Number.isNaN(productId)) notFound();
  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="font-heading text-xl font-medium">Product not found</h1>
        <Button className="mt-4" render={<Link href="/shop" />}>
          Back to shop
        </Button>
      </div>
    );
  }

  const branchName = branches.find((b) => b.id === product.branchId)?.name;
  const wishlisted = isWishlisted(product.id);
  const activeColor = colorOptions[selectedColor];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-8 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 md:items-start">
        <ParallaxLayer speed={0.08}>
          <ProductZoomImage
            categoryName={categoryName}
            imageUrl={activeImage?.url}
            alt={product.name}
            tint={activeColor?.hex}
            className="aspect-square w-full"
          />
        </ParallaxLayer>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="md:sticky md:top-28"
        >
          {branchName && <Badge variant="outline">{branchName}</Badge>}
          <h1 className="mt-3 font-heading text-3xl font-medium tracking-tight text-balance sm:text-4xl">
            {product.name}
          </h1>
          {categoryName && <p className="mt-1 text-sm text-muted-foreground">{categoryName}</p>}
          <p className="mt-5 text-3xl font-semibold">৳{product.price.toLocaleString()}</p>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

          {variantLabels.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium">
                Options <span className="font-normal text-muted-foreground">— {selectedVariant}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variantLabels.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedVariant(label)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                      selectedVariant === label
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {variantLabels.length === 0 && colorOptions.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium">
                Color <span className="font-normal text-muted-foreground">— {activeColor?.name}</span>
              </p>
              <div className="mt-2 flex gap-2">
                {colorOptions.map((color, i) => (
                  <button
                    key={color.name}
                    type="button"
                    aria-label={color.name}
                    onClick={() => setSelectedColor(i)}
                    className={cn(
                      "size-8 rounded-full border-2 transition-all hover:scale-110",
                      selectedColor === i
                        ? "border-primary ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
                        : "border-border"
                    )}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          <p className={cn("mt-5 text-sm", product.stock > 0 ? "text-muted-foreground" : "text-destructive")}>
            {product.stock > 0 ? `${product.stock} in stock at ${branchName}` : "Out of stock at this branch"}
          </p>

          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-border">
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus className="size-3.5" />
              </Button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                disabled={qty >= product.stock}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>

            <Button
              className="flex-1 shadow-lg shadow-primary/20"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty)}
            >
              <ShoppingCart className="size-4" />
              Add to cart
            </Button>

            <Button
              variant="outline"
              size="icon"
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => toggleWishlist(product)}
            >
              <Heart className={cn("size-4", wishlisted && "fill-destructive text-destructive")} />
            </Button>
          </div>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <SectionHeader eyebrow="You may also like" title="Related products" className="mb-8" />
          <StaggerGroup className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <StaggerItem key={p.id}>
                <ProductCard
                  product={p}
                  categoryName={categories.find((c) => c.id === p.categoryId)?.name}
                  branchName={branches.find((b) => b.id === p.branchId)?.name}
                />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      )}
    </div>
  );
}
