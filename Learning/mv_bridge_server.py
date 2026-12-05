#!/usr/bin/env python3
"""
Machine Vision Academy — Visual Studio & OpenCvSharp Live Bridge Server
Supports two modes:
- local (default): binds strictly to 127.0.0.1:8765 for Windows Visual Studio + native Cv2.ImShow.
- cloud (MV_MODE=cloud): binds to 0.0.0.0:7860 for Docker / Hugging Face Spaces with passcode auth,
  rate limiting, stripped subprocess env, and serialized headless Linux .NET 10 + OpenCvSharp4 execution.
"""

import hmac
import hashlib
import http.cookies
import http.server
import json
import os
import re
import secrets
import shutil
import signal
import subprocess
import sys
import threading
import time
import urllib.parse
from pathlib import Path

RAW_MODE = os.environ.get("MV_MODE", "local").strip().lower()
if RAW_MODE not in ("local", "cloud"):
    raise SystemExit(f"Invalid MV_MODE={RAW_MODE!r}; expected 'local' or 'cloud'.")
MV_MODE = RAW_MODE

MV_HOST = os.environ.get("MV_HOST", "0.0.0.0" if MV_MODE == "cloud" else "127.0.0.1").strip()
if MV_MODE == "local" and MV_HOST not in ("127.0.0.1", "localhost", "::1"):
    raise SystemExit(f"Unsafe MV_HOST={MV_HOST!r} for local mode; must be loopback.")

MV_PORT = int(os.environ.get("PORT") or os.environ.get("MV_PORT") or ("10000" if MV_MODE == "cloud" else "8765"))

LEARNING_DIR = Path(os.environ.get("MV_LEARNING_DIR", str(Path(__file__).resolve().parent))).resolve()
PROJECT_DIR = Path(os.environ.get("MV_PROJECT_DIR", str(LEARNING_DIR.parent))).resolve()
CODE_DIR = LEARNING_DIR / "MVLessons_code"
PROGRAM_CS = PROJECT_DIR / "Program.cs"
BACKUP_CS = LEARNING_DIR / "Program.original_all_lessons.backup"
SAMPLE_IMG = LEARNING_DIR / "crop_1.png"
LIVE_OUT_DIR = LEARNING_DIR / ".live_outputs"

RUNNER_DIR = Path(os.environ.get("MV_RUNNER_DIR", str(PROJECT_DIR))).resolve()
RUNNER_PROGRAM_CS = RUNNER_DIR / "Program.cs"
CLOUD_STUB_CS = 'Console.WriteLine("Ready");\n'

CLOUD_PASSCODE = os.environ.get("MV_RUNNER_PASSCODE", "").strip()
MIN_PASSCODE_LEN = 8
MAX_BODY_BYTES = 131072
MAX_CODE_BYTES = 65536
MAX_OUTPUT_BYTES = 262144
MAX_CAPTURED_IMAGES = 24
RUN_TIMEOUT = 45
RUN_LOCK = threading.Lock()

# Per-IP authentication rate limiter for cloud mode
AUTH_LOCK = threading.Lock()
FAILED_ATTEMPTS: dict[str, list[float]] = {}
LOCKED_UNTIL: dict[str, float] = {}
MAX_AUTH_FAILS = 5
AUTH_WINDOW_SECONDS = 60.0
AUTH_LOCKOUT_SECONDS = 60.0

# Ephemeral per-boot signing secret so cookies hold an HMAC token rather than raw passcode
SESSION_COOKIE_NAME = "mv_session"
SESSION_TTL_SECONDS = 30 * 24 * 3600
BOOT_SECRET = secrets.token_bytes(32)

PUBLIC_CLOUD_FILES = {
    "/MV_Interactive_Guide.html",
    "/mv_lessons_data.js",
    "/tailwindcss.min.js",
    "/manifest.webmanifest",
    "/sw.js",
    "/mv_studio_logo.png",
    "/mv_studio_logo_192.png",
    "/favicon.ico",
    "/crop_1.png",
}

