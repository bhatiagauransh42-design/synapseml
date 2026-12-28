r"""
Generate natural, relatable Hinglish voiceover + soft ambient/SFX bed for the
relaxed ~60s SynapseML intro, then mux losslessly (-c:v copy) into 1080p, 2K, 4K.

Voice: Microsoft Neural Indian voice via edge-tts (`hi-IN-MadhurNeural`), rate="+0%".
Mix:   48 kHz stereo WAV -> AAC 192 kbps inside MP4.
"""

import asyncio
import subprocess
import sys
import tempfile
from pathlib import Path

import edge_tts
import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "manim"
SR = 48000
VOICE = "hi-IN-MadhurNeural"

# Conversational, relatable Hinglish — spoken naturally like a friend showing their build
# Tuple: (start_fraction_of_total, max_slot_sec, line_text)
SCRIPT = [
    (
        0.008,
        7.8,
        "Yaar, AI, Quant ya CP start karo na, toh 10 YouTube tabs, random PDFs, aur full confusion.",
    ),
    (
        0.138,
        7.8,
        "Isiliye banaya SynapseML — ek clean jagah jahan AI ML, Quant, aur CP sorted hain.",
    ),
    (
        0.278,
        7.6,
        "Poora roadmap 12 Schools mein banta hai — zero Beginner L1 se Research L4 tak.",
    ),
    (
        0.415,
        9.2,
        "Har kisi ka path alag hota hai — Python se Agents, Math se Risk, aur C++ se seedha Algorithms.",
    ),
    (
        0.580,
        8.6,
        "Transformers, Black-Scholes, Stochastic Calculus, Dynamic Programming aur Segment Trees — sab asli depth ke saath.",
    ),
    (
        0.735,
        8.0,
        "Pehle aasaan bhasha aur math, phir animated visuals, live code run karo, aur 3D Golden Temple.",
    ),
    (
        0.878,
        6.5,
        "Apna track chuno aur ek ek karke sab master karo. Welcome to SynapseML.",
    ),
]


def run(cmd: list[str]):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def synth_segments(tmp: Path, total_dur: float) -> list[tuple[float, Path]]:
    results = []
    prev_end = 0.0
    for idx, (frac, max_dur, text) in enumerate(SCRIPT):
        start = max(round(frac * total_dur, 2), round(prev_end + (0.50 if idx > 0 else 0.0), 2))
        raw_mp3 = tmp / f"seg_{idx}_raw.mp3"
        wav_out = tmp / f"seg_{idx}.wav"

        last_err = None
        for attempt in range(4):
            try:
                communicate = edge_tts.Communicate(text=text, voice=VOICE, rate="+0%")
                await communicate.save(str(raw_mp3))
                last_err = None
                break
            except Exception as exc:
                last_err = exc
                await asyncio.sleep(1.3 * (attempt + 1))
        if last_err is not None:
            raise last_err

        dur = probe_duration(raw_mp3)
        if dur > max_dur:
            speed = min(dur / max_dur * 1.02, 1.18)  # Never rush unnaturally
            run([
                "ffmpeg", "-y", "-i", str(raw_mp3),
                "-filter:a", f"atempo={speed:.3f}",
                "-ar", str(SR), "-ac", "2",
                str(wav_out),
            ])
        else:
            run([
                "ffmpeg", "-y", "-i", str(raw_mp3),
                "-ar", str(SR), "-ac", "2",
                str(wav_out),
            ])

        final_dur = probe_duration(wav_out)
        prev_end = start + final_dur
        print(f"Segment {idx}: start={start:.2f}s, end={prev_end:.2f}s, dur={final_dur:.2f}s (slot={max_dur:.2f}s)")
        results.append((start, wav_out))
    return results


def build_ambient_and_sfx(total_dur: float, total_samples: int) -> np.ndarray:
    t = np.linspace(0.0, total_dur, total_samples, endpoint=False)

    # Warm, gentle lo-fi ambient bed
    pad = (
        0.34 * np.sin(2 * np.pi * 110.0 * t)
        + 0.22 * np.sin(2 * np.pi * 164.81 * t)
        + 0.16 * np.sin(2 * np.pi * 220.0 * t)
        + 0.10 * np.sin(2 * np.pi * 261.63 * t)
    )
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.14 * t)
    pad = pad * lfo * 0.036

    fi = int(SR * 1.5)
    fo = int(SR * 2.2)
    pad[:fi] *= np.linspace(0, 1, fi)
    pad[-fo:] *= np.linspace(1, 0, fo)

    sfx = np.zeros(total_samples, dtype=np.float64)
    chime_freqs = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 1046.5]
    for (frac, _, _), freq in zip(SCRIPT, chime_freqs):
        c_time = max(0.0, frac * total_dur - 0.12)
        s_idx = int(c_time * SR)
        length = int(0.50 * SR)
        if s_idx + length < total_samples:
            ct = np.linspace(0, 0.50, length, endpoint=False)
            env = np.exp(-7.5 * ct) * np.minimum(ct / 0.015, 1.0)
            tone = (0.72 * np.sin(2 * np.pi * freq * ct) + 0.28 * np.sin(2 * np.pi * freq * 2.0 * ct)) * env * 0.075
            sfx[s_idx:s_idx + length] += tone

    mono = pad + sfx
    return np.stack([mono, mono], axis=1)


def mux_video(src_mp4: Path, audio_wav: Path, dst_mp4: Path):
    if not src_mp4.exists():
        print(f"Skipping missing video: {src_mp4}")
        return
    run([
        "ffmpeg", "-y",
        "-i", str(src_mp4),
        "-i", str(audio_wav),
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(dst_mp4),
    ])
    print(f"Muxed -> {dst_mp4.name}")


def main():
    master = OUT_DIR / "SynapseMLSiteIntro.mp4"
    if not master.exists():
        print(f"Missing master video: {master}", file=sys.stderr)
        sys.exit(1)
    total_dur = probe_duration(master)
    print(f"Master video duration: {total_dur:.3f}s")

    total_samples = int(total_dur * SR)
    mix = build_ambient_and_sfx(total_dur, total_samples)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        segments = asyncio.run(synth_segments(tmp, total_dur))

        for start, wav_path in segments:
            _, data = wavfile.read(str(wav_path))
            if data.dtype == np.int16:
                data = data.astype(np.float64) / 32768.0
            elif data.dtype == np.int32:
                data = data.astype(np.float64) / 2147483648.0
            if data.ndim == 1:
                data = np.stack([data, data], axis=1)

            s_idx = int(start * SR)
            e_idx = min(s_idx + len(data), total_samples)
            if e_idx > s_idx:
                mix[s_idx:e_idx] += data[:e_idx - s_idx] * 0.96

    peak = np.max(np.abs(mix))
    if peak > 0.92:
        mix = mix * (0.92 / peak)

    audio_out = OUT_DIR / "synapseml_hinglish_audio.wav"
    wavfile.write(str(audio_out), SR, (mix * 32767.0).astype(np.int16))
    print(f"Wrote mixed audio -> {audio_out}")

    mux_video(OUT_DIR / "SynapseMLSiteIntro.mp4", audio_out, OUT_DIR / "SynapseMLSiteIntro_Hinglish.mp4")
    mux_video(OUT_DIR / "SynapseMLSiteIntro_2K.mp4", audio_out, OUT_DIR / "SynapseMLSiteIntro_2K_Hinglish.mp4")
    mux_video(OUT_DIR / "SynapseMLSiteIntro_4K.mp4", audio_out, OUT_DIR / "SynapseMLSiteIntro_4K_Hinglish.mp4")


if __name__ == "__main__":
    main()
