"""시연 재생기 생성기.

    python3 demo/player/build_player.py      # demo/player/index.html을 다시 만든다

모의 실행 기록(demo/sim), 대본(chapters.py), 소리 재생 코드(sound.js)를 template.html에 넣는다.
소리 파일은 build_sound.py 와 narration.py 가 sound/ 에 만들고, index.html 이 읽는다.
"""

import html
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(HERE.parent / "sim")]

import chapters  # noqa: E402
import narration  # noqa: E402
from run import simulate  # noqa: E402

OUTPUT = HERE / "index.html"


def read_questions():
    """평가항목 문서에서 {"1-1": 질문, ...}을 읽는다."""
    text = (ROOT / "B3-1 평가항목.md").read_text(encoding="utf-8")
    parts = re.split(r"\*\*항목 (\d)\*\*", text)
    return {"{}-{}".format(number, i): html.unescape(line).strip()
            for number, body in zip(parts[1::2], parts[2::2])
            for i, line in enumerate(re.findall(r"^- (.+)$", body, re.M), 1)}


def build():
    questions = read_questions()
    clips = narration.clips()
    programs = chapters.build(simulate())
    return [{**p, "chapters": [{**c, "question": questions[c["id"]], "steps": with_voice(c, clips)} for c in p["chapters"]]}
            for p in programs]


def with_voice(chapter, clips):
    """단계마다 읽을 음성의 이름과 길이를 붙인다. 대본에 빠진 단계가 있으면 KeyError로 멈춘다."""
    names = [narration.file_name(chapter["id"], i) for i in range(1, len(chapter["steps"]) + 1)]
    return [{**step, "voice": {"name": name, "seconds": clips[name]["seconds"]}} for step, name in zip(chapter["steps"], names)]


def render():
    data = json.dumps(build(), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    code = (HERE / "sound.js").read_text(encoding="utf-8")
    return (HERE / "template.html").read_text(encoding="utf-8").replace("/*DATA*/[]", data).replace("/*SOUND*/", code)


if __name__ == "__main__":
    OUTPUT.write_text(render(), encoding="utf-8")
    print("{} ({:,} bytes)".format(OUTPUT, OUTPUT.stat().st_size))
