#!/usr/bin/env python3
"""scripts/*.sh를 AWS 없이 돌려 보기 위한 가짜 aws, curl, nc, date.

run.py가 이 파일을 각 명령 이름으로 임시 폴더에 연결하고 PATH 맨 앞에 둔다.
실제 네트워크나 AWS 에는 접속하지 않는다. ID와 IP는 문서용 예시 값이다.
"""

import json
import os
import re
import sys
from pathlib import Path

HOME = Path(os.environ["SIM_DIR"])
STATE, LOG, CLOCK = HOME / "state.json", HOME / "log.jsonl", HOME / "clock"
PUBLIC_IP, MY_IP = "203.0.113.10", "198.51.100.7"  # RFC 5737 문서용 대역
IDS = {"vpc": "vpc-demo", "subnet": "subnet-demo", "igw": "igw-demo", "rt": "rtb-demo", "sg": "sg-demo",
       "ec2": "i-demo", "ebs": "vol-demo"}
EMPTY = {"vpc": 0, "subnet": 0, "autoip": 0, "igw": 0, "attached": 0, "rt": 0, "route": 0, "assoc": 0, "sg": 0,
         "rules": [], "key": 0, "ec2": 0, "ebs": 0}


class AwsError(Exception):
    pass


def load():
    return json.loads(STATE.read_text()) if STATE.exists() else EMPTY


def need(ok, message):
    if not ok:
        raise AwsError(message)


def option(args, name):
    return args[args.index(name) + 1] if name in args else ""


def mutate(verb, args, s):
    """상태를 바꾸는 명령. (새 상태, 출력)을 돌려준다. 실제 AWS 처럼 남은 의존 리소스가 있으면 거부한다."""
    busy = "DependencyViolation"
    if verb == "create-vpc":
        return {**s, "vpc": 1}, IDS["vpc"]
    if verb == "modify-vpc-attribute":
        return s, ""
    if verb == "create-subnet":
        need(s["vpc"], "InvalidVpcID.NotFound")
        return {**s, "subnet": 1}, IDS["subnet"]
    if verb == "modify-subnet-attribute":
        return {**s, "autoip": 1}, ""
    if verb == "create-internet-gateway":
        return {**s, "igw": 1}, IDS["igw"]
    if verb == "attach-internet-gateway":
        need(s["vpc"] and s["igw"], "InvalidInternetGatewayID.NotFound")
        return {**s, "attached": 1}, ""
    if verb == "create-route-table":
        need(s["vpc"], "InvalidVpcID.NotFound")
        return {**s, "rt": 1}, IDS["rt"]
    if verb == "create-route":
        need(s["attached"], "InvalidGatewayID.NotFound")
        return {**s, "route": 1}, "True"
    if verb == "associate-route-table":
        need(s["rt"] and s["subnet"], "InvalidSubnetID.NotFound")
        return {**s, "assoc": 1}, "rtbassoc-demo"
    if verb == "create-security-group":
        need(s["vpc"], "InvalidVpcID.NotFound")
        return {**s, "sg": 1}, IDS["sg"]
    if verb == "authorize-security-group-ingress":
        return {**s, "rules": [*s["rules"], [int(option(args, "--port")), option(args, "--cidr")]]}, "True"
    if verb == "create-key-pair":
        return {**s, "key": 1}, "(모의 키: 실제 키가 아님)"
    if verb == "run-instances":
        need(s["subnet"] and s["sg"], "InvalidSubnetID.NotFound")
        return {**s, "ec2": 1, "ebs": 1}, IDS["ec2"]
    if verb == "terminate-instances":
        return {**s, "ec2": 0, "ebs": 0}, "shutting-down"  # DeleteOnTermination=true
    if verb == "delete-security-group":
        need(not s["ec2"], busy)
        return {**s, "sg": 0, "rules": []}, ""
    if verb == "detach-internet-gateway":
        need(not s["ec2"], busy)
        return {**s, "attached": 0, "route": 0}, ""
    if verb == "delete-internet-gateway":
        need(not s["attached"], busy)
        return {**s, "igw": 0}, ""
    if verb == "delete-subnet":
        need(not s["ec2"], busy)
        return {**s, "subnet": 0, "autoip": 0, "assoc": 0}, ""
    if verb == "delete-route-table":
        need(not s["assoc"], busy)
        return {**s, "rt": 0}, ""
    if verb == "delete-vpc":
        need(not (s["subnet"] or s["attached"] or s["rt"] or s["sg"]), busy)
        return {**s, "vpc": 0}, ""
    if verb == "delete-key-pair":
        return {**s, "key": 0}, ""
    return None


