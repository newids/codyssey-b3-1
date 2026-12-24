"""scripts/ 의 실제 셸 스크립트를 가짜 aws로 끝까지 돌리고, 출력과 리소스 상태를 구간별로 기록한다.

    python3 demo/sim/run.py      # 기록을 JSON 으로 출력

create-infra → verify → destroy-infra → check-leftovers 순서로 실행한다.
원본을 임시 폴더에 복사해 돌리므로 저장소에는 아무 파일도 남지 않고 AWS 에도 접속하지 않는다.
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
os.environ.setdefault("SIM_DIR", "/nonexistent")  # fakebin의 상수만 읽기 위한 값

from fakebin import EMPTY, MY_IP, PUBLIC_IP  # noqa: E402

HEAD = re.compile(r"^(?:\[\d\d:\d\d:\d\d\] (.+)|--- (.+) ---|== (region: .+) ==)$", re.M)


def sections(output):
    """스크립트 출력을 단계 제목마다 나눈다."""
    marks = list(HEAD.finditer(output))
    ends = [m.start() for m in marks[1:]] + [len(output)]
    return [{"title": next(g for g in m.groups() if g), "out": output[m.end():end].strip("\n")}
            for m, end in zip(marks, ends)]


def read_log(home):
    path = home / "log.jsonl"
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()] if path.exists() else []


def run_script(home, name, *args, answers=""):
    first = len(read_log(home))
    env = {**os.environ, "SIM_DIR": str(home), "PATH": "{}:{}".format(home / "bin", os.environ["PATH"])}
    for key in ("AWS_REGION", "AZ", "PREFIX", "INSTANCE_TYPE", "KEY_FILE", "STATE_FILE", "PROJECT_TAG"):
        env.pop(key, None)
    done = subprocess.run(["bash", str(home / "scripts" / name), *args], cwd=home, env=env, input=answers,
                          capture_output=True, text=True, check=False)
    if done.returncode:
        raise RuntimeError("{} 실패\n{}\n{}".format(name, done.stdout, done.stderr))
    out = done.stdout.replace(str(home) + "/", "")
    return {"out": out, "sections": sections(out), "calls": read_log(home)[first:]}


@lru_cache(maxsize=1)  # 결과는 항상 같으므로 한 번만 돌린다
def simulate():
    with tempfile.TemporaryDirectory() as folder:
        home = Path(folder)
        shutil.copytree(ROOT / "scripts", home / "scripts")
        (home / "bin").mkdir()
        for tool in ("aws", "curl", "nc", "date"):
            target = home / "bin" / tool
            shutil.copy(Path(__file__).parent / "fakebin.py", target)
            target.chmod(0o755)
        return {
            "ip": PUBLIC_IP, "me": MY_IP, "empty": EMPTY,
            "create": run_script(home, "create-infra.sh"),
            "verify": run_script(home, "verify.sh", PUBLIC_IP),
            "destroy": run_script(home, "destroy-infra.sh", answers="yes\nyes\n"),
            "leftovers": run_script(home, "check-leftovers.sh"),
        }


if __name__ == "__main__":
    print(json.dumps(simulate(), ensure_ascii=False, indent=1))
