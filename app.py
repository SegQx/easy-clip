#!/usr/bin/env python3
"""Easy Clip — cut any number of clips from one long video."""

from __future__ import annotations

import argparse
import hmac
import json
import math
import mimetypes
import queue
import secrets
import shlex
import shutil
import socket
import subprocess
import sys
import threading
import time
import traceback
import unicodedata
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import parse_qs, unquote, urlparse

def bundle_root() -> Path:
    meipass = getattr(sys, "_MEIPASS", None)
    if meipass:
        return Path(meipass)
    return Path(__file__).resolve().parent


ROOT = bundle_root()
STATIC_DIR = (ROOT / "static").resolve()
HOST = "127.0.0.1"
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}
# Browsers ask for open-ended ranges ("bytes=start-") and cancel once they
# have a slice. Sending through EOF on a multi-gigabyte file makes that
# cancel a failed read, so the player never finishes the index and can only
# play from byte 0. A finished 206 of at most this many bytes stays seekable.
MEDIA_RANGE_LIMIT = 64 * 1024
MEDIA_TYPES = {
    ".mp4": "video/mp4",
    ".m4v": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".avi": "video/x-msvideo",
}
BROWSER_CODECS = {"h264", "avc", "vp8", "vp9", "av1"}
BROWSER_EXTENSIONS = {".mp4", ".m4v", ".webm", ".mov"}
CRF = "18"
PRESET = "veryfast"
AUDIO_BITRATE = "192k"
MEDIA_TOKEN = secrets.token_hex(16)
LOCK = threading.Lock()
DIALOG_QUEUE: queue.Queue = queue.Queue()

STATE: dict = {
    "media_path": None,
    "probe": None,
    "last_video_dir": None,
    "last_output_dir": None,
}

JOB: dict = {
    "running": False,
    "cancel": False,
    "cancelled": False,
    "done": False,
    "error": None,
    "current": 0,
    "total": 0,
    "percent": 0.0,
    "message": "",
    "files": [],
    "outputDir": None,
    "proc": None,
}

_TOOL_CACHE: dict = {"at": 0.0, "data": None}


class AppError(Exception):
    def __init__(self, code: str, status: int = 400, **params: object) -> None:
        super().__init__(code)
        self.code = code
        self.status = status
        self.params = params


def is_disconnect(exc: BaseException) -> bool:
    if isinstance(exc, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, TimeoutError)):
        return True
    if isinstance(exc, OSError):
        if getattr(exc, "winerror", None) in (10053, 10054, 10038, 64):
            return True
        if exc.errno in (32, 104, 54, 10053, 10054):
            return True
    return False


class Cancelled(Exception):
    pass


def console(message: str) -> None:
    try:
        print(message, flush=True)
    except UnicodeEncodeError:
        print(message.encode("ascii", "replace").decode("ascii"), flush=True)


def no_window_kwargs() -> dict:
    if sys.platform == "win32":
        flag = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        return {"creationflags": flag}
    return {}


def platform_name() -> str:
    if sys.platform == "win32":
        return "windows"
    if sys.platform == "darwin":
        return "macos"
    return "linux"


def find_tool(name: str) -> str | None:
    return shutil.which(name)


def tool_version(path: str) -> str | None:
    try:
        proc = subprocess.run(
            [path, "-version"],
            capture_output=True,
            timeout=8,
            **no_window_kwargs(),
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    line = proc.stdout.decode("utf-8", "replace").splitlines()
    return line[0].strip() if line else None


def tool_status(force: bool = False) -> dict:
    now = time.monotonic()
    cached = _TOOL_CACHE["data"]
    if cached and not force and now - _TOOL_CACHE["at"] < 3:
        return cached
    ffmpeg = find_tool("ffmpeg")
    ffprobe = find_tool("ffprobe")
    data = {
        "ok": True,
        "ffmpeg": bool(ffmpeg),
        "ffprobe": bool(ffprobe),
        "ffmpegVersion": tool_version(ffmpeg) if ffmpeg else None,
        "ffprobeVersion": tool_version(ffprobe) if ffprobe else None,
        "platform": platform_name(),
        "mediaToken": MEDIA_TOKEN,
        "hint": None if ffmpeg and ffprobe else "ffmpeg_missing",
    }
    _TOOL_CACHE["data"] = data
    _TOOL_CACHE["at"] = now
    return data


def require_tool(name: str) -> str:
    found = find_tool(name)
    if not found:
        raise AppError("tool_missing", name=name)
    return found


def parse_user_path(raw: object) -> Path:
    if not isinstance(raw, str) or not raw.strip():
        raise AppError("empty_path")
    text = raw.strip().strip('"')
    if "\x00" in text:
        raise AppError("invalid_path")
    path = Path(text).expanduser()
    if not path.is_absolute():
        raise AppError("path_not_absolute")
    try:
        return path.resolve(strict=False)
    except OSError as exc:
        raise AppError("path_resolve_failed", detail=str(exc)) from exc


def ensure_video_file(raw: object) -> Path:
    path = parse_user_path(raw)
    if path.suffix.lower() not in ALLOWED_EXTENSIONS:
        raise AppError("unsupported_extension")
    if not path.is_file():
        raise AppError("file_not_found")
    return path


def ensure_output_dir(raw: object) -> Path:
    path = parse_user_path(raw)
    if path.exists() and not path.is_dir():
        raise AppError("output_not_dir")
    if not path.exists():
        if not path.parent.is_dir():
            raise AppError("output_parent_missing")
        try:
            path.mkdir()
        except OSError as exc:
            raise AppError("output_mkdir_failed", detail=str(exc)) from exc
    return path


def parse_rate(value: object) -> float | None:
    if value is None:
        return None
    text = str(value).strip()
    if not text or text in {"0/0", "N/A"}:
        return None
    try:
        if "/" in text:
            num, den = text.split("/", 1)
            den_f = float(den)
            if den_f == 0:
                return None
            return float(num) / den_f
        return float(text)
    except ValueError:
        return None


def parse_fps(stream: dict) -> float | None:
    avg = parse_rate(stream.get("avg_frame_rate"))
    base = parse_rate(stream.get("r_frame_rate"))
    if avg and 1 <= avg <= 480:
        return avg
    if base and 1 <= base <= 480:
        return base
    return None


def is_real_video(stream: dict) -> bool:
    if stream.get("codec_type") != "video":
        return False
    if (stream.get("disposition") or {}).get("attached_pic"):
        return False
    try:
        return int(stream.get("width") or 0) > 0
    except (TypeError, ValueError):
        return False


def parse_duration(data: dict) -> float:
    raw = (data.get("format") or {}).get("duration")
    if raw:
        try:
            value = float(raw)
            if math.isfinite(value) and value > 0:
                return value
        except ValueError:
            pass
    for stream in data.get("streams") or []:
        if stream.get("codec_type") != "video":
            continue
        if stream.get("duration"):
            try:
                value = float(stream["duration"])
                if math.isfinite(value) and value > 0:
                    return value
            except ValueError:
                pass
    raise AppError("duration_unreadable")


def preview_likely(ext: str, codec: str) -> bool:
    name = (codec or "").lower()
    if name in {"hevc", "h265", "prores", "mpeg4", "msmpeg4v3", "wmv3", "mpeg2video"}:
        return False
    return ext in BROWSER_EXTENSIONS and name in BROWSER_CODECS


def run_ffprobe(path: Path) -> dict:
    ffprobe = require_tool("ffprobe")
    cmd = [
        ffprobe,
        "-v",
        "error",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(path),
    ]
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            timeout=90,
            **no_window_kwargs(),
        )
    except subprocess.TimeoutExpired as exc:
        raise AppError("ffprobe_timeout") from exc
    except OSError as exc:
        raise AppError("ffprobe_failed", detail=str(exc)) from exc
    if proc.returncode != 0:
        err = proc.stderr.decode("utf-8", "replace").strip().splitlines()
        tail = err[-1] if err else ""
        if tail:
            raise AppError("video_unreadable_detail", detail=tail[:240])
        raise AppError("video_unreadable")
    try:
        payload = json.loads(proc.stdout.decode("utf-8", "replace") or "{}")
    except json.JSONDecodeError as exc:
        raise AppError("probe_unreadable") from exc
    if not isinstance(payload, dict):
        raise AppError("probe_unreadable")
    return payload


