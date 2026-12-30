"""Generic word-level speech timing & audio RMS peak detector for exact caption/SFX sync.

Usage:
  pipeline/.venv/Scripts/python.exe pipeline/tools/measure_word_timing.py <clips_dir_or_video> -o word_timing.json
  --language hi        Source spoken language code (default: auto-detect)
  --task translate     'translate' (non-English -> English captions) or 'transcribe' (same language)
  --device auto        'auto' (uses CUDA float16 if available, else CPU int8), 'cuda', or 'cpu'
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

VIDEO_EXTS = {".mp4", ".mkv", ".mov", ".webm", ".avi"}


def rms_peaks(audio: np.ndarray, sr: int, win_s: float = 0.25, thresh: float = 0.14) -> list[tuple[float, float]]:
    w = int(sr * win_s)
    peaks: list[tuple[float, float]] = []
    for i in range(0, len(audio) - w, w):
        r = float(np.sqrt(np.mean(audio[i : i + w] ** 2)))
        if r > thresh:
            peaks.append((round(i / sr, 2), round(r, 3)))
    return peaks


def pick_device(requested: str) -> tuple[str, str]:
    if requested == "cuda":
        return "cuda", "float16"
    if requested == "cpu":
        return "cpu", "int8"
    try:
        import torch  # noqa: WPS433

        if torch.cuda.is_available():
            return "cuda", "float16"
    except Exception:
        pass
    return "cpu", "int8"


def main() -> None:
    ap = argparse.ArgumentParser(description="Measure exact word-level timestamps + audio energy peaks.")
    ap.add_argument("target", help="Folder of video clips OR a single video file.")
    ap.add_argument("-o", "--output", default="word_timing_exact.json", help="Output JSON path.")
    ap.add_argument("--model", default="large-v3", help="Whisper model name (default: large-v3).")
    ap.add_argument("--language", default=None, help="Optional source language code (e.g. hi, en, es).")
    ap.add_argument("--task", default="transcribe", choices=("transcribe", "translate"))
    ap.add_argument("--device", default="auto", choices=("auto", "cuda", "cpu"))
    args = ap.parse_args()

    os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
    target = Path(args.target)
    files = [target] if target.is_file() else sorted(p for p in target.iterdir() if p.suffix.lower() in VIDEO_EXTS)
    if not files:
        raise SystemExit(f"No video files found at: {target}")

    device, compute_type = pick_device(args.device)
    print(f"Loading Whisper '{args.model}' on {device} ({compute_type})...")
    model = WhisperModel(args.model, device=device, compute_type=compute_type)

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = out_path.parent / "_tmp_word_timing.wav"

    res: dict = {}
    for p in files:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(p), "-vn", "-ac", "1", "-ar", "16000", str(tmp_wav)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        audio, sr = sf.read(str(tmp_wav), dtype="float32")
        kwargs = dict(
            task=args.task,
            vad_filter=False,
            word_timestamps=True,
            beam_size=3,
            condition_on_previous_text=False,
        )
        if args.language:
            kwargs["language"] = args.language
        segs, _ = model.transcribe(audio, **kwargs)
        words = []
        for s in segs:
            for w in s.words or []:
                words.append({"w": w.word.strip(), "s": round(float(w.start), 2), "e": round(float(w.end), 2)})
        peaks = rms_peaks(audio, sr)
        res[p.name] = {"words": words, "peaks": peaks[:14]}
        print(f"{p.name:28s} | {len(words)} words | {len(peaks)} peaks")

    tmp_wav.unlink(missing_ok=True)
    out_path.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"SAVED -> {out_path}")


if __name__ == "__main__":
    main()
