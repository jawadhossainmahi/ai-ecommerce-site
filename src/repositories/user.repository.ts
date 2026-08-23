import { supabase } from "@/lib/supabase-client";
import type { IUserRepository } from "@/lib/contracts";
import type { User } from "@/lib/types";

type SafeUser = Omit<User, "password">;

function fromDb(row: any): SafeUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    branchId: row.branch_id,
    avatar: row.avatar ?? undefined,
    createdAt: row.created_at,
  };
}

const SAFE_COLUMNS = "id, name, email, role, branch_id, avatar, created_at";

export const UserRepository: IUserRepository = {
  async findAll(branchId) {
    let query = supabase.from("users").select(SAFE_COLUMNS).order("id");
    if (branchId) query = query.eq("branch_id", branchId);
    const { data, error } = await query;
    if (error) throw error;
    return data.map(fromDb);
  },
  async findById(id) {
    const { data, error } = await supabase.from("users").select(SAFE_COLUMNS).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromDb(data) : undefined;
  },
  async authenticate(email, password) {
    const { data, error } = await supabase.rpc("authenticate_user", { p_email: email, p_password: password });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return row ? fromDb(row) : undefined;
  },
  async create(data) {
    const { data: row, error } = await supabase
      .from("users")
      .insert({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        branch_id: data.branchId,
        avatar: data.avatar,
      })
      .select(SAFE_COLUMNS)
      .single();
    if (error) throw error;
    return fromDb(row);
  },
  async update(id, data) {
    const patch: Record<string, unknown> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.email !== undefined) patch.email = data.email;
    if (data.password !== undefined) patch.password = data.password;
    if (data.role !== undefined) patch.role = data.role;
    if (data.branchId !== undefined) patch.branch_id = data.branchId;
    if (data.avatar !== undefined) patch.avatar = data.avatar;
    const { data: row, error } = await supabase.from("users").update(patch).eq("id", id).select(SAFE_COLUMNS).maybeSingle();
    if (error) throw error;
    return row ? fromDb(row) : undefined;
  },
  async remove(id) {
    const { error } = await supabase.from("users").delete().eq("id", id);
    if (error) throw error;
  },
};