def probe_file(raw: object, *, during_export: bool = False) -> dict:
    if not during_export:
        with LOCK:
            if JOB["running"]:
                raise AppError("export_busy", 409)
    path = ensure_video_file(raw)
    data = run_ffprobe(path)
    video = None
    audio = None
    for index, stream in enumerate(data.get("streams") or []):
        if not isinstance(stream, dict):
            continue
        if video is None and is_real_video(stream):
            video = (index, stream)
        elif audio is None and stream.get("codec_type") == "audio":
            audio = (index, stream)
    if video is None:
        raise AppError("no_video_stream")
    vindex, vstream = video
    duration = round(parse_duration(data), 3)
    if duration <= 0:
        raise AppError("duration_unreadable")
    fps = parse_fps(vstream)
    codec = str(vstream.get("codec_name") or "")
    ext = path.suffix.lower()
    stat = path.stat()
    meta = {
        "path": str(path),
        "filename": path.name,
        "container": ext.lstrip("."),
        "duration": duration,
        "width": int(vstream.get("width") or 0),
        "height": int(vstream.get("height") or 0),
        "fps": round(fps, 3) if fps else None,
        "hasAudio": audio is not None,
        "videoCodec": codec or None,
        "audioCodec": (audio[1].get("codec_name") if audio else None),
        "videoIndex": vindex,
        "audioIndex": audio[0] if audio else None,
        "previewLikely": preview_likely(ext, codec),
        "size": stat.st_size,
        "mtime": stat.st_mtime_ns,
    }
    with LOCK:
        STATE["media_path"] = path
        STATE["probe"] = meta
        STATE["last_video_dir"] = str(path.parent)
    return meta


def current_media() -> tuple[Path, dict]:
    with LOCK:
        path = STATE.get("media_path")
        meta = STATE.get("probe")
    if not isinstance(path, Path) or not isinstance(meta, dict):
        raise AppError("open_video_first")
    if not path.is_file():
        raise AppError("video_missing")
    try:
        mtime = path.stat().st_mtime_ns
    except OSError as exc:
        raise AppError("video_unreadable") from exc
    if mtime != meta.get("mtime"):
        meta = probe_file(str(path), during_export=True)
        path = Path(meta["path"])
    return path, meta


def parse_timecode(text: str) -> float:
    raw = text.strip().replace(",", ".")
    if not raw:
        raise AppError("time_empty")
    if raw.endswith("."):
        raw = raw[:-1]
    parts = raw.split(":")
    if len(parts) == 1:
        try:
            value = float(parts[0])
        except ValueError as exc:
            raise AppError("time_unreadable") from exc
        if value < 0 or not math.isfinite(value):
            raise AppError("time_negative")
        return value
    if len(parts) not in (2, 3):
        raise AppError("time_format")
    try:
        nums = [float(part) for part in parts]
    except ValueError as exc:
        raise AppError("time_unreadable") from exc
    if any(part < 0 or not math.isfinite(part) for part in nums):
        raise AppError("time_negative")
    if len(nums) == 3:
        hours, minutes, seconds = nums
    else:
        hours = 0.0
        minutes, seconds = nums
    if minutes >= 60 or seconds >= 60:
        raise AppError("time_minutes")
    return hours * 3600 + minutes * 60 + seconds


