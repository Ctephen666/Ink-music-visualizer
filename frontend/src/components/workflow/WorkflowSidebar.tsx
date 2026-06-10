import type { InspectorTab, WorkflowStepState } from "../../state/appTypes";
import { WorkflowStepCard } from "./WorkflowStepCard";

interface WorkflowSidebarProps {
  steps: WorkflowStepState[];
  activeTab: InspectorTab;
  onStepSelect: (tab: InspectorTab) => void;
}

export function WorkflowSidebar({ steps, activeTab, onStepSelect }: WorkflowSidebarProps) {
  return (
    <aside className="flex min-h-0 flex-col border-r border-ink-300/10 bg-ink-900/80 px-3 py-4">
      <div className="px-1 pb-4">
        <div className="text-xs uppercase tracking-[0.24em] text-celadon-200/70">Workflow</div>
        <h2 className="mt-2 font-serif text-lg text-ink-50">创作流程</h2>
        <p className="mt-1 text-xs leading-5 text-ink-300">
          从音乐输入到 Agent 导演，按山水画卷生成逻辑组织功能。
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {steps.map((step, index) => (
          <WorkflowStepCard
            key={step.id}
            step={step}
            index={index}
            active={step.tab === activeTab}
            onClick={() => onStepSelect(step.tab)}
          />
        ))}
      </div>
    </aside>
  );
}
