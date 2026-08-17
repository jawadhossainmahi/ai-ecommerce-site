"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { useCart } from "@/context/cart-context";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { ProductZoomImage } from "@/components/storefront/product-zoom-image";
import { ProductCard } from "@/components/storefront/product-card";
import { getColorOptions } from "@/lib/product-variants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const productId = Number(id);

  const product = useMemo(() => ProductService.getProduct(productId), [productId]);
  const categories = useMemo(() => CategoryService.getCategories(), []);
  const branches = useMemo(() => BranchService.getBranches(), []);
  const { toggleWishlist, isWishlisted } = useCart();
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);

  const categoryName = product ? categories.find((c) => c.id === product.categoryId)?.name : undefined;
  const colorOptions = useMemo(() => getColorOptions(categoryName), [categoryName]);
  const [selectedColor, setSelectedColor] = useState(0);

  const related = useMemo(() => {
    if (!product) return [];
    return ProductService.getProducts()
      .filter((p) => p.status === "active" && p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);
  }, [product]);

  if (Number.isNaN(productId)) notFound();
  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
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
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid animate-in gap-8 fade-in-0 duration-500 md:grid-cols-2">
        <ProductZoomImage categoryName={categoryName} tint={activeColor?.hex} className="aspect-square w-full" />

        <div>
          {branchName && <Badge variant="outline">{branchName}</Badge>}
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{product.name}</h1>
          {categoryName && <p className="text-sm text-muted-foreground mt-1">{categoryName}</p>}
          <p className="mt-4 text-3xl font-bold">৳{product.price.toLocaleString()}</p>

          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{product.description}</p>

          {colorOptions.length > 0 && (
            <div className="mt-5">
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
                      selectedColor === i ? "border-primary ring-2 ring-primary/30 ring-offset-2 ring-offset-background" : "border-border"
                    )}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          <p className={cn("mt-4 text-sm", product.stock > 0 ? "text-muted-foreground" : "text-destructive")}>
            {product.stock > 0 ? `${product.stock} in stock at ${branchName}` : "Out of stock at this branch"}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-lg border">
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
              className="flex-1"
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
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight mb-4">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                categoryName={categories.find((c) => c.id === p.categoryId)?.name}
                branchName={branches.find((b) => b.id === p.branchId)?.name}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
