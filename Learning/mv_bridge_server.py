#!/usr/bin/env python3
"""
Machine Vision Academy — Visual Studio & OpenCvSharp Live Bridge Server
Binds strictly to 127.0.0.1:8765 for security.
Features:
1. Serves MV_Interactive_Guide.html and assets from the Learning directory.
2. POST /api/sync-vs : Backs up Program.cs (once to Program.backup.cs) and writes
   the active chapter's C# code directly to Program.cs so Visual Studio hot-reloads it!
3. POST /api/run-csharp : Writes the C# code to Program.cs, runs `dotnet run`,
   streams/captures real C# console output, and can run in:
   - "window" mode (pops up the real native OpenCV Cv2.ImShow windows on Windows!)
   - "headless" mode (auto-closes WaitKey after 50ms so you get instant console output in the browser without having to close popup windows).
4. POST /api/restore-backup : Restores the user's original multi-lesson Program.cs backup anytime.
"""

import http.server
import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent
LEARNING_DIR = PROJECT_DIR / "Learning"
CODE_DIR = LEARNING_DIR / "MVLessons_code"
PROGRAM_CS = PROJECT_DIR / "Program.cs"
BACKUP_CS = LEARNING_DIR / "Program.original_all_lessons.backup"
SAMPLE_IMG = LEARNING_DIR / "crop_1.png"
LIVE_OUT_DIR = LEARNING_DIR / ".live_outputs"

LESSON_FILES = {
    1: "Lesson1.cs",
    2: "Lesson2.cs",
    3: "Lesson3.cs",
    4: "Lesson4.cs",
    5: "Lesson5.cs",
    6: "Lesson6.cs",
    7: "Lesson7_Noise.cs",
    8: "Lesson8_Convolution.cs",
    9: "Lesson9_BlurCompare.cs",
    10: "Lesson10_SharpenFocus.cs",
    11: "Lesson11_Histogram.cs",
    12: "Lesson12_EqualizeCLAHE.cs",
    13: "Lesson13_MiniProject.cs",
}


def ensure_backup():
    """Back up the user's original Program.cs once so nothing is ever lost."""
    if PROGRAM_CS.exists() and not BACKUP_CS.exists():
        shutil.copy2(PROGRAM_CS, BACKUP_CS)


def fix_sample_paths(code: str) -> str:
    """Point hardcoded sample.png / crop_1.png paths to the actual existing Learning\\crop_1.png."""
    real_img = str(SAMPLE_IMG)
    code = code.replace(r"C:\Users\zamir\Desktop\projects\MV\mv-week1-csharp\sample.png", real_img)
    code = code.replace(r"C:\Users\zamir\Desktop\projects\MV\crop_1.png", real_img)
    return code


def load_canonical_lesson_code(chapter_id: int) -> str:
    fname = LESSON_FILES.get(chapter_id)
    if not fname:
        return ""
    fpath = CODE_DIR / fname
    if not fpath.exists():
        return ""
    raw = fpath.read_text(encoding="utf-8", errors="replace")
    return fix_sample_paths(raw)


class BridgeHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(LEARNING_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/status":
            ensure_backup()
            self._send_json(200, {
                "connected": True,
                "projectDir": str(PROJECT_DIR),
                "programCs": str(PROGRAM_CS),
                "backupCs": str(BACKUP_CS),
                "hasBackup": BACKUP_CS.exists(),
            })
            return
        return super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            data = json.loads(raw_body)
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON payload"})
            return

        if self.path == "/api/sync-vs":
            ensure_backup()
            code = data.get("code", "")
            chapter_id = int(data.get("chapterId", 0))
            if not code.strip() and chapter_id in LESSON_FILES:
                code = load_canonical_lesson_code(chapter_id)
            if not code.strip():
                self._send_json(400, {"ok": False, "error": "Empty C# code"})
                return
            code = fix_sample_paths(code)
            PROGRAM_CS.write_text(code, encoding="utf-8")
            self._send_json(200, {
                "ok": True,
                "message": f"Synced Chapter {chapter_id} directly to Program.cs! Visual Studio is now ready (press F5 or click Run C# here).",
                "programCs": str(PROGRAM_CS),
            })
            return

        if self.path == "/api/restore-backup":
            if BACKUP_CS.exists():
                shutil.copy2(BACKUP_CS, PROGRAM_CS)
                self._send_json(200, {
                    "ok": True,
                    "message": "Restored your original all-lessons Program.cs from Program.original_all_lessons.cs!",
                })
            else:
                self._send_json(404, {"ok": False, "error": "No backup file found."})
            return

        if self.path == "/api/run-csharp":
            ensure_backup()
            code = data.get("code", "")
            chapter_id = int(data.get("chapterId", 0))
            mode = data.get("mode", "console")  # "console" (auto-close windows fast) or "windows" (keep Cv2.ImShow open)

            if not code.strip() and chapter_id in LESSON_FILES:
                code = load_canonical_lesson_code(chapter_id)
            if not code.strip():
                self._send_json(400, {"ok": False, "error": "Empty C# code"})
                return

            code = fix_sample_paths(code)

            # Always write the clean code to Program.cs first so Visual Studio stays synced
            clean_code_for_vs = code

            if mode == "console":
                # Clear previous captured OpenCV images
                LIVE_OUT_DIR.mkdir(parents=True, exist_ok=True)
                for old_img in LIVE_OUT_DIR.glob("*.png"):
                    try:
                        old_img.unlink()
                    except Exception:
                        pass

                # Redirect Cv2.ImShow -> _MvCap.Show (saves real PNGs for the browser gallery!)
                # and make WaitKey / DestroyAllWindows instant no-ops so execution never hangs.
                run_code = code.replace("Cv2.ImShow(", "_MvCap.Show(")
                run_code = run_code.replace("Cv2.WaitKey(", "_MvCap.Noop(")
                run_code = run_code.replace("Cv2.DestroyAllWindows(", "_MvCap.NoopVoid(")

                out_dir_escaped = str(LIVE_OUT_DIR).replace('"', '""')
                helper_cls = f"""

// Auto-injected by MV Bridge to capture real Cv2.ImShow outputs for the browser
static class _MvCap
{{
    static int _n = 0;
    public static void Show(string title, OpenCvSharp.Mat m)
    {{
        if (m == null || m.Empty()) return;
        string safe = System.Text.RegularExpressions.Regex.Replace(title ?? "window", @"[^a-zA-Z0-9_\\- ]", "_").Trim();
        if (string.IsNullOrEmpty(safe)) safe = "window";
        string fname = $"{{++_n:D2}}_{{safe}}.png";
        string fullPath = System.IO.Path.Combine(@"{out_dir_escaped}", fname);
        OpenCvSharp.Cv2.ImWrite(fullPath, m);
    }}
    public static int Noop(int delay = 0) => 0;
    public static void NoopVoid() {{ }}
}}
"""
                run_code = run_code + helper_cls
            else:
                run_code = code

            PROGRAM_CS.write_text(run_code, encoding="utf-8")

            # Clean up any lingering MVLessons.exe (e.g., an open Cv2.ImShow window)
            # so Windows does not lock bin\Debug\net10.0\MVLessons.exe during build.
            subprocess.run(
                ["taskkill", "/F", "/IM", "MVLessons.exe"],
                capture_output=True,
                text=True,
            )

            t0 = time.time()
            try:
                if mode == "windows":
                    # Step 1: Build synchronously so any C# syntax errors appear in the browser
                    build_proc = subprocess.run(
                        ["dotnet", "build", str(PROJECT_DIR)],
                        cwd=str(PROJECT_DIR),
                        capture_output=True,
                        text=True,
                        timeout=45,
                    )
                    elapsed_ms = int((time.time() - t0) * 1000)
                    PROGRAM_CS.write_text(clean_code_for_vs, encoding="utf-8")

                    if build_proc.returncode != 0:
                        self._send_json(200, {
                            "ok": False,
                            "exitCode": build_proc.returncode,
                            "elapsedMs": elapsed_ms,
                            "stdout": build_proc.stdout,
                            "stderr": build_proc.stderr,
                            "mode": mode,
                        })
                        return

                    # Step 2: Launch MVLessons.exe in its own visible console + OpenCV windows (no timeout!)
                    exe_path = PROJECT_DIR / "bin" / "Debug" / "net10.0" / "MVLessons.exe"
                    subprocess.Popen(
                        [str(exe_path)],
                        cwd=str(PROJECT_DIR),
                        creationflags=getattr(subprocess, "CREATE_NEW_CONSOLE", 0),
                    )
                    self._send_json(200, {
                        "ok": True,
                        "exitCode": 0,
                        "elapsedMs": elapsed_ms,
                        "stdout": (
                            f"[LAUNCHED NATIVE OPENCV WINDOWS + CONSOLE]\n"
                            f"Built in {elapsed_ms} ms and launched: {exe_path}\n"
                            f"Check your taskbar / desktop for the MVLessons console and Cv2.ImShow image window(s).\n"
                            f"Keep them open as long as you like — clicking Run again will automatically close old windows and rebuild!"
                        ),
                        "stderr": "",
                        "mode": mode,
                    })
                    return

                proc = subprocess.run(
                    ["dotnet", "run", "--project", str(PROJECT_DIR)],
                    cwd=str(PROJECT_DIR),
                    capture_output=True,
                    text=True,
                    timeout=45,
                )
                elapsed_ms = int((time.time() - t0) * 1000)
                # Restore clean WaitKey(0) in Program.cs for Visual Studio
                PROGRAM_CS.write_text(clean_code_for_vs, encoding="utf-8")

                # Collect any captured Cv2.ImShow PNGs to display right inside the browser
                images = []
                if LIVE_OUT_DIR.exists():
                    ts = int(time.time() * 1000)
                    for png in sorted(LIVE_OUT_DIR.glob("*.png")):
                        # Strip leading "01_" prefix for display title
                        title = re.sub(r"^\d+_", "", png.stem)
                        images.append({
                            "title": title,
                            "url": f"/.live_outputs/{png.name}?t={ts}",
                        })

                self._send_json(200, {
                    "ok": proc.returncode == 0,
                    "exitCode": proc.returncode,
                    "elapsedMs": elapsed_ms,
                    "stdout": proc.stdout,
                    "stderr": proc.stderr,
                    "images": images,
                    "mode": mode,
                })
            except subprocess.TimeoutExpired:
                subprocess.run(["taskkill", "/F", "/IM", "MVLessons.exe"], capture_output=True, text=True)
                PROGRAM_CS.write_text(clean_code_for_vs, encoding="utf-8")
                self._send_json(200, {
                    "ok": False,
                    "exitCode": -1,
                    "elapsedMs": int((time.time() - t0) * 1000),
                    "stdout": "",
                    "stderr": "Execution timed out (45s). Any lingering MVLessons.exe process was automatically cleaned up.",
                    "mode": mode,
                })
            except Exception as e:
                PROGRAM_CS.write_text(clean_code_for_vs, encoding="utf-8")
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        self._send_json(404, {"ok": False, "error": "Unknown endpoint"})


if __name__ == "__main__":
    ensure_backup()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), BridgeHandler)
    print("MV Visual Studio Bridge Server listening on http://127.0.0.1:8765")
    server.serve_forever()
