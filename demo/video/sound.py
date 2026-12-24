"""모션 그래픽의 소리(video.m4a). 배경 음악, 효과음, 나레이션을 섞는다. Playwright, numpy, ffmpeg가 필요하다.

    python3 demo/video/sound.py

효과음 시각은 cues.js, 나레이션 시각은 narration.py 를 따르고, 난수 씨앗을 고정하므로 결과가 항상 같다.
index.html 은 이 파일을 함께 재생하고, record_video.py 는 영상에 넣는다.
"""

import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "sound")]

import narration  # noqa: E402
import synth  # noqa: E402

OUTPUT = HERE / "video.m4a"
SEED = 3
FINALE, FINAL_BAR = 140.9, 56  # 끝말이 '누구나'에 멈추는 시각에 마지막 마디를 맞춘다
LOUDNESS = -16.0
MUSIC_GAIN, EFFECT_GAIN = 0.30, 0.34
MUSIC_DUCK, EFFECT_DUCK = 0.42, 0.6  # 말하는 동안의 크기 배율
# 장면별 악기 크기 (synth.LAYERS 순서: 화음, 아르페지오, 베이스, 킥, 하이햇, 종)
MIX = {
    "소개": (0.8, 0.0, 0.0, 0.0, 0.0, 0.6),
    "권한": (0.8, 0.6, 0.0, 0.0, 0.0, 0.0),
    "네트워크": (0.8, 0.8, 0.7, 0.0, 0.0, 0.0),
    "보안 그룹": (0.8, 0.8, 0.8, 0.6, 0.0, 0.0),
    "서버": (0.8, 0.9, 0.9, 0.7, 0.6, 0.0),
    "둘러보기": (1.0, 0.4, 0.5, 0.0, 0.0, 1.0),
    "연결": (0.9, 0.8, 0.9, 0.8, 0.6, 0.5),
    "확인": (0.8, 0.9, 0.9, 0.8, 0.7, 0.0),
    "점검": (0.9, 0.6, 0.8, 0.0, 0.4, 0.3),
    "정리": (0.8, 0.9, 0.9, 0.8, 0.7, 0.0),
    "요약": (1.0, 1.0, 1.0, 0.9, 0.8, 0.8),
    "끝": (1.0, 0.5, 0.7, 0.0, 0.0, 1.0),
}


def read_video():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page()
        page.goto((HERE / "index.html").as_uri() + "#still")
        video = page.evaluate("({duration: video.duration, cues: video.cues, scenes: video.scenes.map(({name, at}) => ({name, at}))})")
        browser.close()
    return video


def render(video):
    """video: {scenes: [{name, at}], cues, duration}. 음악, 효과음, 나레이션을 따로 돌려준다."""
    duration, rng = video["duration"], np.random.default_rng(SEED)
    length = int(duration * synth.RATE)
    placed = narration.timeline({scene["name"]: scene["at"] for scene in video["scenes"]})
    spoken = [(at, at + clip["seconds"]) for at, clip in placed]
    points = [(scene["at"], MIX[scene["name"]]) for scene in video["scenes"]]
    voices = [(at, synth.read_clip(narration.VOICE_DIR / clip["file"]), np.sqrt(2), 0) for at, clip in placed]
    return {
        "music": synth.music(points, duration, FINALE / FINAL_BAR, FINAL_BAR, rng) * MUSIC_GAIN
        * synth.duck(spoken, length, MUSIC_DUCK) * synth.edges(duration, 1.2, 2.8),
        "effects": synth.effects(video["cues"], duration, rng) * EFFECT_GAIN * synth.duck(spoken, length, EFFECT_DUCK),
        "voice": synth.mixdown(length, voices),
    }


def main():
    synth.save(sum(render(read_video()).values()), OUTPUT, LOUDNESS)
    print("{} ({:,} bytes)".format(OUTPUT, OUTPUT.stat().st_size))


if __name__ == "__main__":
    main()
