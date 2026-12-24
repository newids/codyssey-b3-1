"""재생기의 배경 음악과 효과음(demo/player/sound/*.m4a)을 만든다. numpy와 ffmpeg가 필요하다.

    python3 demo/player/build_sound.py

브라우저가 직접 재생하므로 파일 하나에 소리 하나를 담는다. 나레이션은 narration.py 가 만든다.
"""

import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "sound"))

import synth  # noqa: E402

OUTPUT = HERE / "sound"
SEED = 7
BAR, BARS, TAIL = 2.6, 36, 3.0  # 반복 재생하므로 앞뒤를 조용히 잇는다
CALM = (0.9, 0.45, 0.5, 0.0, 0.0, 0.5)  # synth.LAYERS 순서. 말을 가리지 않게 타악기는 뺀다
FULL = (0.9, 0.7, 0.7, 0.0, 0.25, 0.3)
# 재생기에서 부르는 이름: (합성 종류, 음 높이)
EFFECTS = {"question": ("chime", 2), "step": ("blip", 1), "flow": ("move", 0), "ok": ("ok", 0), "error": ("error", 0), "drop": ("drop", 0)}


def background():
    duration = BAR * BARS + TAIL
    points = [(BAR * at, mix) for at, mix in ((0, CALM), (12, FULL), (24, CALM))]
    track = synth.music(points, duration, BAR, BARS - 1, np.random.default_rng(SEED))
    return track * synth.edges(duration, 2.0, TAIL)


def effect(kind, n):
    wave = synth.make_effect(kind, n, np.random.default_rng(SEED))
    length = len(wave) + synth.RATE // 2
    track = synth.mixdown(length, [(0, wave, 1, 0)])
    return synth.reverb(track, np.random.default_rng(SEED), 0.9, 0.22) * synth.edges(length / synth.RATE, 0.001, 0.3)


def main():
    OUTPUT.mkdir(exist_ok=True)
    synth.save(background(), OUTPUT / "music.m4a", -20.0, "96k")
    for name, (kind, n) in EFFECTS.items():
        synth.save(effect(kind, n), OUTPUT / (name + ".m4a"), bitrate="96k")
    print("{}: {}개".format(OUTPUT, len(EFFECTS) + 1))


if __name__ == "__main__":
    main()
