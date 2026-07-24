import { StaffRepository } from "@/repositories/staff.repository";
import { UserRepository } from "@/repositories/user.repository";
import type { Staff } from "@/lib/types";

export interface StaffWithUser extends Staff {
  name: string;
  email: string;
  role: string;
}

export const StaffService = {
  getStaff(branchId?: number): StaffWithUser[] {
    return StaffRepository.findAll(branchId).map((s) => {
      const user = UserRepository.findById(s.userId);
      return {
        ...s,
        name: user?.name ?? "Unknown",
        email: user?.email ?? "",
        role: user?.role ?? "",
      };
    });
  },
  updateStaff(id: number, data: Partial<Staff>): Staff | undefined {
    return StaffRepository.update(id, data);
  },
};
