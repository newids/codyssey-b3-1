"""모션 그래픽 생성기.

    python3 demo/video/build_video.py      # demo/video/index.html 을 다시 만든다

모의 실행 기록과 scripts/user-data.sh 에서 값을 읽어 draw.js, shots.js, scenes.js 와 함께 파일 하나로 묶는다.
"""

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / "sim"))

from run import simulate  # noqa: E402

OUTPUT = HERE / "index.html"
CODE = ("draw.js", "shots.js", "scenes.js", "cues.js")
# 서버 장면에 보여 줄 user-data.sh 의 줄과 설명. 스크립트에 없는 줄이면 빌드를 멈춘다.
BOOT = (("apt-get install -y nginx", "웹 서버 설치"), ("cat > /var/www/html/index.html", "첫 화면 만들기"),
        ("location = /health {", "상태 확인 주소 만들기"), ("nginx -t", "설정 검사"), ("systemctl restart nginx", "새 설정으로 시작"))
SWEPT = {"EC2": "EC2", "EBS": "EBS", "Elastic": "Elastic IPs", "Internet": "Internet gateways", "VPCs": "VPCs"}


def boot_lines():
    script = (ROOT / "scripts" / "user-data.sh").read_text(encoding="utf-8")
    missing = [code for code, _ in BOOT if code not in script]
    if missing:
        raise ValueError("user-data.sh 에 없는 줄: {}".format(missing))
    return [list(item) for item in BOOT]


def build():
    sim = simulate()
    verified, left = sim["verify"]["out"], sim["leftovers"]["out"]
    counts = {key: int(re.search(r"^\s+" + re.escape(label) + r".*?(\d+)$", left, re.M).group(1))
              for key, label in SWEPT.items()}
    return {"ip": sim["ip"], "boot": boot_lines(), "leftovers": counts,
            "health": {"code": re.search(r"status : (\d+)", verified).group(1),
                       "body": re.search(r"body   : (.+)", verified).group(1)}}


def render():
    data = json.dumps(build(), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    code = "\n".join((HERE / name).read_text(encoding="utf-8") for name in CODE)
    return (HERE / "template.html").read_text(encoding="utf-8").replace("/*DATA*/{}", data).replace("/*CODE*/", code)


if __name__ == "__main__":
    OUTPUT.write_text(render(), encoding="utf-8")
    print("{} ({:,} bytes)".format(OUTPUT, OUTPUT.stat().st_size))
