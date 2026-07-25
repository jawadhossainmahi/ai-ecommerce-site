import { db } from "@/lib/db";
import type { IUserRepository } from "@/lib/contracts";
import type { User } from "@/lib/types";

export const UserRepository: IUserRepository = {
  findAll(branchId) {
    return branchId ? db.users.filter((u) => u.branchId === branchId) : [...db.users];
  },
  findById(id) {
    return db.users.find((u) => u.id === id);
  },
  findByEmail(email) {
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  create(data) {
    const user: User = {
      ...data,
      id: db.nextId(db.users),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.save();
    return user;
  },
  update(id, data) {
    const user = db.users.find((u) => u.id === id);
    if (!user) return undefined;
    Object.assign(user, data);
    db.save();
    return user;
  },
  remove(id) {
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      db.users.splice(idx, 1);
      db.save();
    }
  },
};
