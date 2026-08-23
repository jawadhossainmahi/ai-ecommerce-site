import { UserRepository } from "@/repositories/user.repository";
import type { User } from "@/lib/types";

type SafeUser = Omit<User, "password">;

export const UserService = {
  getUsers(branchId?: number): Promise<SafeUser[]> {
    return UserRepository.findAll(branchId);
  },
  getUser(id: number): Promise<SafeUser | undefined> {
    return UserRepository.findById(id);
  },
  authenticate(email: string, password: string): Promise<SafeUser | undefined> {
    return UserRepository.authenticate(email, password);
  },
  createUser(data: Omit<User, "id" | "createdAt">): Promise<SafeUser> {
    return UserRepository.create(data);
  },
  updateUser(id: number, data: Partial<User>): Promise<SafeUser | undefined> {
    return UserRepository.update(id, data);
  },
  removeUser(id: number): Promise<void> {
    return UserRepository.remove(id);
  },
};