LIVE_OUTPUT_PATH_RE = re.compile(r"^/\.live_outputs/([0-9a-f]{16})/([A-Za-z0-9_\- ]+\.png)$")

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
    """Back up the user's original Program.cs once in local mode so nothing is lost."""
    if MV_MODE == "local" and PROGRAM_CS.exists() and not BACKUP_CS.exists():
        shutil.copy2(PROGRAM_CS, BACKUP_CS)


def _session_key() -> bytes:
    return hashlib.sha256(BOOT_SECRET + CLOUD_PASSCODE.encode("utf-8")).digest()


def _make_session_token() -> str:
    exp = int(time.time()) + SESSION_TTL_SECONDS
    payload = str(exp).encode("ascii")
    sig = hmac.new(_session_key(), payload, hashlib.sha256).hexdigest()
    return f"{exp}.{sig}"


def _verify_session_token(token: str) -> bool:
    if len(CLOUD_PASSCODE) < MIN_PASSCODE_LEN or "." not in token:
        return False
    exp_s, sig = token.split(".", 1)
    try:
        exp = int(exp_s)
    except ValueError:
        return False
    if exp < int(time.time()):
        return False
    expected = hmac.new(_session_key(), exp_s.encode("ascii"), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)


def _extract_cookie_token(headers) -> str:
    raw = headers.get("Cookie")
    if not raw:
        return ""
    jar = http.cookies.SimpleCookie()
    try:
        jar.load(raw)
    except http.cookies.CookieError:
        return ""
    morsel = jar.get(SESSION_COOKIE_NAME)
    return morsel.value.strip() if morsel else ""


def is_authorized(headers) -> bool:
    """Verify request authorization. Local mode trusts loopback; cloud mode fails closed."""
    if MV_MODE != "cloud":
        return True
    if len(CLOUD_PASSCODE) < MIN_PASSCODE_LEN:
        return False
    provided = (headers.get("X-MV-Passcode") or "").strip()
    if provided and hmac.compare_digest(provided.encode("utf-8"), CLOUD_PASSCODE.encode("utf-8")):
        return True
    cookie_token = _extract_cookie_token(headers)
    if cookie_token and _verify_session_token(cookie_token):
        return True
    return False


def _client_key(handler) -> str:
    forwarded = (handler.headers.get("X-Forwarded-For") or "").strip()
    if forwarded:
        return forwarded.split(",")[0].strip()
    return handler.client_address[0] if handler.client_address else "unknown"


def _is_rate_limited(client_ip: str) -> bool:
    now = time.monotonic()
    with AUTH_LOCK:
        until = LOCKED_UNTIL.get(client_ip, 0.0)
        if now < until:
            return True
        LOCKED_UNTIL.pop(client_ip, None)
        return False


def _record_auth_result(client_ip: str, ok: bool) -> None:
    now = time.monotonic()
    with AUTH_LOCK:
        if ok:
            FAILED_ATTEMPTS.pop(client_ip, None)
            LOCKED_UNTIL.pop(client_ip, None)
            return
        recent = [t for t in FAILED_ATTEMPTS.get(client_ip, []) if (now - t) <= AUTH_WINDOW_SECONDS]
        recent.append(now)
        FAILED_ATTEMPTS[client_ip] = recent
        if len(recent) >= MAX_AUTH_FAILS:
            LOCKED_UNTIL[client_ip] = now + AUTH_LOCKOUT_SECONDS
            FAILED_ATTEMPTS[client_ip] = []


def _is_local_origin_ok(headers) -> bool:
    host = (headers.get("Host") or "").split(":", 1)[0].strip().lower()
    if host not in ("127.0.0.1", "localhost"):
        return False
    origin = (headers.get("Origin") or "").strip()
    if origin:
        parsed = urllib.parse.urlsplit(origin)
        if (parsed.hostname or "").lower() not in ("127.0.0.1", "localhost"):
            return False
    return True