def format_timecode(seconds: float) -> str:
    if not math.isfinite(seconds) or seconds < 0:
        seconds = 0
    total_ms = int(round(seconds * 1000))
    hours, rem = divmod(total_ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{millis:03d}"


def file_timecode(seconds: float) -> str:
    return format_timecode(seconds).replace(":", "-")


def safe_slug(name: str) -> str:
    text = unicodedata.normalize("NFKC", (name or "").strip())
    cleaned: list[str] = []
    dash = False
    for char in text:
        if char.isalnum():
            cleaned.append(char)
            dash = False
        elif char in " .-_" and cleaned and not dash:
            cleaned.append("-")
            dash = True
    slug = "".join(cleaned).strip("-")
    return (slug or "clip")[:40]


def clip_filename(index: int, name: str, start: float, end: float) -> str:
    number = f"{index:03d}" if index >= 100 else f"{index:02d}"
    return f"{number}_{safe_slug(name)}_{file_timecode(start)}_{file_timecode(end)}.mp4"


def as_seconds(value: object) -> float:
    if isinstance(value, bool) or value is None:
        raise AppError("time_unreadable")
    if isinstance(value, (int, float)):
        number = float(value)
        if not math.isfinite(number):
            raise AppError("time_invalid")
        return number
    if isinstance(value, str):
        return parse_timecode(value)
    raise AppError("time_unreadable")


def normalize_clips(raw_clips: object, duration: float) -> list[dict]:
    if not isinstance(raw_clips, list) or not raw_clips:
        raise AppError("no_clips")
    if len(raw_clips) > 1000:
        raise AppError("too_many_clips")
    clips: list[dict] = []
    limit = round(float(duration), 3)
    for position, raw in enumerate(raw_clips, start=1):
        if not isinstance(raw, dict):
            raise AppError("clips_invalid")
        try:
            start = round(as_seconds(raw.get("start")), 3)
            end = round(as_seconds(raw.get("end")), 3)
        except AppError as exc:
            raise AppError("clip_at", position=position, reason=exc.code) from exc
        if start < 0:
            raise AppError("clip_at", position=position, reason="clip_negative_in")
        if end <= start:
            raise AppError("clip_at", position=position, reason="clip_end_before_start")
        if end > limit + 0.08:
            raise AppError("clip_at", position=position, reason="clip_outside")
        if end > limit:
            end = limit
        if end <= start:
            raise AppError("clip_at", position=position, reason="clip_empty_range")
        name = raw.get("name")
        if not isinstance(name, str) or not name.strip():
            name = f"Clip {position}"
        name = name.strip()[:80]
        try:
            index = int(raw.get("index") or position)
        except (TypeError, ValueError):
            index = position
        if index < 1 or index > 9999:
            index = position
        clips.append({"name": name, "start": start, "end": end, "index": index})
    return clips


def unique_destination(directory: Path, filename: str, source: Path) -> Path:
    stem = Path(filename).stem
    suffix = Path(filename).suffix or ".mp4"
    root = directory.resolve()
    try:
        source_resolved = source.resolve()
    except OSError:
        source_resolved = source
    for attempt in range(1, 501):
        candidate_name = filename if attempt == 1 else f"{stem}_{attempt}{suffix}"
        candidate = directory / candidate_name
        try:
            resolved = candidate.resolve()
            resolved.relative_to(root)
        except (OSError, ValueError) as exc:
            raise AppError("output_escapes") from exc
        if resolved == source_resolved:
            continue
        if not candidate.exists():
            return candidate
    raise AppError("unique_name_failed")


def secs(value: float) -> str:
    return f"{value:.6f}"


def build_ffmpeg_command(
    ffmpeg: str,
    source: Path,
    dest: Path,
    start: float,
    end: float,
    has_audio: bool,
    *,
    mode: str,
    video_index: int,
    audio_index: int | None,
) -> list[str]:
    """Build a re-encode cut.

    Fast mode puts -ss before -i with -accurate_seek. Modern ffmpeg then
    decodes from the previous keyframe and drops frames until the requested
    time, so the re-encode starts on that time without reading the whole file.

    Accurate mode puts -ss after -i and is the fallback when the fast cut's
    duration does not match.
    """
    duration = max(0.0, end - start)
    cmd = [ffmpeg, "-hide_banner", "-nostdin", "-y"]
    if mode == "accurate":
        cmd += ["-i", str(source), "-ss", secs(start), "-t", secs(duration)]
    else:
        cmd += ["-ss", secs(start), "-accurate_seek", "-i", str(source), "-t", secs(duration)]
    cmd += ["-map", f"0:{video_index}"]
    if has_audio and audio_index is not None:
        cmd += [
            "-map",
            f"0:{audio_index}",
            "-c:a",
            "aac",
            "-b:a",
            AUDIO_BITRATE,
            "-ar",
            "48000",
            "-ac",
            "2",
        ]
    else:
        cmd += ["-an"]
    cmd += [
        "-c:v",
        "libx264",
        "-preset",
        PRESET,
        "-crf",
        CRF,
        "-pix_fmt",
        "yuv420p",
        "-vf",
        "pad=ceil(iw/2)*2:ceil(ih/2)*2,format=yuv420p",
        "-movflags",
        "+faststart",
        "-muxdelay",
        "0",
        "-muxpreload",
        "0",
        "-avoid_negative_ts",
        "make_zero",
        "-max_muxing_queue_size",
        "1024",
        "-progress",
        "pipe:1",
        "-nostats",
        str(dest),
    ]
    return cmd


def parse_progress_time(line: str) -> float | None:
    if line.startswith("out_time_us="):
        try:
            return int(line.split("=", 1)[1]) / 1_000_000
        except ValueError:
            return None
    if line.startswith("out_time_ms=") or not line.startswith("out_time="):
        return None
    try:
        return parse_timecode(line.split("=", 1)[1])
    except AppError:
        return None


def clip_fraction(out_time: float, start: float, duration: float) -> float:
    if duration <= 0:
        return 0.0
    if out_time > duration + 0.25 and start > 0.25:
        elapsed = out_time - start
    else:
        elapsed = out_time
    return min(1.0, max(0.0, elapsed / duration))


def friendly_ffmpeg_error(stderr: str) -> tuple[str, dict]:
    text = (stderr or "").strip()
    lower = text.lower()
    if "no space" in lower or "disk full" in lower or "yer yok" in lower:
        return "disk_full", {}
    if "permission denied" in lower or "access is denied" in lower or "erişim engellendi" in lower:
        return "permission_denied", {}
    if "error opening output" in lower or "invalid argument" in lower:
        detail = text.splitlines()[-1].strip() if text else ""
        return "output_write_failed", {"detail": detail[:220]}
    if "decoder" in lower or "unknown codec" in lower:
        return "codec_unreadable", {}
    detail = text.splitlines()[-1].strip() if text else ""
    if detail:
        return "ffmpeg_failed", {"detail": detail[:220]}
    return "ffmpeg_failed_generic", {}


def note_job(code: str, **params: object) -> None:
    JOB["message"] = code
    JOB["messageCode"] = code
    JOB["messageParams"] = params


def discard_file(path: Path) -> None:
    try:
        path.unlink(missing_ok=True)
    except OSError:
        pass


def cancel_requested() -> bool:
    with LOCK:
        return bool(JOB.get("cancel"))


def run_ffmpeg(cmd: list[str], on_time) -> tuple[int, str]:
    console(shlex.join(cmd))
    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        stdin=subprocess.DEVNULL,
        **no_window_kwargs(),
    )
    with LOCK:
        JOB["proc"] = proc
    stderr_lines: list[str] = []

    def read_err() -> None:
        assert proc.stderr is not None
        for raw in proc.stderr:
            line = raw.decode("utf-8", "replace").rstrip()
            if not line:
                continue
            stderr_lines.append(line)
            if len(stderr_lines) > 100:
                del stderr_lines[:40]

    reader = threading.Thread(target=read_err, name="easyclip-ffmpeg-err", daemon=True)
    reader.start()
    assert proc.stdout is not None
    try:
        for raw in proc.stdout:
            if cancel_requested():
                proc.terminate()
                break
            line = raw.decode("utf-8", "replace").strip()
            stamp = parse_progress_time(line)
            if stamp is not None:
                on_time(stamp)
        proc.wait(timeout=20)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=10)
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait(timeout=10)
        reader.join(timeout=2)
        with LOCK:
            if JOB.get("proc") is proc:
                JOB["proc"] = None
    code = proc.returncode
    if code is None:
        code = 1
    return code, "\n".join(stderr_lines[-24:])


