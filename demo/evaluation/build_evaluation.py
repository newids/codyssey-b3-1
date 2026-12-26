"""평가 답변 영상의 플레이어 생성기.

    python3 demo/evaluation/build_evaluation.py      # demo/evaluation/index.html 을 다시 만든다

대본과 시간표(content.py), 모의 실행 기록, 그리는 코드를 파일 하나로 묶는다. 그리기 도구는 demo/video 의 것을 함께 쓴다.
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
VIDEO = HERE.parent / "video"
sys.path[:0] = [str(HERE), str(VIDEO)]

import build_video  # noqa: E402
import content  # noqa: E402

OUTPUT = HERE / "index.html"
SHARED = ("draw.js", "shots.js", "scenes.js")
CODE = ("frame.js", "part1.js", "part2.js", "cues.js")


def join(folder, names):
    return "\n".join((folder / name).read_text(encoding="utf-8") for name in names)


def render():
    data = json.dumps({**build_video.build(), "scenes": content.scenes()}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    page = (HERE / "template.html").read_text(encoding="utf-8")
    for mark, value in (("/*DATA*/{}", data), ("/*SHARED*/", join(VIDEO, SHARED)), ("/*CODE*/", join(HERE, CODE))):
        page = page.replace(mark, value)
    return page


if __name__ == "__main__":
    OUTPUT.write_text(render(), encoding="utf-8")
    print("{} ({:,} bytes)".format(OUTPUT, OUTPUT.stat().st_size))
