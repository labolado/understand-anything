import { MockPlannerAgent } from "./planner";
import { MockDesignerAgent } from "./designer";
import { MockExecutorAgent } from "./executor";
import type { LessonPlan, SceneDesign } from "../types/composer";
import type { SRTCConfig } from "../types/srtc";

export class ComposerPipeline {
  private planner = new MockPlannerAgent();
  private designer = new MockDesignerAgent();
  private executor = new MockExecutorAgent();

  async compose(
    topic: string,
    targetAge: number,
    _difficulty: "easy" | "medium" | "hard"
  ): Promise<{
    plan: LessonPlan;
    designs: SceneDesign[];
    configs: SRTCConfig[];
    validations: Array<{ valid: boolean; errors: string[] }>;
  }> {
    // 1. Plan
    const plan = await this.planner.plan(topic, targetAge);

    // 2. Design
    const designs = await this.designer.design(plan);

    // 3. Execute (for each design + CPA node)
    const configs = await Promise.all(
      designs.map((d, i) => this.executor.execute(d, plan.cpaTree[i]))
    );

    // 4. Validate
    const validations = configs.map((c) => this.executor.validate(c));

    return { plan, designs, configs, validations };
  }
}