def probe_duration_seconds(path: Path) -> float | None:
    ffprobe = find_tool("ffprobe")
    if not ffprobe:
        return None
    cmd = [
        ffprobe,
        "-v",
        "error",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(path),
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=30, **no_window_kwargs())
    except (OSError, subprocess.TimeoutExpired):
        return None
    if proc.returncode != 0:
        return None
    try:
        data = json.loads(proc.stdout.decode("utf-8", "replace") or "{}")
    except json.JSONDecodeError:
        return None
    for stream in data.get("streams") or []:
        if stream.get("codec_type") != "video":
            continue
        if stream.get("duration"):
            try:
                return float(stream["duration"])
            except ValueError:
                pass
        frames = stream.get("nb_frames")
        fps = parse_fps(stream)
        if frames and fps:
            try:
                return float(frames) / fps
            except ValueError:
                pass
    raw = (data.get("format") or {}).get("duration")
    try:
        return float(raw) if raw else None
    except ValueError:
        return None


def duration_tolerance(expected: float, fps: float | None) -> float:
    frame = 1.0 / fps if fps and fps > 1 else 1.0 / 30.0
    return max(0.12, frame * 4, expected * 0.04)


def update_clip_progress(index: int, total: int, out_time: float, start: float, duration: float) -> None:
    fraction = clip_fraction(out_time, start, duration)
    percent = ((index - 1) + fraction) / total * 100
    with LOCK:
        JOB["percent"] = percent
        note_job("clip_progress", index=index, total=total, percent=round(percent))


def export_one(
    ffmpeg: str,
    source: Path,
    directory: Path,
    clip: dict,
    meta: dict,
    index: int,
    total: int,
) -> Path:
    expected = clip["end"] - clip["start"]
    dest = unique_destination(
        directory,
        clip_filename(clip["index"], clip["name"], clip["start"], clip["end"]),
        source,
    )
    fps = meta.get("fps") or 30
    tolerance = duration_tolerance(expected, fps if isinstance(fps, (int, float)) else None)
    has_audio = bool(meta.get("hasAudio")) and meta.get("audioIndex") is not None
    modes = ["fast", "accurate"]
    last_code, last_params = "ffmpeg_failed_generic", {}
    for attempt, mode in enumerate(modes):
        if cancel_requested():
            raise Cancelled()
        cmd = build_ffmpeg_command(
            ffmpeg,
            source,
            dest,
            clip["start"],
            clip["end"],
            has_audio,
            mode=mode,
            video_index=int(meta["videoIndex"]),
            audio_index=meta.get("audioIndex"),
        )

        def on_time(out_time: float, _start=clip["start"], _expected=expected) -> None:
            update_clip_progress(index, total, out_time, _start, _expected)

        code, err_text = run_ffmpeg(cmd, on_time)
        if cancel_requested():
            discard_file(dest)
            raise Cancelled()
        if code != 0:
            discard_file(dest)
            last_code, last_params = friendly_ffmpeg_error(err_text)
            console(f"{last_code} {last_params}")
            if attempt == len(modes) - 1:
                raise AppError(last_code, **last_params)
            with LOCK:
                note_job("retrying_clip", index=index, total=total)
            continue
        actual = probe_duration_seconds(dest)
        if actual is None or abs(actual - expected) > tolerance:
            console(f"duration drift ({mode}): expected {expected:.3f}, measured {actual}")
            if attempt == len(modes) - 1:
                if actual is not None and abs(actual - expected) <= max(tolerance * 2.5, 0.4):
                    console("close duration accepted")
                    return dest
                discard_file(dest)
                shown = f"{actual:.2f}" if actual is not None else "?"
                raise AppError("duration_mismatch", expected=f"{expected:.2f}", actual=shown)
            discard_file(dest)
            with LOCK:
                note_job("accurate_cut", index=index, total=total)
            continue
        return dest
    raise AppError(last_code, **last_params)


def fail_job(code: str, **params: object) -> None:
    with LOCK:
        done = len(JOB["files"])
        JOB["running"] = False
        JOB["done"] = True
        if done:
            JOB["error"] = "export_partial"
            JOB["errorParams"] = {"done": done, "reason": code, **params}
            note_job("export_partial", done=done, reason=code, **params)
        else:
            JOB["error"] = code
            JOB["errorParams"] = params
            note_job(code, **params)


def export_worker(source: Path, meta: dict, directory: Path, clips: list[dict]) -> None:
    try:
        ffmpeg = require_tool("ffmpeg")
        total = len(clips)
        for position, clip in enumerate(clips, start=1):
            if cancel_requested():
                raise Cancelled()
            with LOCK:
                JOB["current"] = position
                note_job("exporting_clip", index=position, total=total)
                JOB["percent"] = ((position - 1) / total) * 100
            dest = export_one(ffmpeg, source, directory, clip, meta, position, total)
            with LOCK:
                JOB["files"].append(str(dest))
                JOB["percent"] = (position / total) * 100
        with LOCK:
            count = len(JOB["files"])
            JOB["running"] = False
            JOB["done"] = True
            JOB["percent"] = 100
            JOB["error"] = None
            JOB["errorParams"] = {}
            note_job("export_done", count=count)
    except Cancelled:
        with LOCK:
            JOB["running"] = False
            JOB["done"] = True
            JOB["cancelled"] = True
            JOB["error"] = "export_cancelled"
            JOB["errorParams"] = {}
            note_job("export_cancelled")
    except AppError as exc:
        fail_job(exc.code, **exc.params)
    except Exception:
        traceback.print_exc()
        fail_job("unexpected")