def _build_safe_subprocess_env() -> dict[str, str]:
    """Strip host secrets (including MV_RUNNER_PASSCODE) from compiled C# subprocesses."""
    if MV_MODE != "cloud":
        return os.environ.copy()
    allowed = (
        "PATH",
        "HOME",
        "DOTNET_CLI_HOME",
        "NUGET_PACKAGES",
        "DOTNET_CLI_TELEMETRY_OPTOUT",
        "DOTNET_NOLOGO",
        "DOTNET_SKIP_FIRST_TIME_EXPERIENCE",
        "DOTNET_gcServer",
        "DOTNET_GCHeapHardLimit",
        "DOTNET_EnableDiagnostics",
        "MSBUILDDISABLENODEREUSE",
        "LANG",
        "LC_ALL",
        "TMPDIR",
        "TEMP",
        "TMP",
    )
    return {k: os.environ[k] for k in allowed if k in os.environ}


def fix_sample_paths(code: str) -> str:
    """Point hardcoded sample paths to the actual existing Learning/crop_1.png."""
    real_img = str(SAMPLE_IMG)
    code = code.replace(r"C:\Users\zamir\Desktop\projects\MV\mv-week1-csharp\sample.png", real_img)
    code = code.replace(r"C:\Users\zamir\Desktop\projects\MV\crop_1.png", real_img)
    if MV_MODE == "cloud" or os.name != "nt":
        code = re.sub(
            r"(?<![A-Za-z0-9_/\\])Learning(?:\\+|/)crop_1\.png",
            lambda _: real_img,
            code,
        )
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


def prune_live_outputs():
    """Keep recent per-run capture directories bounded on disk."""
    LIVE_OUT_DIR.mkdir(parents=True, exist_ok=True)
    now = time.time()
    dirs = [p for p in LIVE_OUT_DIR.iterdir() if p.is_dir()]
    dirs.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    for idx, d in enumerate(dirs):
        if idx >= 20 or (now - d.stat().st_mtime) > 600:
            shutil.rmtree(d, ignore_errors=True)
    for old_img in LIVE_OUT_DIR.glob("*.png"):
        try:
            old_img.unlink()
        except OSError:
            pass


def _truncate_output(text: str) -> str:
    raw = text.encode("utf-8", errors="replace")
    if len(raw) <= MAX_OUTPUT_BYTES:
        return text
    return raw[:MAX_OUTPUT_BYTES].decode("utf-8", errors="ignore") + "\n...[output truncated at 256 KB]..."


class BridgeHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(LEARNING_DIR), **kwargs)

    def setup(self):
        super().setup()
        if self.connection:
            self.connection.settimeout(15)

    def log_message(self, format, *args):
        # Avoid leaking headers or excessive noisy logs
        sys.stderr.write(f"[MVBridge] {args[0] if args else format}\n")

    def list_directory(self, path):
        self._send_json(404, {"ok": False, "error": "Directory listing disabled"})
        return None

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        req_path = urllib.parse.urlsplit(getattr(self, "path", "")).path
        if req_path.startswith("/api/") or req_path.startswith("/.live_outputs/") or req_path in ("/sw.js", "/manifest.webmanifest"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _send_json(self, status: int, payload: dict, extra_headers: list[tuple[str, str]] | None = None):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _cookie_header(self, token: str, max_age: int) -> tuple[str, str]:
        proto = (self.headers.get("X-Forwarded-Proto") or "").lower()
        secure_attr = "; Secure" if proto == "https" else ""
        return (
            "Set-Cookie",
            f"{SESSION_COOKIE_NAME}={token}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Strict{secure_attr}",
        )

    def _normalized_path(self) -> str | None:
        raw_path = urllib.parse.urlsplit(self.path).path
        decoded = urllib.parse.unquote(raw_path)
        if "\x00" in decoded or "\\" in decoded or "/../" in decoded or decoded.endswith("/.."):
            return None
        return decoded

    def _check_static_access(self, url_path: str) -> bool:
        if MV_MODE != "cloud":
            return True
        if url_path in PUBLIC_CLOUD_FILES:
            return True
        if LIVE_OUTPUT_PATH_RE.match(url_path):
            return is_authorized(self.headers)
        return False

    def do_HEAD(self):
        url_path = self._normalized_path()
        if url_path is None:
            self._send_json(400, {"ok": False, "error": "Bad request path"})
            return
        if url_path in ("/", "") or url_path == "/api/status":
            self.send_response(200 if url_path == "/api/status" else 302)
            if url_path in ("/", ""):
                self.send_header("Location", "/MV_Interactive_Guide.html")
            self.end_headers()
            return
        if not self._check_static_access(url_path):
            code = 401 if LIVE_OUTPUT_PATH_RE.match(url_path) else 404
            self.send_response(code)
            self.end_headers()
            return
        super().do_HEAD()

    def do_GET(self):
        url_path = self._normalized_path()
        if url_path is None:
            self._send_json(400, {"ok": False, "error": "Bad request path"})
            return

        if url_path in ("/", ""):
            self.send_response(302)
            self.send_header("Location", "/MV_Interactive_Guide.html")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if url_path == "/api/status":
            if MV_MODE == "cloud":
                client_ip = _client_key(self)
                if _is_rate_limited(client_ip):
                    self._send_json(429, {"connected": True, "mode": "cloud", "error": "Too many failed passcode attempts. Wait 60s."})
                    return
                provided_hdr = (self.headers.get("X-MV-Passcode") or "").strip()
                authed = is_authorized(self.headers)
                if provided_hdr:
                    _record_auth_result(client_ip, authed)
                extra = [self._cookie_header(_make_session_token(), SESSION_TTL_SECONDS)] if authed else None
                self._send_json(
                    200,
                    {
                        "connected": True,
                        "mode": "cloud",
                        "requiresAuth": True,
                        "authConfigured": len(CLOUD_PASSCODE) >= MIN_PASSCODE_LEN,
                        "authenticated": authed,
                    },
                    extra_headers=extra,
                )
            else:
                ensure_backup()
                self._send_json(200, {
                    "connected": True,
                    "mode": "local",
                    "requiresAuth": False,
                    "authConfigured": True,
                    "authenticated": True,
                    "projectDir": str(PROJECT_DIR),
                    "programCs": str(PROGRAM_CS),
                    "backupCs": str(BACKUP_CS),
                    "hasBackup": BACKUP_CS.exists(),
                })
            return

        if not self._check_static_access(url_path):
            if LIVE_OUTPUT_PATH_RE.match(url_path):
                self._send_json(401, {"ok": False, "error": "Authentication required"})
            else:
                self._send_json(404, {"ok": False, "error": "Not found"})
            return

        return super().do_GET()

    def do_POST(self):
        url_path = self._normalized_path()
        if url_path is None:
            self._send_json(400, {"ok": False, "error": "Bad request path"})
            return

        if MV_MODE == "local":
            if not _is_local_origin_ok(self.headers):
                self._send_json(403, {"ok": False, "error": "Cross-origin requests are forbidden in local mode."})
                return
            ctype = (self.headers.get("Content-Type") or "").split(";", 1)[0].strip().lower()
            if ctype != "application/json":
                self._send_json(415, {"ok": False, "error": "Content-Type must be application/json."})
                return

        if url_path in ("/api/sync-vs", "/api/restore-backup") and MV_MODE == "cloud":
            self._send_json(403, {"ok": False, "error": "Visual Studio desktop actions are disabled in Cloud Mode."})
            return

        if url_path == "/api/logout":
            self._send_json(
                200,
                {"ok": True},
                extra_headers=[self._cookie_header("", 0)],
            )
            return

        if url_path in ("/api/auth", "/api/run-csharp") and MV_MODE == "cloud":
            if len(CLOUD_PASSCODE) < MIN_PASSCODE_LEN:
                self._send_json(503, {
                    "ok": False,
                    "exitCode": -1,
                    "error": "Cloud runner passcode is not configured (set MV_RUNNER_PASSCODE >= 8 chars in Render Environment Variables).",
                })
                return
            client_ip = _client_key(self)
            if _is_rate_limited(client_ip):
                self._send_json(429, {
                    "ok": False,
                    "exitCode": -1,
                    "error": "Too many failed passcode attempts. Please wait 60 seconds and try again.",
                })
                return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"ok": False, "error": "Invalid Content-Length header"})
            return

        if length < 0 or length > MAX_BODY_BYTES:
            self._send_json(413, {"ok": False, "error": f"Payload too large (max {MAX_BODY_BYTES} bytes)"})
            return

        raw_body = self.rfile.read(length).decode("utf-8", errors="replace") if length > 0 else "{}"
        try:
            data = json.loads(raw_body)
            if not isinstance(data, dict):
                raise ValueError("JSON body must be an object")
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON payload"})
            return

        if url_path == "/api/auth":
            if MV_MODE != "cloud":
                self._send_json(200, {"ok": True, "authenticated": True})
                return
            client_ip = _client_key(self)
            candidate = str(data.get("passcode") or self.headers.get("X-MV-Passcode") or "").strip()
            ok = bool(candidate) and hmac.compare_digest(candidate.encode("utf-8"), CLOUD_PASSCODE.encode("utf-8"))
            _record_auth_result(client_ip, ok)
            if not ok:
                self._send_json(401, {"ok": False, "authenticated": False, "error": "Invalid passcode."})
                return
            self._send_json(
                200,
                {"ok": True, "authenticated": True},
                extra_headers=[self._cookie_header(_make_session_token(), SESSION_TTL_SECONDS)],
            )
            return

        if url_path == "/api/sync-vs":
            ensure_backup()
            code = data.get("code", "")
            if not isinstance(code, str):
                self._send_json(400, {"ok": False, "error": "Code must be a string"})
                return
            try:
                chapter_id = int(data.get("chapterId", 0))
            except (TypeError, ValueError):
                chapter_id = 0
            if not code.strip() and chapter_id in LESSON_FILES:
                code = load_canonical_lesson_code(chapter_id)
            if not code.strip():
                self._send_json(400, {"ok": False, "error": "Empty C# code"})
                return
            if len(code.encode("utf-8")) > MAX_CODE_BYTES:
                self._send_json(413, {"ok": False, "error": f"Code exceeds max size ({MAX_CODE_BYTES} bytes)"})
                return
            code = fix_sample_paths(code)
            PROGRAM_CS.write_text(code, encoding="utf-8")
            self._send_json(200, {
                "ok": True,
                "message": f"Synced Chapter {chapter_id} directly to Program.cs! Visual Studio is now ready (press F5 or click Run C# here).",
                "programCs": str(PROGRAM_CS),
            })
            return

        if url_path == "/api/restore-backup":
            if BACKUP_CS.exists():
                shutil.copy2(BACKUP_CS, PROGRAM_CS)
                self._send_json(200, {
                    "ok": True,
                    "message": "Restored your original all-lessons Program.cs from Program.original_all_lessons.cs!",
                })
            else:
                self._send_json(404, {"ok": False, "error": "No backup file found."})
            return

        if url_path == "/api/run-csharp":
            extra_headers = None
            if MV_MODE == "cloud":
                client_ip = _client_key(self)
                authed = is_authorized(self.headers)
                _record_auth_result(client_ip, authed)
                if not authed:
                    self._send_json(401, {
                        "ok": False,
                        "exitCode": -1,
                        "error": "Invalid or missing runner passcode.",
                    })
                    return
                extra_headers = [self._cookie_header(_make_session_token(), SESSION_TTL_SECONDS)]

            code = data.get("code", "")
            if not isinstance(code, str):
                self._send_json(400, {"ok": False, "exitCode": -1, "error": "Code must be a string"})
                return

            mode = data.get("mode", "console")
            if not isinstance(mode, str) or mode not in ("console", "windows"):
                self._send_json(400, {"ok": False, "exitCode": -1, "error": "Invalid execution mode"})
                return
            if MV_MODE == "cloud" and mode != "console":
                self._send_json(400, {"ok": False, "exitCode": -1, "error": "Desktop window mode is only available on local Windows."})
                return

            try:
                chapter_id = int(data.get("chapterId", 0))
            except (TypeError, ValueError):
                chapter_id = 0

            if not code.strip() and chapter_id in LESSON_FILES:
                code = load_canonical_lesson_code(chapter_id)
            if not code.strip():
                self._send_json(400, {"ok": False, "exitCode": -1, "error": "Empty C# code"})
                return
            if len(code.encode("utf-8")) > MAX_CODE_BYTES:
                self._send_json(413, {"ok": False, "exitCode": -1, "error": f"Code exceeds max size ({MAX_CODE_BYTES} bytes)"})
                return

            ensure_backup()
            code = fix_sample_paths(code)
            clean_code_for_vs = code

            with RUN_LOCK:
                if mode == "console":
                    prune_live_outputs()
                    run_id = secrets.token_hex(8)
                    run_out_dir = LIVE_OUT_DIR / run_id
                    run_out_dir.mkdir(parents=True, exist_ok=True)

                    run_code = code.replace("Cv2.ImShow(", "_MvCap.Show(")
                    run_code = run_code.replace("Cv2.WaitKey(", "_MvCap.Noop(")
                    run_code = run_code.replace("Cv2.DestroyAllWindows(", "_MvCap.NoopVoid(")

                    out_dir_escaped = str(run_out_dir).replace('"', '""')
                    helper_cls = f"""

// Auto-injected by MV Bridge to capture real Cv2.ImShow outputs for the browser
static class _MvCap
{{
    static int _n = 0;
    public static void Show(string title, OpenCvSharp.Mat m)
    {{
        if (m == null || m.Empty() || _n >= {MAX_CAPTURED_IMAGES}) return;
        string safe = System.Text.RegularExpressions.Regex.Replace(title ?? "window", @"[^a-zA-Z0-9_\\- ]", "_").Trim();
        if (safe.Length > 64) safe = safe.Substring(0, 64).Trim();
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
                    run_id = ""
                    run_out_dir = LIVE_OUT_DIR
                    run_code = code

                target_program_cs = RUNNER_PROGRAM_CS if MV_MODE == "cloud" else PROGRAM_CS
                target_program_cs.write_text(run_code, encoding="utf-8")

                if MV_MODE == "local" and os.name == "nt":
                    subprocess.run(
                        ["taskkill", "/F", "/IM", "MVLessons.exe"],
                        capture_output=True,
                        text=True,
                    )

                run_env = _build_safe_subprocess_env()
                t0 = time.time()
                try:
                    if mode == "windows":
                        build_proc = subprocess.run(
                            ["dotnet", "build", str(PROJECT_DIR)],
                            cwd=str(PROJECT_DIR),
                            capture_output=True,
                            text=True,
                            timeout=RUN_TIMEOUT,
                            env=run_env,
                        )
                        elapsed_ms = int((time.time() - t0) * 1000)
                        PROGRAM_CS.write_text(clean_code_for_vs, encoding="utf-8")

                        if build_proc.returncode != 0:
                            self._send_json(200, {
                                "ok": False,
                                "exitCode": build_proc.returncode,
                                "elapsedMs": elapsed_ms,
                                "stdout": _truncate_output(build_proc.stdout),
                                "stderr": _truncate_output(build_proc.stderr),
                                "mode": mode,
                            })
                            return

                        exe_path = PROJECT_DIR / "bin" / "Debug" / "net10.0" / "MVLessons.exe"
                        subprocess.Popen(
                            [str(exe_path)],
                            cwd=str(PROJECT_DIR),
                            creationflags=getattr(subprocess, "CREATE_NEW_CONSOLE", 0),
                            env=run_env,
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

                    cmd = (
                        [
                            "dotnet",
                            "run",
                            "--no-restore",
                            "--project",
                            str(RUNNER_DIR),
                            "-m:1",
                            "/nodeReuse:false",
                            "/p:UseSharedCompilation=false",
                            "/p:BuildInParallel=false",
                            "/p:ProduceReferenceAssembly=false",
                            "/p:DebugType=none",
                            "/p:DebugSymbols=false",
                        ]
                        if MV_MODE == "cloud"
                        else ["dotnet", "run", "--project", str(PROJECT_DIR)]
                    )
                    if os.name == "nt":
                        proc = subprocess.run(
                            cmd,
                            cwd=str(PROJECT_DIR),
                            capture_output=True,
                            text=True,
                            timeout=RUN_TIMEOUT,
                            env=run_env,
                        )
                        returncode, stdout, stderr = proc.returncode, proc.stdout, proc.stderr
                    else:
                        proc = subprocess.Popen(
                            cmd,
                            cwd=str(PROJECT_DIR),
                            stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE,
                            text=True,
                            env=run_env,
                            start_new_session=True,
                        )
                        try:
                            stdout, stderr = proc.communicate(timeout=RUN_TIMEOUT)
                            returncode = proc.returncode
                        except subprocess.TimeoutExpired:
                            try:
                                os.killpg(proc.pid, signal.SIGKILL)
                            except ProcessLookupError:
                                pass
                            proc.communicate()
                            raise

                    elapsed_ms = int((time.time() - t0) * 1000)
                    target_program_cs.write_text(
                        CLOUD_STUB_CS if MV_MODE == "cloud" else clean_code_for_vs,
                        encoding="utf-8",
                    )

                    images = []
                    if run_out_dir.exists():
                        ts = int(time.time() * 1000)
                        for png in sorted(run_out_dir.glob("*.png")):
                            title = re.sub(r"^\d+_", "", png.stem)
                            url = (
                                f"/.live_outputs/{run_id}/{png.name}?t={ts}"
                                if run_id
                                else f"/.live_outputs/{png.name}?t={ts}"
                            )
                            images.append({"title": title, "url": url})

                    self._send_json(
                        200,
                        {
                            "ok": returncode == 0,
                            "exitCode": returncode,
                            "elapsedMs": elapsed_ms,
                            "stdout": _truncate_output(stdout),
                            "stderr": _truncate_output(stderr),
                            "images": images,
                            "mode": mode,
                        },
                        extra_headers=extra_headers,
                    )
                except subprocess.TimeoutExpired:
                    if MV_MODE == "local" and os.name == "nt":
                        subprocess.run(["taskkill", "/F", "/IM", "MVLessons.exe"], capture_output=True, text=True)
                    target_program_cs.write_text(
                        CLOUD_STUB_CS if MV_MODE == "cloud" else clean_code_for_vs,
                        encoding="utf-8",
                    )
                    self._send_json(200, {
                        "ok": False,
                        "exitCode": -1,
                        "elapsedMs": int((time.time() - t0) * 1000),
                        "stdout": "",
                        "stderr": f"Execution timed out ({RUN_TIMEOUT}s).",
                        "mode": mode,
                    })
                except Exception as exc:
                    sys.stderr.write(f"[MVBridge] Runner error: {type(exc).__name__}\n")
                    target_program_cs.write_text(
                        CLOUD_STUB_CS if MV_MODE == "cloud" else clean_code_for_vs,
                        encoding="utf-8",
                    )
                    self._send_json(500, {"ok": False, "exitCode": -1, "error": "Internal runner error."})
                return

        self._send_json(404, {"ok": False, "error": "Unknown endpoint"})


if __name__ == "__main__":
    ensure_backup()
    server = http.server.ThreadingHTTPServer((MV_HOST, MV_PORT), BridgeHandler)
    print(f"MV Vision Studio server listening on http://{MV_HOST}:{MV_PORT} (mode={MV_MODE})")
    server.serve_forever()
