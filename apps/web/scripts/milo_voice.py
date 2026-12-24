"""Shared local narration renderer. Models are not needed at runtime."""
from pathlib import Path
import argparse
import json

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as rt
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "tools/kokoro-models"
OUT = ROOT / "public/audio/zoom"
VISIBLE_FACE = {"hello", "insideBody", "head", "eye", "nose", "mouth", "chest"}


def mouth_cues(samples, rate):
    """20 Hz amplitude envelope for the animated jaw."""
    step = int(rate / 20)
    windows = np.pad(samples, (0, -len(samples) % step)).reshape(-1, step)
    rms = np.sqrt(np.mean(windows ** 2, axis=1))
    gain = max(0.02, np.percentile(rms, 92))
    return np.rint(100 * np.clip((rms - 0.007) / gain, 0, 1) ** 0.7).astype(int).tolist()


def ring_after_prompt(audio, rate):
    """Add a real bell after 'Listen to the bell.' The effect stays inside
    the narrated clip so pausing, replaying and muting affect both sounds.
    """
    step = rate // 100
    rms = np.sqrt(np.mean(audio[:len(audio)//step*step].reshape(-1, step) ** 2, axis=1))
    silent = np.convolve((rms < 0.012).astype(int), np.ones(11), mode="same")
    gaps = np.flatnonzero(silent[85:195] == 11)
    at = (85 + int(gaps[0])) * step if len(gaps) else 0
    t = np.arange(int(rate * 1.12)) / rate
    chime = sum(gain * np.sin(2 * np.pi * freq * t) * np.exp(-decay * t)
                for freq, gain, decay in [(740, 0.19, 4.1), (1481, 0.065, 6), (2079, 0.033, 9)])
    chime *= np.minimum(1, t * 145) * np.minimum(1, (t[-1] - t) * 50)
    return np.concatenate((audio[:at], chime, audio[at:]))


def thinking_pause(audio, rate):
    """Give children a moment after the jaw question, before the answer."""
    step = rate // 100
    windows = audio[:len(audio)//step*step].reshape(-1,step)
    rms = np.sqrt(np.mean(windows**2, axis=1))
    quiet = (rms < 0.009).astype(int)
    # The last full sentence break precedes "It was your lower jaw."
    # Ignore brief stops within words and trailing room tone.
    midpoints = np.flatnonzero(np.convolve(quiet, np.ones(18), mode='same') == 18)
    gaps = midpoints[(midpoints > len(quiet)*0.66) & (midpoints < len(quiet)*0.84)]
    if len(gaps):
        at = int(gaps[len(gaps)//2]) * step
        return np.concatenate((audio[:at], np.zeros(int(rate * 1.35)), audio[at:]))
    return audio


class Renderer:
    def __init__(self):
        options = rt.SessionOptions()
        options.intra_op_num_threads = 3
        options.add_session_config_entry("session.intra_op.allow_spinning", "0")
        session = rt.InferenceSession(str(MODELS / "kokoro-v1.0.onnx"), options,
                                      providers=["CPUExecutionProvider"])
        voices = str(MODELS / "voices-v1.0.bin")
        self.model = Kokoro.from_session(session, voices)
        # More natural sentence stress and a gentler lift than the original
        # 28% transposition. Use the same synthetic character in both modes.
        with np.load(voices) as styles:
            kid = 0.59 * styles["af_heart"] + 0.24 * styles["am_fenrir"] + 0.17 * styles["af_bella"]
        self.voices = {"kid": kid, "kokoro": "af_heart", "warm": "af_bella"}

    def render(self, name, lines, out=OUT, story=None, skip_existing=False):
        dest = out / "stories" / name if story else out / name
        dest.mkdir(parents=True, exist_ok=True)
        cues_file = dest / "mouth.json"
        cues = json.loads(cues_file.read_text()) if cues_file.exists() else {}
        pitch = 1.16 if name == "kid" else 1
        speed = (0.925 if story else 0.955) if name == "kid" else (0.94 if story else 1.02)
        for stage, text in lines.items():
            key = f"{story}-{stage}" if story else stage
            audio_file = dest / f"{key}.mp3"
            cue = dest / f"{key}.json"
            if skip_existing and audio_file.exists() and (
                stage not in VISIBLE_FACE or (cue.exists() if story else stage in cues)
            ):
                continue
            audio, rate = self.model.create(text, voice=self.voices[name], speed=speed / pitch, lang="en-us")
            if pitch != 1:
                audio = np.interp(np.arange(0, len(audio), pitch), np.arange(len(audio)), audio)
            if story == "hear" and stage == "ear":
                audio = ring_after_prompt(audio, rate)
            if story == "bonesTour" and stage == "skull":
                audio = thinking_pause(audio, rate)
            sf.write(audio_file, audio, rate, bitrate_mode="AVERAGE", compression_level=0.55)
            if stage in VISIBLE_FACE:
                envelope = mouth_cues(audio, rate)
                if story:
                    cue.write_text(json.dumps(envelope))
                else:
                    cues[stage] = envelope
                    cues_file.write_text(json.dumps(cues) + "\n")
            print(name, key, round(len(audio) / rate, 2), flush=True)


def main(stories=False):
    parser = argparse.ArgumentParser(description="Render story IDs" if stories else "Render stage IDs")
    parser.add_argument("--kid", action="store_true")
    parser.add_argument("ids", nargs="*")
    args = parser.parse_args()
    source = ROOT / "src/zoom" / ("stories.json" if stories else "lines.json")
    data = json.loads(source.read_text(encoding="utf-8"))
    chosen = {key: data[key] for key in args.ids} if args.ids else data
    renderer = Renderer()
    for name in ["kid"] if args.kid else renderer.voices:
        if stories:
            for story, lines in chosen.items():
                renderer.render(name, lines, story=story)
        else:
            renderer.render(name, chosen)
