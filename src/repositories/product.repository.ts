import { supabase } from "@/lib/supabase-client";
import type { IProductRepository } from "@/lib/contracts";
import type { Product } from "@/lib/types";

function fromDb(row: any): Product {
  return {
    id: row.id,
    branchId: row.branch_id,
    name: row.name,
    sku: row.sku,
    categoryId: row.category_id,
    price: Number(row.price),
    cost: Number(row.cost),
    stock: row.stock,
    lowStockThreshold: row.low_stock_threshold,
    imageUrl: row.image_url,
    status: row.status,
    description: row.description,
    createdAt: row.created_at,
  };
}

function toDb(data: Partial<Product>) {
  const row: Record<string, unknown> = {};
  if (data.branchId !== undefined) row.branch_id = data.branchId;
  if (data.name !== undefined) row.name = data.name;
  if (data.sku !== undefined) row.sku = data.sku;
  if (data.categoryId !== undefined) row.category_id = data.categoryId;
  if (data.price !== undefined) row.price = data.price;
  if (data.cost !== undefined) row.cost = data.cost;
  if (data.stock !== undefined) row.stock = data.stock;
  if (data.lowStockThreshold !== undefined) row.low_stock_threshold = data.lowStockThreshold;
  if (data.imageUrl !== undefined) row.image_url = data.imageUrl;
  if (data.status !== undefined) row.status = data.status;
  if (data.description !== undefined) row.description = data.description;
  return row;
}

export const ProductRepository: IProductRepository = {
  async findAll(branchId) {
    let query = supabase.from("products").select("*").order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async findById(id) {
    const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromDb(data) : undefined;
  },
  async create(data) {
    const { data: row, error } = await supabase.from("products").insert(toDb(data)).select().single();
    if (error) throw error;
    return fromDb(row);
  },
  async update(id, data) {
    const { data: row, error } = await supabase.from("products").update(toDb(data)).eq("id", id).select().maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
  async adjustStock(id, delta) {
    const { data: current, error: readError } = await supabase.from("products").select("stock").eq("id", id).maybeSingle();
    if (readError) throw readError;
    if (!current) return undefined;
    const nextStock = Math.max(0, current.stock + delta);
    const { data: row, error } = await supabase
      .from("products")
      .update({ stock: nextStock })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
  async remove(id) {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
  },
};
