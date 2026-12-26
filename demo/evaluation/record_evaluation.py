"""index.html 을 영상(evaluation.mp4)으로 녹화하고 evaluation.m4a 를 넣는다. Playwright(Chromium), numpy, ffmpeg 가 필요하다.

    python3 demo/evaluation/record_evaluation.py           # 소리와 화면을 모두 만든다
    python3 demo/evaluation/record_evaluation.py --audio   # 이미 있는 evaluation.mp4 의 소리만 바꾼다
"""

import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "video")]

import record_video  # noqa: E402
import soundtrack  # noqa: E402

if __name__ == "__main__":
    soundtrack.main()
    record_video.produce(soundtrack.PAGE, soundtrack.OUTPUT, HERE / "evaluation.mp4")
