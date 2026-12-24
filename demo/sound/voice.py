"""나레이션 음성 생성기. 공개 모델 Supertonic 3(OpenRAIL-M)으로 만든 AI 음성이다.

각 narration.py 가 문장 목록을 넘기면 문장마다 파일 하나를 만들고 clips.json 에 기록한다.
이미 만든 문장은 건너뛰므로 고친 문장만 새로 만든다. 처음 실행할 때 모델(약 400MB)을 받는다.
"""

import json
import os
import subprocess
import tempfile
from pathlib import Path

VOICE = "F1"
SPEED = 1.08
STEPS = 10
LOUDNESS = "loudnorm=I=-17:TP=-2:LRA=11"  # 문장마다 크기를 맞춘다


def load(folder):
    path = Path(folder) / "clips.json"
    return json.loads(path.read_text(encoding="utf-8"))["clips"] if path.exists() else []


def save(folder, clips):
    text = json.dumps({"model": "supertonic-3", "clips": clips}, ensure_ascii=False, indent=1)
    (Path(folder) / "clips.json").write_text(text + "\n", encoding="utf-8")


def trim(wav, rate):
    """앞뒤의 조용한 부분을 잘라 시작 시각이 정확히 맞게 한다."""
    import numpy as np
    loud = np.flatnonzero(np.abs(wav) > 0.01 * np.abs(wav).max())
    return wav[max(0, loud[0] - rate // 50):loud[-1] + rate // 12]


def synthesize(tts, style, text, path):
    import numpy as np
    import soundfile
    wav, _ = tts.synthesize(text, voice_style=style, lang="ko", total_steps=STEPS, speed=SPEED)
    wav = trim(np.squeeze(wav), tts.sample_rate)
    with tempfile.TemporaryDirectory() as folder:
        source = os.path.join(folder, "clip.wav")
        soundfile.write(source, wav, tts.sample_rate)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", source, "-af", LOUDNESS, "-ar", "48000", "-ac", "1",
                        "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(path)], check=True)
    return round(len(wav) / tts.sample_rate, 3)


def make(folder, lines):
    """lines: [(파일 이름, 읽을 문장), ...]"""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    made, clips, tools = load(folder), [], None
    for name, text in lines:
        clip = {"file": name + ".m4a", "text": text, "voice": VOICE, "speed": SPEED}
        same = next((old for old in made if {k: v for k, v in old.items() if k != "seconds"} == clip), None)
        if same is None:
            if tools is None:
                from supertonic import TTS
                tts = TTS(model_dir=os.environ.get("SUPERTONIC_MODEL_DIR"))
                tools = tts, tts.get_voice_style(VOICE)
            same = {**clip, "seconds": synthesize(*tools, text, folder / clip["file"])}
        clips.append(same)
        save(folder, clips + [old for old in made if old["file"] not in {c["file"] for c in clips}])  # 중간에 멈춰도 이어서 만든다
    save(folder, clips)
    for stale in set(folder.glob("*.m4a")) - {folder / clip["file"] for clip in clips}:
        stale.unlink()
    print("{}: {}개, {:.1f}초".format(folder, len(clips), sum(clip["seconds"] for clip in clips)))
