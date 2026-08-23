import { StaffRepository } from "@/repositories/staff.repository";
import { UserRepository } from "@/repositories/user.repository";
import type { Staff } from "@/lib/types";

export interface StaffWithUser extends Staff {
  name: string;
  email: string;
  role: string;
}

export const StaffService = {
  async getStaff(branchId?: number): Promise<StaffWithUser[]> {
    const staff = await StaffRepository.findAll(branchId);
    return Promise.all(
      staff.map(async (s) => {
        const user = await UserRepository.findById(s.userId);
        return {
          ...s,
          name: user?.name ?? "Unknown",
          email: user?.email ?? "",
          role: user?.role ?? "",
        };
      })
    );
  },
  updateStaff(id: number, data: Partial<Staff>): Promise<Staff | undefined> {
    return StaffRepository.update(id, data);
  },
};
