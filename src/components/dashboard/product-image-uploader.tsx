"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Star, Trash2, Upload } from "lucide-react";
import { ProductImageService } from "@/services/product-image.service";
import { useAsyncData } from "@/hooks/use-async-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Multi-image upload for a single product, each image optionally tagged with
 * a variant label (a color, size, type — free text). Only rendered once a
 * product exists (create the product first, then attach photos).
 */
export function ProductImageUploader({ productId }: { productId: number }) {
  const { data: images, refresh } = useAsyncData(
    () => ProductImageService.getImages(productId),
    [productId],
    []
  );
  const [variantLabel, setVariantLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await ProductImageService.uploadImage(productId, file, variantLabel.trim() || null);
      }
      toast.success(files.length > 1 ? "Images uploaded." : "Image uploaded.");
      refresh();
    } catch {
      toast.error("Upload failed. Try a smaller image or check your connection.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSetPrimary(imageId: number) {
    await ProductImageService.setPrimaryImage(imageId, productId);
    refresh();
  }

  async function handleRemove(imageId: number) {
    await ProductImageService.removeImage(imageId);
    toast.success("Image removed.");
    refresh();
  }

  return (
    <div className="space-y-3">
      <Label>Images</Label>

      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1">
          <Label htmlFor="variant-label" className="text-xs text-muted-foreground font-normal">
            Color / type label (optional)
          </Label>
          <Input
            id="variant-label"
            placeholder="e.g. Classic Black, Large"
            value={variantLabel}
            onChange={(e) => setVariantLabel(e.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="gap-1.5"
        >
          <Upload className="size-3.5" />
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {images.length === 0 ? (
        <p className="text-sm text-muted-foreground">No images yet. Upload one to show a real photo on the storefront.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-lg border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.variantLabel ?? "Product"} className="aspect-square w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/60 px-1.5 py-1">
                <span className="truncate text-[10px] text-white">{img.variantLabel ?? "Default"}</span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Set as primary image"
                    onClick={() => handleSetPrimary(img.id)}
                    className={cn(
                      "rounded p-0.5 text-white hover:bg-white/20",
                      img.isPrimary && "text-amber-400"
                    )}
                  >
                    <Star className={cn("size-3", img.isPrimary && "fill-amber-400")} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete image"
                    onClick={() => handleRemove(img.id)}
                    className="rounded p-0.5 text-white hover:bg-white/20"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              </div>
              {img.isPrimary && (
                <span className="absolute right-1 top-1 rounded bg-amber-500 px-1 text-[9px] font-medium text-white">
                  Primary
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
