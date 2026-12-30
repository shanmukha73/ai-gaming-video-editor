"""Detect exact BPM, beat timestamps, and strong onset/drop peaks from any audio/video file.

Usage:
    pipeline/.venv/Scripts/python.exe pipeline/tools/beat_detect.py <audio_or_video> [-o beats.json]
"""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
import librosa
import numpy as np


def extract_wav(src: Path, tmp_dir: Path) -> Path:
    if src.suffix.lower() in {".wav", ".mp3", ".flac", ".ogg"}:
        return src
    out_wav = tmp_dir / "track.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(src), "-ac", "1", "-ar", "22050", str(out_wav)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return out_wav


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src", help="Path to audio or video file")
    ap.add_argument("-o", "--out", help="Output JSON path (default: <src>.beats.json)")
    args = ap.parse_args()

    src = Path(args.src)
    with tempfile.TemporaryDirectory() as td:
        wav = extract_wav(src, Path(td))
        y, sr = librosa.load(str(wav), sr=22050, mono=True)

    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    bpm = float(np.atleast_1d(tempo)[0])
    beats = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr)]

    # Strong musical transients / drops (top ~20% onset peaks)
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    onset_frames = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr)
    onset_times = librosa.frames_to_time(onset_frames, sr=sr)
    strengths = onset_env[onset_frames] if len(onset_frames) else np.array([])
    thresh = float(np.percentile(strengths, 80)) if len(strengths) else 0.0
    drops = [
        round(float(t), 3)
        for t, s in zip(onset_times, strengths)
        if s >= thresh
    ]

    result = {
        "source": str(src),
        "bpm": round(bpm, 2),
        "duration_s": round(float(librosa.get_duration(y=y, sr=sr)), 3),
        "beat_count": len(beats),
        "beats": beats,
        "drops": drops,
    }
    out_path = Path(args.out) if args.out else src.with_suffix(".beats.json")
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"BPM={result['bpm']} | beats={len(beats)} | drops={len(drops)} -> {out_path}")


if __name__ == "__main__":
    main()
