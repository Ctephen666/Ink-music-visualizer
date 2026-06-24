import type { SystemLog } from "../../state/appTypes";

interface SystemLogTabProps {
  logs: SystemLog[];
}

const TYPE_LABELS: Record<SystemLog["type"], string> = {
  info: "信息",
  success: "成功",
  warning: "警告",
  agent: "Agent",
  error: "错误",
};

export function SystemLogTab({ logs }: SystemLogTabProps) {
  return (
    <div className="space-y-3">
      {logs.length === 0 ? (
        <div className="rounded-md border border-ink-300/12 bg-black/18 p-4 text-sm text-ink-300">暂无系统日志。</div>
      ) : (
        logs.map((log) => (
          <div key={log.id} className="rounded-md border border-ink-300/12 bg-black/18 p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-ink-300">{log.time}</span>
              <span className="rounded border border-ink-300/15 px-2 py-0.5 text-[11px] text-celadon-200">
                {TYPE_LABELS[log.type]}
              </span>
            </div>
            <p className="mt-2 text-sm leading-5 text-ink-100">{log.message}</p>
          </div>
        ))
      )}
    </div>
  );
}