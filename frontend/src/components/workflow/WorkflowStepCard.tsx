import type { WorkflowStepState } from "../../state/appTypes";

interface WorkflowStepCardProps {
  step: WorkflowStepState;
  index: number;
  active: boolean;
  onClick: () => void;
}

const STATUS_LABELS: Record<WorkflowStepState["status"], string> = {
  pending: "待处理",
  active: "进行中",
  done: "已完成",
  error: "错误",
};

export function WorkflowStepCard({ step, index, active, onClick }: WorkflowStepCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-md border p-3 text-left transition ${
        active ? "border-celadon-200/50 bg-ink-50/10" : "border-ink-300/10 bg-black/18 hover:border-ink-100/25 hover:bg-ink-50/5"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs ${
              step.status === "done"
                ? "border-celadon-200/55 bg-celadon-600/25 text-celadon-200"
                : step.status === "active"
                  ? "border-ink-50/55 bg-ink-50 text-ink-950"
                  : step.status === "error"
                    ? "border-amber-200/40 bg-amber-950/20 text-amber-100"
                    : "border-ink-300/20 text-ink-300"
            }`}
          >
            {index + 1}
          </span>
          <div>
            <div className="text-sm font-medium text-ink-50">{step.title}</div>
            <div className="mt-0.5 text-xs text-ink-300">{step.description}</div>
          </div>
        </div>
        <span className="text-[11px] text-ink-300">{STATUS_LABELS[step.status]}</span>
      </div>
    </button>
  );
}