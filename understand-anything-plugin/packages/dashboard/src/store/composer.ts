import { create } from "zustand";
import type { ComposerPipelineState } from "../types/composer";
import { ComposerPipeline } from "../agents/pipeline";

interface ComposerStore {
  pipeline: ComposerPipelineState;
  compose: (topic: string, targetAge: number, difficulty: "easy" | "medium" | "hard") => Promise<void>;
  reset: () => void;
}

const INITIAL_STATE: ComposerPipelineState = {
  input: { topic: "", targetAge: 10, difficulty: "medium" },
  status: "idle",
};

const pipelineInstance = new ComposerPipeline();

export const useComposerStore = create<ComposerStore>()((set) => ({
  pipeline: INITIAL_STATE,

  compose: async (topic, targetAge, difficulty) => {
    set({
      pipeline: {
        input: { topic, targetAge, difficulty },
        status: "planning",
      },
    });

    try {
      // Planning
      const { plan, designs, configs, validations } = await (async () => {
        const plan = await new (await import("../agents/planner")).MockPlannerAgent().plan(topic, targetAge);
        set((s) => ({ pipeline: { ...s.pipeline, plan, status: "designing" } }));

        const designs = await new (await import("../agents/designer")).MockDesignerAgent().design(plan);
        set((s) => ({ pipeline: { ...s.pipeline, designs, status: "executing" } }));

        const executor = new (await import("../agents/executor")).MockExecutorAgent();
        const configs = await Promise.all(
          designs.map((d, i) => executor.execute(d, plan.cpaTree[i]))
        );
        set((s) => ({ pipeline: { ...s.pipeline, configs, status: "validating" } }));

        const validations = configs.map((c) => executor.validate(c));
        return { plan, designs, configs, validations };
      })();

      const hasErrors = validations.some((v) => !v.valid);
      if (hasErrors) {
        const allErrors = validations.flatMap((v) => v.errors);
        set({
          pipeline: {
            input: { topic, targetAge, difficulty },
            plan,
            designs,
            configs,
            status: "error",
            error: `验证失败: ${allErrors.join("; ")}`,
          },
        });
      } else {
        set({
          pipeline: {
            input: { topic, targetAge, difficulty },
            plan,
            designs,
            configs,
            status: "ready",
          },
        });
      }
    } catch (err) {
      set((s) => ({
        pipeline: {
          ...s.pipeline,
          status: "error",
          error: err instanceof Error ? err.message : "未知错误",
        },
      }));
    }
  },

  reset: () => set({ pipeline: INITIAL_STATE }),
}));
