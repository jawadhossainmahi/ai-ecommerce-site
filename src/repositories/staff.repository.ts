import { db } from "@/lib/db";
import type { IStaffRepository } from "@/lib/contracts";
import type { Staff } from "@/lib/types";

export const StaffRepository: IStaffRepository = {
  findAll(branchId) {
    return branchId ? db.staff.filter((s) => s.branchId === branchId) : [...db.staff];
  },
  create(data) {
    const record: Staff = { ...data, id: db.nextId(db.staff) };
    db.staff.push(record);
    db.save();
    return record;
  },
  update(id, data) {
    const record = db.staff.find((s) => s.id === id);
    if (!record) return undefined;
    Object.assign(record, data);
    db.save();
    return record;
  },
};