def start_export(data: dict) -> dict:
    if not isinstance(data, dict):
        raise AppError("request_unreadable")
    with LOCK:
        if JOB["running"]:
            raise AppError("export_busy", 409)
    source, meta = current_media()
    clips = normalize_clips(data.get("clips"), float(meta["duration"]))
    raw_dir = data.get("outputDir") if data.get("outputDir") is not None else data.get("output_dir")
    if not isinstance(raw_dir, str) or not raw_dir.strip():
        raise AppError("output_dir_required")
    directory = ensure_output_dir(raw_dir)
    with LOCK:
        if JOB["running"]:
            raise AppError("export_busy", 409)
        JOB["running"] = True
        JOB["cancel"] = False
        JOB["cancelled"] = False
        JOB["done"] = False
        JOB["error"] = None
        JOB["errorParams"] = {}
        JOB["current"] = 0
        JOB["total"] = len(clips)
        JOB["percent"] = 0
        note_job("preparing")
        JOB["files"] = []
        JOB["outputDir"] = str(directory)
        JOB["proc"] = None
        STATE["last_output_dir"] = str(directory)
    thread = threading.Thread(
        target=export_worker,
        args=(source, meta, directory, clips),
        name="easyclip-export",
        daemon=True,
    )
    try:
        thread.start()
    except Exception:
        with LOCK:
            JOB["running"] = False
        raise
    return {"ok": True, "started": True, "outputDir": str(directory)}


def cancel_export() -> None:
    with LOCK:
        proc = JOB.get("proc")
        if not JOB.get("running"):
            return
        JOB["cancel"] = True
    if proc is not None and proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()


def job_public() -> dict:
    with LOCK:
        return {
            "ok": True,
            "running": JOB["running"],
            "done": JOB["done"],
            "cancelled": JOB["cancelled"],
            "error": JOB["error"],
            "params": JOB.get("errorParams") or {},
            "messageCode": JOB.get("messageCode") or JOB.get("message") or "",
            "messageParams": JOB.get("messageParams") or {},
            "current": JOB["current"],
            "total": JOB["total"],
            "percent": round(float(JOB["percent"]), 1),
            "message": JOB.get("messageCode") or JOB.get("message") or "",
            "files": list(JOB["files"]),
            "outputDir": JOB.get("outputDir"),
        }


DIALOG_TEXT = {
    "en": {"video": "Open video", "folder": "Output folder", "videos": "Videos", "all": "All files"},
    "tr": {"video": "Video aç", "folder": "Çıktı klasörü", "videos": "Videolar", "all": "Tüm dosyalar"},
    "es": {"video": "Abrir video", "folder": "Carpeta de salida", "videos": "Videos", "all": "Todos los archivos"},
}


def negotiate_lang(header: str | None, explicit: str | None = None) -> str:
    if explicit in DIALOG_TEXT:
        return explicit
    if header:
        for part in header.split(","):
            token = part.split(";", 1)[0].strip().lower()
            if token.startswith("tr"):
                return "tr"
            if token.startswith("es"):
                return "es"
            if token.startswith("en"):
                return "en"
    return system_lang()


def system_lang() -> str:
    names: list[str] = []
    try:
        import locale

        for value in locale.getlocale():
            if value:
                names.append(str(value).lower())
    except Exception:
        pass
    for key in ("LC_ALL", "LC_MESSAGES", "LANG"):
        value = __import__("os").environ.get(key)
        if value:
            names.append(value.lower())
    blob = " ".join(names)
    if blob.startswith("tr") or "turkish" in blob:
        return "tr"
    if blob.startswith("es") or "spanish" in blob:
        return "es"
    if blob.startswith("en") or "english" in blob:
        return "en"
    return "tr"


def ask_dialog(kind: str, lang: str) -> str | None:
    event = threading.Event()
    box: dict = {}
    DIALOG_QUEUE.put((kind, lang if lang in DIALOG_TEXT else "tr", box, event))
    if not event.wait(timeout=600):
        raise AppError("dialog_timeout")
    if box.get("errorCode"):
        raise AppError(str(box["errorCode"]), detail=str(box.get("detail") or ""))
    result = box.get("result")
    return result if isinstance(result, str) and result else None


def run_dialog(kind: str, lang: str = "tr") -> str | None:
    import tkinter as tk
    from tkinter import filedialog

    root = tk.Tk()
    root.withdraw()
    root.update()
    try:
        root.attributes("-topmost", True)
    except tk.TclError:
        pass
    try:
        labels = DIALOG_TEXT.get(lang) or DIALOG_TEXT["tr"]
        if kind == "video":
            initial = STATE.get("last_video_dir") or str(Path.home())
            selected = filedialog.askopenfilename(
                parent=root,
                title=labels["video"],
                initialdir=initial,
                filetypes=[
                    (labels["videos"], "*.mp4 *.mov *.mkv *.webm *.avi *.m4v"),
                    (labels["all"], "*.*"),
                ],
            )
        elif kind == "folder":
            initial = STATE.get("last_output_dir") or str(Path.home())
            try:
                selected = filedialog.askdirectory(
                    parent=root,
                    title=labels["folder"],
                    initialdir=initial,
                    mustexist=True,
                )
            except TypeError:
                selected = filedialog.askdirectory(
                    parent=root,
                    title=labels["folder"],
                    initialdir=initial,
                )
        else:
            selected = ""
    finally:
        root.destroy()
    if not selected:
        return None
    return str(Path(selected))


