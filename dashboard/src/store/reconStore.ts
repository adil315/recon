import { create } from "zustand";

export interface StoredTrace {
  id: string;
  timestamp: string;
  developerName: string;
  intent: string;
  service: string;
  environment: string;
  status: "SAFETY_BLOCKED" | "INTERCEPTED_SOCRATIC" | "PASSED";
  safety: {
    passed: boolean;
    reasons: string[];
  };
  guardrails: {
    hasFriction: boolean;
    policiesTriggered: string[];
    warnings: string[];
  };
  output: string;
}

interface ReconState {
  selectedTraceId: string | null;
  filterStatus: string | "ALL";
  selectTrace: (id: string) => void;
  setFilterStatus: (status: string) => void;
}

export const useReconStore = create<ReconState>((set) => ({
  selectedTraceId: null,
  filterStatus: "ALL",
  selectTrace: (id) => set({ selectedTraceId: id }),
  setFilterStatus: (status) => set({ filterStatus: status }),
}));