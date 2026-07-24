import { UserRepository } from "@/repositories/user.repository";
import type { User } from "@/lib/types";

export const UserService = {
  getUsers(branchId?: number): User[] {
    return UserRepository.findAll(branchId);
  },
  getUser(id: number): User | undefined {
    return UserRepository.findById(id);
  },
  authenticate(email: string, password: string): User | undefined {
    const user = UserRepository.findByEmail(email);
    if (!user || user.password !== password) return undefined;
    return user;
  },
  createUser(data: Omit<User, "id" | "createdAt">): User {
    return UserRepository.create(data);
  },
  updateUser(id: number, data: Partial<User>): User | undefined {
    return UserRepository.update(id, data);
  },
  removeUser(id: number): void {
    UserRepository.remove(id);
  },
};