def resolve_static(url_path: str) -> Path | None:
    raw = unquote(url_path.split("?", 1)[0])
    if raw.startswith("/"):
        raw = raw[1:]
    if raw in ("", "index.html"):
        raw = "index.html"
    if "\\" in raw or "\x00" in raw:
        return None
    parts = PurePosixPath(raw).parts
    if not parts or any(part in ("", ".", "..") or ":" in part for part in parts):
        return None
    root = STATIC_DIR
    candidate = root.joinpath(*parts).resolve()
    try:
        candidate.relative_to(root)
    except ValueError:
        return None
    if candidate.is_file():
        return candidate
    return None


def static_type(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".html":
        return "text/html; charset=utf-8"
    if ext == ".css":
        return "text/css; charset=utf-8"
    if ext == ".js":
        return "text/javascript; charset=utf-8"
    if ext == ".svg":
        return "image/svg+xml"
    guessed, _ = mimetypes.guess_type(path.name)
    return guessed or "application/octet-stream"


def parse_byte_range(header: str, size: int) -> tuple[int, int] | None:
    if size <= 0 or not header.startswith("bytes="):
        return None
    spec = header[6:].split(",", 1)[0].strip()
    if "-" not in spec:
        return None
    start_s, end_s = spec.split("-", 1)
    try:
        if start_s == "":
            suffix = int(end_s)
            if suffix <= 0:
                return None
            start = max(0, size - suffix)
            end = size - 1
        else:
            start = int(start_s)
            end = int(end_s) if end_s else size - 1
    except ValueError:
        return None
    if start < 0 or start >= size:
        return None
    end = min(end, size - 1)
    if end < start:
        return None
    return start, end


def bound_response_range(header: str, start: int, end: int) -> tuple[int, int]:
    spec = header[6:].split(",", 1)[0].strip()
    suffix = spec.startswith("-")
    if end - start + 1 <= MEDIA_RANGE_LIMIT:
        return start, end
    if suffix:
        return max(0, end - MEDIA_RANGE_LIMIT + 1), end
    return start, start + MEDIA_RANGE_LIMIT - 1


_CONTAINER_ATOMS = {b"moov", b"trak", b"mdia", b"minf", b"stbl"}
_PREVIEW_LOCK = threading.Lock()
_PREVIEW: dict = {"key": None, "value": None}
_MAX_MOOV = 96 * 1024 * 1024


class PreviewMap:
    """Byte map Chrome can seek.

    When the index sits at the end of a large file, the browser reads only
    about 3 MB of that tail and then gives up, so playback stays at byte 0.
    Moving the index in front of the media data — adjusting chunk offsets,
    without copying the file — lets the browser jump to any time.
    """

    def __init__(self, path: Path, size: int) -> None:
        self.path = path
        self.size = size
        self.relocated = False
        self.head_len = 0
        self.moov = b""
        self.mdat_file_off = 0
        self.mdat_virt_off = 0
        self.mdat_size = 0

    def read(self, start: int, length: int) -> bytes:
        if length <= 0:
            return b""
        with self.path.open("rb") as handle:
            if not self.relocated:
                handle.seek(start)
                return handle.read(length)
            end = start + length
            out = bytearray()
            cursor = start
            moov_end = self.head_len + len(self.moov)
            while cursor < end:
                if cursor < self.head_len:
                    take = min(end, self.head_len) - cursor
                    handle.seek(cursor)
                    out += handle.read(take)
                    cursor += take
                elif cursor < moov_end:
                    local = cursor - self.head_len
                    take = min(end, moov_end) - cursor
                    out += self.moov[local : local + take]
                    cursor += take
                else:
                    into = cursor - self.mdat_virt_off
                    remain = self.mdat_size - into
                    if remain <= 0:
                        break
                    take = min(end - cursor, remain)
                    handle.seek(self.mdat_file_off + into)
                    out += handle.read(take)
                    cursor += take
            return bytes(out)


def _rewrite_chunk_offsets(buf: bytearray, start: int, end: int, shift: int) -> bool:
    pos = start
    while pos + 8 <= end:
        size = int.from_bytes(buf[pos : pos + 4], "big")
        typ = bytes(buf[pos + 4 : pos + 8])
        header = 8
        if size == 1:
            if pos + 16 > end:
                return False
            size = int.from_bytes(buf[pos + 8 : pos + 16], "big")
            header = 16
        elif size == 0:
            size = end - pos
        if size < header or pos + size > end:
            return False
        child_end = pos + size
        if typ in (b"stco", b"co64"):
            width = 4 if typ == b"stco" else 8
            count_at = pos + header + 4
            if count_at + 4 > child_end:
                return False
            count = int.from_bytes(buf[count_at : count_at + 4], "big")
            entry = count_at + 4
            if entry + count * width > child_end:
                return False
            for index in range(count):
                off = entry + index * width
                value = int.from_bytes(buf[off : off + width], "big") + shift
                if width == 4 and value > 0xFFFFFFFF:
                    return False
                buf[off : off + width] = value.to_bytes(width, "big")
        elif typ in _CONTAINER_ATOMS and not _rewrite_chunk_offsets(buf, pos + header, child_end, shift):
            return False
        pos = child_end
    return True


def _scan_top_level(path: Path, size: int) -> list[tuple[bytes, int, int]] | None:
    atoms: list[tuple[bytes, int, int]] = []
    pos = 0
    with path.open("rb") as handle:
        while pos + 8 <= size:
            handle.seek(pos)
            raw = handle.read(16)
            if len(raw) < 8:
                return None
            atom_size = int.from_bytes(raw[:4], "big")
            typ = raw[4:8]
            header = 8
            if atom_size == 1:
                if len(raw) < 16:
                    return None
                atom_size = int.from_bytes(raw[8:16], "big")
                header = 16
            elif atom_size == 0:
                atom_size = size - pos
            if atom_size < header or pos + atom_size > size:
                return None
            atoms.append((typ, pos, atom_size))
            pos += atom_size
    if pos != size:
        return None
    return atoms


def build_preview_map(path: Path, size: int) -> PreviewMap:
    direct = PreviewMap(path, size)
    atoms = _scan_top_level(path, size) if size >= 16 else None
    if not atoms:
        return direct
    mdats = [item for item in atoms if item[0] == b"mdat"]
    moovs = [item for item in atoms if item[0] == b"moov"]
    if len(mdats) != 1 or len(moovs) != 1:
        return direct
    _, mdat_pos, mdat_size = mdats[0]
    _, moov_pos, moov_size = moovs[0]
    if moov_pos < mdat_pos or moov_size > _MAX_MOOV or moov_size < 8:
        return direct
    if moov_pos != mdat_pos + mdat_size or moov_pos + moov_size != size:
        return direct
    if mdat_pos > 32 * 1024 * 1024:
        return direct
    with path.open("rb") as handle:
        handle.seek(moov_pos)
        moov = bytearray(handle.read(moov_size))
    if len(moov) != moov_size or bytes(moov[4:8]) != b"moov":
        return direct
    if not _rewrite_chunk_offsets(moov, 0, len(moov), moov_size):
        return direct
    mapped = PreviewMap(path, size)
    mapped.relocated = True
    mapped.head_len = mdat_pos
    mapped.moov = bytes(moov)
    mapped.mdat_file_off = mdat_pos
    mapped.mdat_virt_off = mdat_pos + moov_size
    mapped.mdat_size = mdat_size
    return mapped


def preview_for(path: Path) -> PreviewMap:
    stat = path.stat()
    key = (str(path), stat.st_size, stat.st_mtime_ns)
    with _PREVIEW_LOCK:
        cached = _PREVIEW.get("value")
        if _PREVIEW.get("key") == key and isinstance(cached, PreviewMap):
            return cached
        built = build_preview_map(path, stat.st_size)
        _PREVIEW["key"] = key
        _PREVIEW["value"] = built
        return built


def token_ok(parsed) -> bool:
    sent = (parse_qs(parsed.query).get("token") or [""])[0]
    if not isinstance(sent, str):
        return False
    return hmac.compare_digest(sent, MEDIA_TOKEN)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args) -> None:
        try:
            message = fmt % args
        except Exception:
            message = str(args)
        if " /media" in message:
            return
        console(f"{self.address_string()} {message}")

    def send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0") or 0)
        except ValueError as exc:
            raise AppError("request_unreadable") from exc
        if length < 0 or length > 2_000_000:
            raise AppError("request_too_large", 413)
        raw = self.rfile.read(length) if length else b""
        if not raw:
            return {}
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise AppError("request_unreadable") from exc
        if not isinstance(data, dict):
            raise AppError("request_unreadable")
        return data

    def do_HEAD(self) -> None:  # noqa: N802
        self.do_GET()

    def do_GET(self) -> None:  # noqa: N802
        try:
            parsed = urlparse(self.path)
            if parsed.path == "/api/status":
                force = parse_qs(parsed.query).get("refresh", ["0"])[0] == "1"
                self.send_json(tool_status(force=force))
            elif parsed.path == "/api/export/status":
                self.send_json(job_public())
            elif parsed.path == "/media":
                self.serve_media(parsed)
            else:
                self.serve_static(parsed.path)
        except AppError as exc:
            self.send_error_code(exc)
        except Exception as exc:
            if is_disconnect(exc):
                return
            traceback.print_exc()
            try:
                self.send_json({"ok": False, "error": "unexpected"}, 500)
            except Exception:
                pass

    def do_POST(self) -> None:  # noqa: N802
        try:
            parsed = urlparse(self.path)
            data = self.read_json()
            if parsed.path == "/api/dialog":
                kind = data.get("kind")
                if kind not in ("video", "folder"):
                    raise AppError("bad_dialog")
                lang = negotiate_lang(
                    self.headers.get("Accept-Language"),
                    data.get("lang") if isinstance(data.get("lang"), str) else None,
                )
                self.send_json({"ok": True, "path": ask_dialog(kind, lang)})
            elif parsed.path == "/api/probe":
                self.send_json({"ok": True, "media": probe_file(data.get("path", ""))})
            elif parsed.path == "/api/export":
                self.send_json(start_export(data))
            elif parsed.path == "/api/export/cancel":
                cancel_export()
                self.send_json({"ok": True})
            else:
                self.send_json({"ok": False, "error": "not_found"}, 404)
        except AppError as exc:
            self.send_error_code(exc)
        except Exception as exc:
            if is_disconnect(exc):
                return
            traceback.print_exc()
            try:
                self.send_json({"ok": False, "error": "unexpected"}, 500)
            except Exception:
                pass

    def send_error_code(self, exc: AppError) -> None:
        try:
            self.send_json({"ok": False, "error": exc.code, "params": exc.params}, exc.status)
        except Exception as err:
            if not is_disconnect(err):
                raise

    def handle(self) -> None:
        try:
            super().handle()
        except Exception as exc:
            if is_disconnect(exc):
                return
            raise

    def serve_static(self, url_path: str) -> None:
        target = resolve_static(url_path)
        if target is None:
            self.send_json({"ok": False, "error": "page_not_found"}, 404)
            return
        payload = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", static_type(target))
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(payload)

    def serve_media(self, parsed) -> None:
        if not token_ok(parsed):
            self.send_json({"ok": False, "error": "media_forbidden"}, 403)
            return
        with LOCK:
            path = STATE.get("media_path")
        if not isinstance(path, Path) or not path.is_file():
            self.send_json({"ok": False, "error": "no_open_video"}, 404)
            return
        try:
            preview = preview_for(path)
            size = preview.size
        except OSError:
            self.send_json({"ok": False, "error": "video_unreadable"}, 404)
            return
        ctype = MEDIA_TYPES.get(path.suffix.lower(), "application/octet-stream")
        range_header = self.headers.get("Range")
        start, end = 0, max(0, size - 1)
        status = 200
        if range_header:
            parsed_range = parse_byte_range(range_header, size)
            if parsed_range is None:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.send_header("Accept-Ranges", "bytes")
                self.end_headers()
                return
            start, end = bound_response_range(range_header, *parsed_range)
            status = 206
        length = 0 if size == 0 else end - start + 1
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        # private, not no-store: the media cache must keep each slice or seeks snap back.
        self.send_header("Cache-Control", "private")
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        if self.command == "HEAD" or length == 0:
            return
        try:
            payload = preview.read(start, length)
            if payload:
                self.wfile.write(payload)
            self.wfile.flush()
        except Exception as exc:
            if is_disconnect(exc):
                self.close_connection = True
                return
            raise


class QuietServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request, client_address) -> None:
        exc = sys.exc_info()[1]
        if exc is not None and is_disconnect(exc):
            return
        super().handle_error(request, client_address)


def find_port(preferred: int | None) -> int:
    if preferred:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind((HOST, preferred))
            except OSError as exc:
                raise SystemExit(f"Port {preferred} is in use: {exc}") from exc
        return preferred
    for port in range(8765, 8785):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind((HOST, port))
            except OSError:
                continue
            return port
    raise SystemExit("No free port in 8765-8784.")


def self_check() -> None:
    accurate = build_ffmpeg_command(
        "ffmpeg",
        Path("in.mp4"),
        Path("out.mp4"),
        12.5,
        18.25,
        True,
        mode="accurate",
        video_index=0,
        audio_index=1,
    )
    input_at = accurate.index("-i")
    assert accurate.index("-ss") > input_at
    assert accurate[accurate.index("-map") + 1] == "0:0"
    assert "libx264" in accurate
    assert accurate[accurate.index("-crf") + 1] == "18"
    assert "aac" in accurate
    assert "+faststart" in accurate
    assert "-an" not in accurate

    silent = build_ffmpeg_command(
        "ffmpeg",
        Path("in.mp4"),
        Path("out.mp4"),
        1,
        2,
        False,
        mode="fast",
        video_index=0,
        audio_index=None,
    )
    assert silent.index("-ss") < silent.index("-i")
    assert "-accurate_seek" in silent
    assert "-an" in silent
    assert "aac" not in silent

    assert abs(parse_timecode("01:02:03.250") - 3723.25) < 1e-9
    assert abs(parse_timecode("02:03,5") - 123.5) < 1e-9
    assert format_timecode(3661.25) == "01:01:01.250"
    assert file_timecode(1) == "00-00-01.000"
    name = clip_filename(1, "Sahne: giriş/çıkış", 1.25, 3.5)
    assert name.startswith("01_")
    assert name.endswith(".mp4")
    assert ":" not in name and "/" not in name and "\\" not in name
    assert abs(clip_fraction(1.5, 12, 3) - 0.5) < 1e-9
    assert abs(clip_fraction(13.5, 12, 3) - 0.5) < 1e-9

    clips = normalize_clips([{"name": "A", "start": 0, "end": 1.5, "index": 1}], 10)
    assert clips[0]["end"] == 1.5
    try:
        normalize_clips([{"start": 2, "end": 2}], 10)
        raise SystemExit("invalid clip accepted")
    except AppError:
        pass
    try:
        normalize_clips([], 10)
        raise SystemExit("empty list accepted")
    except AppError:
        pass

    assert resolve_static("/../app.py") is None
    assert resolve_static("/..%2Fapp.py") is None
    assert resolve_static("/index.html") == STATIC_DIR / "index.html"
    assert parse_byte_range("bytes=0-4", 10) == (0, 4)
    assert parse_byte_range("bytes=5-", 10) == (5, 9)
    assert parse_byte_range("bytes=-3", 10) == (7, 9)
    assert parse_byte_range("bytes=20-30", 10) is None
    assert bound_response_range("bytes=0-", 0, 10) == (0, 10)
    capped = bound_response_range("bytes=0-", 0, MEDIA_RANGE_LIMIT + 50)
    assert capped[1] - capped[0] + 1 == MEDIA_RANGE_LIMIT
    sample = bytearray(
        (8 + 4 + 4 + 8).to_bytes(4, "big")
        + b"co64"
        + b"\x00\x00\x00\x00"
        + (1).to_bytes(4, "big")
        + (100).to_bytes(8, "big")
    )
    wrapped = bytearray((8 + len(sample)).to_bytes(4, "big") + b"moov" + sample)
    assert _rewrite_chunk_offsets(wrapped, 0, len(wrapped), 50)
    assert int.from_bytes(wrapped[-8:], "big") == 150
    console("self-check ok")


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
            sys.stderr.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    parser = argparse.ArgumentParser(prog="easyclip", description="Easy Clip — clips from one long video")
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--self-check", action="store_true")
    args = parser.parse_args(argv)
    if args.self_check:
        self_check()
        return 0
    port = find_port(args.port or None)
    server = QuietServer((HOST, port), Handler)
    thread = threading.Thread(target=server.serve_forever, name="easyclip-http", daemon=True)
    thread.start()
    url = f"http://{HOST}:{port}/"
    lang = system_lang()
    running = {
        "en": f"Easy Clip is running: {url}",
        "tr": f"Easy Clip çalışıyor: {url}",
        "es": f"Easy Clip está en marcha: {url}",
    }
    stop_hint = {
        "en": "Press Ctrl+C to stop.",
        "tr": "Kapatmak için Ctrl+C.",
        "es": "Pulsa Ctrl+C para cerrar.",
    }
    missing = {
        "en": "ffmpeg or ffprobe was not found. Install ffmpeg, then start Easy Clip again.\nWindows: winget install Gyan.FFmpeg\nmacOS: brew install ffmpeg",
        "tr": "ffmpeg veya ffprobe bulunamadı. ffmpeg kurun, sonra Easy Clip'i yeniden açın.\nWindows: winget install Gyan.FFmpeg\nmacOS: brew install ffmpeg",
        "es": "No se encontró ffmpeg o ffprobe. Instala ffmpeg y vuelve a abrir Easy Clip.\nWindows: winget install Gyan.FFmpeg\nmacOS: brew install ffmpeg",
    }
    console(running.get(lang, running["tr"]))
    console(stop_hint.get(lang, stop_hint["tr"]))
    status = tool_status(force=True)
    if status["hint"]:
        console(missing.get(lang, missing["tr"]))
    elif status["ffmpegVersion"]:
        console(status["ffmpegVersion"])
    if not args.no_browser:
        webbrowser.open(url)
    try:
        while thread.is_alive():
            try:
                kind, lang_name, box, event = DIALOG_QUEUE.get(timeout=0.4)
            except queue.Empty:
                continue
            try:
                box["result"] = run_dialog(kind, lang_name)
                box["errorCode"] = None
            except Exception as exc:
                box["result"] = None
                box["errorCode"] = "dialog_failed"
                box["detail"] = str(exc)
            finally:
                event.set()
    except KeyboardInterrupt:
        closing = {"en": "Stopping…", "tr": "Kapatılıyor…", "es": "Cerrando…"}
        console(closing.get(system_lang(), closing["tr"]))
    finally:
        cancel_export()
        server.shutdown()
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
