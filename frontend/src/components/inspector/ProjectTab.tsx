import type { ProjectMeta } from "../../types/agent";

interface ProjectTabProps {
  projectName: string;
  onProjectNameChange: (value: string) => void;
  projects: ProjectMeta[];
  loading: boolean;
  onSave: () => void;
  onRefresh: () => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ProjectTab({
  projectName,
  onProjectNameChange,
  projects,
  loading,
  onSave,
  onRefresh,
  onLoad,
  onDelete,
}: ProjectTabProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">项目存储</h3>
        <input
          value={projectName}
          onChange={(event) => onProjectNameChange(event.target.value)}
          className="mt-3 w-full rounded-md border border-ink-300/15 bg-black/25 px-3 py-2 text-sm text-ink-50 outline-none"
          placeholder="项目名称"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSave}
            disabled={loading}
            className="rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2 text-sm text-ink-950 disabled:opacity-60"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-md border border-ink-300/15 px-4 py-2 text-sm text-ink-50 disabled:opacity-60"
          >
            Refresh
          </button>
        </div>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">已保存项目</h3>
        <div className="mt-3 space-y-2">
          {projects.map((project) => (
            <div key={project.projectId} className="rounded border border-ink-300/10 bg-black/20 p-3">
              <div className="text-sm text-ink-50">{project.projectName}</div>
              <div className="mt-1 text-xs text-ink-300">{project.audioFileName ?? "未保存音频文件"}</div>
              <div className="mt-3 flex gap-2">
                <button className="rounded border border-ink-300/15 px-2 py-1 text-xs text-ink-50" onClick={() => onLoad(project.projectId)}>
                  载入
                </button>
                <button className="rounded border border-ink-300/15 px-2 py-1 text-xs text-ink-300" onClick={() => onDelete(project.projectId)}>
                  删除
                </button>
              </div>
            </div>
          ))}
          {!projects.length && <div className="text-sm text-ink-300">暂无已保存项目。</div>}
        </div>
      </section>
    </div>
  );
}
