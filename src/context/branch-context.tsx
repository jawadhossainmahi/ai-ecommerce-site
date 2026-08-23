"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/auth-context";
import { BranchService } from "@/services/branch.service";
import type { Branch } from "@/lib/types";

const BRANCH_KEY = "commerceflow_selected_branch_v1";

interface BranchContextValue {
  branches: Branch[];
  selectedBranchId: number | null; // null = "All Branches" (super_admin only)
  setSelectedBranchId: (id: number | null) => void;
}

const BranchContext = createContext<BranchContextValue | undefined>(undefined);

export function BranchProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchIdState] = useState<number | null>(null);

  useEffect(() => {
    BranchService.getBranches().then(setBranches);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "super_admin") {
      setSelectedBranchIdState(user.branchId);
      return;
    }
    const raw = window.localStorage.getItem(BRANCH_KEY);
    setSelectedBranchIdState(raw ? JSON.parse(raw) : null);
  }, [user]);

  function setSelectedBranchId(id: number | null) {
    setSelectedBranchIdState(id);
    window.localStorage.setItem(BRANCH_KEY, JSON.stringify(id));
  }

  return (
    <BranchContext.Provider value={{ branches, selectedBranchId, setSelectedBranchId }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error("useBranch must be used within BranchProvider");
  return ctx;
}
