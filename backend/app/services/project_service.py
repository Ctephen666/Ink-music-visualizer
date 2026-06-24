from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ..schemas import ProjectMeta, ProjectSaveRequest, ProjectSaveResponse

PROJECT_DIR = Path(__file__).resolve().parents[1] / "storage" / "projects"


def save_project(request: ProjectSaveRequest) -> ProjectSaveResponse:
    PROJECT_DIR.mkdir(parents=True, exist_ok=True)
    now = _now()
    project_id = uuid.uuid4().hex[:12]
    payload = request.model_dump(by_alias=True)
    payload["projectId"] = project_id
    payload["createdAt"] = payload.get("createdAt") or now
    payload["updatedAt"] = now

    path = _project_path(project_id)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return ProjectSaveResponse(projectId=project_id, saved=True, project=payload)


def list_projects() -> list[ProjectMeta]:
    PROJECT_DIR.mkdir(parents=True, exist_ok=True)
    projects: list[ProjectMeta] = []
    for path in sorted(PROJECT_DIR.glob("*.json"), key=lambda item: item.stat().st_mtime, reverse=True):
        data = _read_project_file(path)
        if not data:
            continue
        projects.append(
            ProjectMeta(
                projectId=str(data.get("projectId", path.stem)),
                projectName=str(data.get("projectName", "Untitled Project")),
                audioFileName=data.get("audioFileName"),
                createdAt=str(data.get("createdAt", "")),
                updatedAt=str(data.get("updatedAt", "")),
            )
        )
    return projects


def load_project(project_id: str) -> dict[str, Any]:
    path = _project_path(project_id)
    if not path.exists():
        raise FileNotFoundError(project_id)
    return _read_project_file(path)


def delete_project(project_id: str) -> dict[str, Any]:
    path = _project_path(project_id)
    if not path.exists():
        raise FileNotFoundError(project_id)
    path.unlink()
    return {"projectId": project_id, "deleted": True}


def _project_path(project_id: str) -> Path:
    safe_id = "".join(char for char in project_id if char.isalnum() or char in {"-", "_"})[:64]
    return PROJECT_DIR / f"{safe_id}.json"


def _read_project_file(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()
