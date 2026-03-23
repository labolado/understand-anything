import { create } from "zustand";

export type TopicId = "why-sky-blue" | "how-computer-works" | "human-body";

export interface TopicMeta {
  id: TopicId;
  title: string;
  emoji: string;
  description: string;
  theme: string;
}

interface ExploreStore {
  view: "picker" | "scene";
  currentTopic: TopicId | null;
  currentStep: number;
  age: number;

  selectTopic: (id: TopicId) => void;
  backToPicker: () => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setAge: (age: number) => void;
}

export const useExploreStore = create<ExploreStore>()((set, get) => ({
  view: "picker",
  currentTopic: null,
  currentStep: 0,
  age: 10,

  selectTopic: (id) =>
    set({ currentTopic: id, view: "scene", currentStep: 0 }),

  backToPicker: () =>
    set({ view: "picker", currentTopic: null, currentStep: 0 }),

  setStep: (step) => set({ currentStep: step }),

  nextStep: () => set((s) => ({ currentStep: s.currentStep + 1 })),

  prevStep: () =>
    set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) })),

  setAge: (age) => set({ age }),
}));
