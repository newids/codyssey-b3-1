"""평가 답변 영상의 소리(evaluation.m4a). 배경 음악, 효과음, 나레이션을 섞는다. Playwright, numpy, ffmpeg가 필요하다.

    python3 demo/evaluation/soundtrack.py

시각은 모두 index.html 에서 읽고, 난수 씨앗을 고정하므로 결과가 항상 같다.
"""

import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "sound"))

import synth  # noqa: E402
import voice  # noqa: E402

PAGE, OUTPUT, VOICE_DIR = (HERE / "index.html").as_uri() + "#still", HERE / "evaluation.m4a", HERE / "voice"
SEED, LOUDNESS, BAR = 5, -16.0, 2.5
MUSIC_GAIN, EFFECT_GAIN = 0.24, 0.30  # 말이 많은 영상이라 가이드 영상보다 작게 깐다
MUSIC_DUCK, EFFECT_DUCK = 0.42, 0.55
# 항목별 악기 크기 (synth.LAYERS 순서: 화음, 아르페지오, 베이스, 킥, 하이햇, 종)
MIX = {
    "i": (0.8, 0.0, 0.0, 0.0, 0.0, 0.7),
    "1": (0.8, 0.6, 0.6, 0.0, 0.0, 0.0),
    "2": (0.8, 0.8, 0.7, 0.4, 0.3, 0.0),
    "3": (0.9, 0.5, 0.6, 0.0, 0.3, 0.4),
    "4": (0.8, 0.8, 0.8, 0.5, 0.4, 0.0),
    "o": (1.0, 0.5, 0.6, 0.0, 0.0, 1.0),
}


def read_page():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page()
        page.goto(PAGE)
        video = page.evaluate("({duration: video.duration, cues: video.cues, scenes: video.scenes.map(({id, at, voice}) => ({id, at, voice}))})")
        browser.close()
    return video


def render(video):
    duration, rng = video["duration"], np.random.default_rng(SEED)
    length = int(duration * synth.RATE)
    seconds = {clip["file"]: clip["seconds"] for clip in voice.load(VOICE_DIR)}
    placed = [(scene["at"] + at, name + ".m4a") for scene in video["scenes"] for at, name in scene["voice"]]
    spoken = [(at, at + seconds[name]) for at, name in placed]
    finale = video["scenes"][-1]["at"] + 3.2  # 끝말이 멈추는 시각에 마지막 마디를 맞춘다
    bars = round(finale / BAR)
    points = [(scene["at"], MIX[scene["id"][0]]) for scene in video["scenes"]]
    return (synth.music(points, duration, finale / bars, bars, rng) * MUSIC_GAIN * synth.duck(spoken, length, MUSIC_DUCK) * synth.edges(duration, 1.2, 2.5)
            + synth.effects(video["cues"], duration, rng) * EFFECT_GAIN * synth.duck(spoken, length, EFFECT_DUCK)
            + synth.mixdown(length, [(at, synth.read_clip(VOICE_DIR / name), np.sqrt(2), 0) for at, name in placed]))


def main():
    synth.save(render(read_page()), OUTPUT, LOUDNESS, "128k")
    print("{} ({:,} bytes)".format(OUTPUT, OUTPUT.stat().st_size))


if __name__ == "__main__":
    main()
