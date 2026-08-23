import { supabase } from "@/lib/supabase-client";
import type { IProductImageRepository } from "@/lib/contracts";
import type { ProductImage } from "@/lib/types";

function fromDb(row: any): ProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    variantLabel: row.variant_label,
    url: row.url,
    isPrimary: row.is_primary,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

async function syncProductThumbnail(productId: number, url: string) {
  await supabase.from("products").update({ image_url: url }).eq("id", productId);
}

export const ProductImageRepository: IProductImageRepository = {
  async findByProduct(productId) {
    const { data, error } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order");
    if (error) throw error;
    return data.map(fromDb);
  },
  async findByProducts(productIds) {
    if (productIds.length === 0) return [];
    const { data, error } = await supabase
      .from("product_images")
      .select("*")
      .in("product_id", productIds)
      .order("sort_order");
    if (error) throw error;
    return data.map(fromDb);
  },
  async upload(productId, file, variantLabel) {
    const { count, error: countError } = await supabase
      .from("product_images")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);
    if (countError) throw countError;

    const ext = file.name.includes(".") ? file.name.split(".").pop() : "jpg";
    const path = `${productId}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file);
    if (uploadError) throw uploadError;
    const { data: publicUrl } = supabase.storage.from("product-images").getPublicUrl(path);

    const isFirstImage = (count ?? 0) === 0;
    const { data: row, error } = await supabase
      .from("product_images")
      .insert({
        product_id: productId,
        variant_label: variantLabel,
        url: publicUrl.publicUrl,
        is_primary: isFirstImage,
        sort_order: count ?? 0,
      })
      .select()
      .single();
    if (error) throw error;

    if (isFirstImage) await syncProductThumbnail(productId, publicUrl.publicUrl);
    return fromDb(row);
  },
  async setPrimary(imageId, productId) {
    const { error: clearError } = await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", productId);
    if (clearError) throw clearError;

    const { data: row, error } = await supabase
      .from("product_images")
      .update({ is_primary: true })
      .eq("id", imageId)
      .select()
      .single();
    if (error) throw error;

    await syncProductThumbnail(productId, row.url);
  },
  async remove(imageId) {
    const { error } = await supabase.from("product_images").delete().eq("id", imageId);
    if (error) throw error;
  },
};
