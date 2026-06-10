"""
后端一键启动脚本。

用法：
    python run_server.py

说明：
    1. 自动检查并安装后端依赖。
    2. 如果 backend/.env 不存在，会自动从 .env.example 复制一份。
    3. 自动读取 backend/.env 中的 Agent Provider 配置。
    4. 默认启动 http://localhost:8000。
"""

from __future__ import annotations

import importlib.util
import os
import shutil
import subprocess
import sys
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parent
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

REQUIRED_MODULES = {
    "fastapi": "fastapi",
    "uvicorn": "uvicorn",
    "pydantic": "pydantic",
    "httpx": "httpx",
    "dotenv": "python-dotenv",
}


def ensure_dependencies() -> None:
    """启动前检查依赖；若缺失，则自动安装 requirements.txt。"""
    missing_packages = [
        package_name
        for module_name, package_name in REQUIRED_MODULES.items()
        if importlib.util.find_spec(module_name) is None
    ]

    if not missing_packages:
        return

    requirements = BACKEND_DIR / "requirements.txt"
    if not requirements.exists():
        print("缺少后端依赖：", ", ".join(missing_packages))
        print("同时未找到 requirements.txt，无法自动安装。")
        sys.exit(1)

    print("缺少后端依赖：", ", ".join(missing_packages))
    print("正在自动安装 requirements.txt ...")
    subprocess.check_call(
        [sys.executable, "-m", "pip", "install", "-r", str(requirements)]
    )


def ensure_env_file() -> None:
    """自动创建 .env，并提醒用户配置 DashScope 或 Ollama。"""
    env_file = BACKEND_DIR / ".env"
    example_file = BACKEND_DIR / ".env.example"

    if env_file.exists():
        return

    if example_file.exists():
        shutil.copyfile(example_file, env_file)
        print("未发现 backend/.env，已自动从 .env.example 创建。")
    else:
        print("未发现 backend/.env，也未找到 .env.example。")

    print("请按你的方案检查 .env：")
    print("    DashScope：填入 DASHSCOPE_API_KEY")
    print("    Ollama：设置 AGENT_PROVIDER=ollama，并确认 ollama serve 已启动")
    print()


def main() -> None:
    os.chdir(BACKEND_DIR)
    ensure_dependencies()
    ensure_env_file()

    print("正在启动墨韵随声后端服务...")
    print(f"服务地址：http://localhost:{PORT}")
    print("停止服务：在当前终端按 Ctrl+C")
    print()

    subprocess.run(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.main:app",
            "--reload",
            "--host",
            HOST,
            "--port",
            str(PORT),
        ],
        check=False,
    )


if __name__ == "__main__":
    main()