def describe(service, verb, args, s):
    """조회 명령의 --output text 결과."""
    if service == "sts":
        return "arn:aws:iam::<계정ID>:user/b3-1-operator"
    if service == "ssm":
        return "ami-demo"
    if verb == "describe-instances":
        if "PublicIpAddress" in option(args, "--query"):
            return PUBLIC_IP
        return IDS["ec2"] if s["ec2"] else ""
    if verb == "describe-tags":
        keys = ("vpc", "subnet", "igw", "rt", "sg", "ebs")
        return "\t".join([IDS[k] for k in keys if s[k]] + (["key-demo"] if s["key"] else []))
    if verb == "describe-volumes":
        attached_only = "Name=status,Values=available" in args
        return IDS["ebs"] if s["ebs"] and not attached_only else ""
    found = {"describe-internet-gateways": "igw", "describe-vpcs": "vpc"}.get(verb)
    if found:
        return IDS[found] if s[found] else ""
    if verb == "describe-key-pairs":
        return "b3-1-key" if s["key"] else ""
    if verb in ("describe-addresses", "describe-nat-gateways", "describe-snapshots", "describe-load-balancers",
                "describe-db-instances", "wait"):
        return ""
    raise AwsError("모의 aws가 모르는 명령: {} {}".format(service, verb))


def aws(args):
    service, verb, before = args[0], args[1], load()
    try:
        changed = mutate(verb, args, before)
        after, out = changed if changed else (before, describe(service, verb, args, before))
    except AwsError as error:
        print("An error occurred ({}) when calling {}".format(error, verb), file=sys.stderr)
        return 254
    if changed:
        STATE.write_text(json.dumps(after))
        with LOG.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps({"verb": verb, "args": args, "state": after}, ensure_ascii=False) + "\n")
    if out:
        print(out)
    return 0


def health_reply():
    """user-data.sh의 Nginx 설정에 적힌 상태 코드와 본문을 그대로 읽는다."""
    script = (HOME / "scripts" / "user-data.sh").read_text(encoding="utf-8")
    code, body = re.search(r'location = /health \{.*?return (\d+) "(.*?)\\n";', script, re.S).groups()
    return code, body


def curl(args):
    url = next(a for a in args if a.startswith("http"))
    if "checkip" in url:
        print(MY_IP)
        return 0
    code, body = health_reply()
    if "-I" in args:
        print("HTTP/1.1 200 OK\nServer: nginx\nContent-Type: text/html")
    elif url.endswith("/health"):
        print(body)
        print("__HTTP_CODE__:" + code)
    else:
        print("200", end="")
    return 0


def date(args):
    """부를 때마다 7초씩 흐르는 시계. 녹화 결과가 항상 같게 한다."""
    if "-u" in args:
        print("(모의 실행)")
        return 0
    if any("%Y" in a for a in args):
        print("demo")
        return 0
    tick = int(CLOCK.read_text()) if CLOCK.exists() else 0
    CLOCK.write_text(str(tick + 1))
    print("10:{:02d}:{:02d}".format(tick * 7 // 60, tick * 7 % 60))
    return 0


if __name__ == "__main__":
    tool = {"aws": aws, "curl": curl, "date": date, "nc": lambda args: 0}[Path(sys.argv[0]).name]
    sys.exit(tool(sys.argv[1:]))
