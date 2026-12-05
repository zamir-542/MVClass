"""Silent single-instance launcher for MV Vision Studio."""

from __future__ import annotations

from pathlib import Path
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser

STATUS_URL = "http://127.0.0.1:8765/api/status"
APP_URL = "http://127.0.0.1:8765/MV_Interactive_Guide.html"
POLL_INTERVAL_SECONDS = 0.15
STARTUP_TIMEOUT_SECONDS = 5.0


def is_server_up(timeout: float = 0.5) -> bool:
    """Return True if the local MV bridge server responds with HTTP 200."""
    try:
        with urllib.request.urlopen(STATUS_URL, timeout=timeout) as response:
            return response.status == 200
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


def ensure_server_running() -> None:
    """Start mv_bridge_server.py silently if not already listening on localhost."""
    if is_server_up():
        return

    learning_dir = Path(__file__).resolve().parent
    bridge_path = learning_dir / "mv_bridge_server.py"
    if not bridge_path.is_file():
        return

    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(
        subprocess, "DETACHED_PROCESS", 0
    )
    subprocess.Popen(
        [sys.executable, str(bridge_path)],
        cwd=str(learning_dir),
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=creationflags,
        close_fds=True,
    )

    deadline = time.monotonic() + STARTUP_TIMEOUT_SECONDS
    while time.monotonic() < deadline:
        if is_server_up():
            return
        time.sleep(POLL_INTERVAL_SECONDS)


def main() -> None:
    """Ensure the local bridge server is running and open the studio in a browser."""
    ensure_server_running()
    webbrowser.open(APP_URL)


if __name__ == "__main__":
    main()
