"""재생기의 장면 대본. 평가 질문 하나가 장 하나다.

질문은 'B3-1 평가항목.md', 답변은 docs/qa/평가항목-답변서.md를 따른다.
스크립트 출력과 리소스 상태는 demo/sim의 모의 실행 기록에서 가져온다.
"""

MOCK = "모의"  # scripts/ 를 가짜 aws로 돌린 기록
EXPECT = "예상"  # 가이드에 적힌 정상 결과


def step(cap, why, cmd="", out="", **view):
    """cap: 화면 제목, why: 말할 내용, view: 무대(state, hot, flow, table ...)"""
    return {"cap": cap, "why": why, "cmd": cmd, "out": out, **view}


def find(run, word):
    return next(s["out"] for s in run["sections"] if word in s["title"])


def after(run, verb):
    """그 aws 명령까지 실행한 뒤의 리소스 상태"""
    return [c for c in run["calls"] if c["verb"] == verb][-1]["state"]


def table(head, rows, on=None):
    return {"scene": "table", "head": head, "rows": rows, "on": on}


def part_one(sim):
    create, verify, destroy = sim["create"], sim["verify"], sim["destroy"]
    empty, full = sim["empty"], after(create, "run-instances")
    ip, me = sim["ip"], sim["me"]
    net = after(create, "associate-route-table")
    rules = "80   0.0.0.0/0\n22   {}/32".format(me)
    five = ("EC2", "EBS", "Elastic", "Internet", "VPCs")
    zero = "\n".join(line.strip() for line in sim["leftovers"]["out"].splitlines() if line.strip().startswith(five))
    zero = "\n".join("{:<22}{}".format(*line.rsplit(None, 1)) for line in zero.splitlines())
    return [
        {"id": "1-1", "shots": ["03-vpc-resource-map.png", "04-route-table.png"], "steps": [
            step("루트가 아닌 IAM 사용자로 시작합니다", "호출자가 b3-1-operator인지 먼저 확인합니다. 루트면 스크립트가 멈춥니다.",
                 "aws sts get-caller-identity", find(create, "호출자"), src=MOCK, state=empty, hot=["iam"], flow="api"),
            step("VPC: 격리된 내 네트워크", "10.0.0.0/16 대역을 서울 리전에 만듭니다. 아직 밖과 이어지지 않았습니다.",
                 "aws ec2 create-vpc --cidr-block 10.0.0.0/16", find(create, "1/7"), src=MOCK, state=after(create, "create-vpc"), hot=["vpc"]),
            step("Public Subnet: 10.0.1.0/24", "퍼블릭 IP 자동 할당을 켭니다. 끄면 인스턴스에 접속할 주소가 없습니다.",
                 "aws ec2 modify-subnet-attribute --map-public-ip-on-launch", find(create, "2/7"), src=MOCK, state=after(create, "modify-subnet-attribute"), hot=["subnet"]),
            step("Internet Gateway: 인터넷과 만나는 문", "만든 뒤 VPC에 붙여야(attach) 동작합니다.",
                 "aws ec2 attach-internet-gateway", find(create, "3/7"), src=MOCK, state=after(create, "attach-internet-gateway"), hot=["igw"]),
            step("Route Table: 0.0.0.0/0 → IGW", "기본 경로를 넣고 서브넷에 직접 연결합니다. 이 경로가 서브넷을 퍼블릭으로 만듭니다.",
                 "aws ec2 create-route --destination-cidr-block 0.0.0.0/0 --gateway-id igw-demo", find(create, "4/7"), src=MOCK, state=net, hot=["rt"]),
        ]},
        {"id": "1-2", "shots": ["06-ec2-running.png", "07-ssh-internal-check.png"], "steps": [
            step("EC2를 서브넷 안에 띄웁니다", "t2.micro, Ubuntu 24.04, 8GiB. 첫 부팅 때 user-data가 Nginx를 설치합니다.",
                 "aws ec2 run-instances --instance-type t2.micro --user-data file://user-data.sh", find(create, "7/7"), src=MOCK, state=full, hot=["ec2", "ebs"]),
            step("SSH로 들어갑니다", "키 파일과 허용된 내 IP, 둘 다 맞아야 접속됩니다.",
                 "ssh -i b3-1-key.pem ubuntu@" + ip, "ubuntu@ip-10-0-1-x:~$", src=EXPECT, state=full, hot=["me", "sg", "ec2"], flow="ssh"),
            step("웹 서버가 실행 중입니다", "active면 Nginx 프로세스가 살아 있습니다.",
                 "systemctl is-active nginx", "active", src=EXPECT, state=full, hot=["ec2"]),
            step("안에서 부르면 200", "서버 자체는 정상입니다. 밖에서 안 되면 네트워크를 의심하면 됩니다.",
                 "curl -I http://localhost", "HTTP/1.1 200 OK\nServer: nginx", src=EXPECT, state=full, hot=["ec2"]),
            step("안에서 바깥 인터넷도 됩니다", "나가는 패킷은 라우트 테이블을 보고 IGW로 나갑니다.",
                 "curl -I https://example.com", "HTTP/2 200", src=EXPECT, state=full, hot=["ec2", "rt", "igw"], flow="out"),
        ]},
        {"id": "1-3", "shots": ["05-security-group-inbound.png"], "steps": [
            step("인바운드 규칙은 두 줄뿐입니다", "80은 누구나, 22는 내 IP 한 개(/32)만 허용합니다.",
                 "scripts/create-infra.sh   # 5/7 Security Group", rules, src=MOCK, state=full, hot=["sg"]),
            step("80번: 누구나 통과", "웹 서비스 포트라서 0.0.0.0/0으로 엽니다.",
                 "nc -vz {} 80".format(ip), "succeeded", src=EXPECT, state=full, hot=["user", "sg"], flow="http"),
            step("22번: 내 IP는 통과", "출발지가 {}/32와 일치합니다.".format(me),
                 "nc -vz {} 22".format(ip), "succeeded", src=EXPECT, state=full, hot=["me", "sg"], flow="ssh"),
            step("22번: 다른 IP는 버려집니다", "거절 응답도 없습니다. 상대는 timeout만 봅니다.",
                 "nc -vz -w 5 {} 22   # 다른 네트워크".format(ip), "Operation timed out", src=EXPECT, state=full, hot=["user", "sg"], flow="blocked", tone="red"),
        ]},
        {"id": "1-4", "shots": ["08-external-health.png", "09-external-browser.png"], "steps": [
            step("선택한 방식은 (B) GET /health", "AWS 밖에서 부릅니다. 상태 코드와 본문을 스크립트가 판정합니다.",
                 "scripts/verify.sh " + ip, "(B) GET http://{}/health".format(ip), src=MOCK, state=full, hot=["user"], flow="http"),
            step("200과 OK가 모두 맞아야 통과", "둘 중 하나라도 다르면 FAIL입니다.",
                 "scripts/verify.sh " + ip, find(verify, "(B)"), src=MOCK, state=full, hot=["user", "ec2"], flow="reply"),
            step("(A) 첫 화면도 확인합니다", "브라우저 화면은 보조 증빙으로 함께 남깁니다.",
                 "scripts/verify.sh " + ip, find(verify, "(A)"), src=MOCK, state=full, hot=["user", "ec2"], flow="reply"),
        ]},
        {"id": "1-5", "shots": ["10-ec2-terminated.png", "11-no-volumes-eips.png", "12-vpc-deleted.png", "13-check-leftovers.png"], "steps": [
            step("EC2를 종료하고 EBS를 확인합니다", "Stop이 아니라 Terminate입니다. 루트 볼륨은 함께 지워집니다.",
                 "scripts/destroy-infra.sh", "EC2 terminate: i-demo\n" + find(destroy, "EC2 terminate") + "\nEBS 볼륨 잔여 없음", src=MOCK, state=after(destroy, "terminate-instances"), hot=["ec2", "ebs"], tone="red"),
            step("Elastic IP: 만들지 않았어도 0건", "안 만든 항목도 조회 결과 0건을 근거로 남깁니다.",
                 "aws ec2 describe-addresses", "(없음)", src=MOCK, state=after(destroy, "terminate-instances"), hot=[]),
            step("Internet Gateway: 떼고 지웁니다", "붙어 있으면 지울 수 없습니다. detach가 먼저입니다.",
                 "aws ec2 detach-internet-gateway\naws ec2 delete-internet-gateway", "", src=MOCK, state=after(destroy, "delete-internet-gateway"), hot=["igw"], tone="red"),
            step("서브넷, 라우트 테이블, VPC 순서로", "VPC 안이 비어야 VPC가 지워집니다. 만든 순서의 반대입니다.",
                 "aws ec2 delete-vpc", "", src=MOCK, state=after(destroy, "delete-vpc"), hot=["vpc"], tone="red"),
            step("남은 리소스 0건", "검사 스크립트가 모든 항목에서 0을 냈습니다.",
                 "scripts/check-leftovers.sh", zero + "\nRESULT: CLEAN", src=MOCK, state=after(destroy, "delete-key-pair"), hot=[]),
        ]},
    ]


def part_two(sim):
    full, ip = after(sim["create"], "run-instances"), sim["ip"]
    ports = [["80 HTTP", "허용", "0.0.0.0/0", "서비스 포트, 누구나 써야 함"], ["22 SSH", "허용", "내 IP/32", "운영 포트, 나만 쓰면 됨"],
             ["443 HTTPS", "미허용", "", "인증서가 아직 없음"], ["3306, 5432 DB", "미허용", "", "DB 서버가 없음"],
             ["0-65535 전체", "미허용", "", "미션 금지, 공격면이 가장 커짐"]]
    port_head = ["포트", "판단", "소스", "이유"]
    layers = [["이름", "Name=b3-1-*", "콘솔에서 바로 알아봄"], ["태그", "Project=codyssey-b3-1", "검사 스크립트가 잔여를 찾음"],
              ["상태 파일", ".b3-1-state.env", "만든 ID를 읽어 역순 삭제"], ["체크리스트", "cleanup-checklist.md", "리소스마다 근거를 기록"]]
    layer_head = ["기준", "값", "쓰임"]
    return [
        {"id": "2-1", "shots": [], "steps": [
            step("사용자의 요청이 IGW에 도착합니다", "IGW가 퍼블릭 IP를 인스턴스의 사설 IP 10.0.1.x로 1:1 변환합니다.",
                 "curl http://{}/health".format(ip), "", state=full, hot=["user", "igw"], flow="http"),
            step("Public Subnet 앞에서 SG가 검사합니다", "TCP 80, 소스 0.0.0.0/0. 허용 규칙과 맞아 통과합니다.", state=full, hot=["subnet", "sg"], flow="http"),
            step("EC2의 Nginx가 응답합니다", "/health는 200과 OK를 돌려주도록 설정했습니다.", state=full, hot=["ec2"], flow="reply"),
            step("응답은 규칙 없이 나갑니다", "SG는 Stateful이라 들어온 연결의 응답을 기억합니다. 나갈 때는 0.0.0.0/0 → igw 경로를 탑니다.", state=full, hot=["rt", "igw"], flow="out"),
        ]},
        {"id": "2-2", "shots": ["05-security-group-inbound.png"], "steps": [
            step("기준: 누가, 왜 써야 하나", "이 질문에 답이 있는 포트만 엽니다.", **table(port_head, ports)),
            step("허용한 포트는 두 개", "80은 모두에게, 22는 나에게만 필요합니다.", **table(port_head, ports, [0, 1])),
            step("답이 없는 포트는 닫습니다", "443은 HTTPS를 적용할 때만 추가합니다.", **table(port_head, ports, [2, 3, 4])),
        ]},
        {"id": "2-3", "shots": ["08-external-health.png"], "steps": [
            step("(B) /health를 골랐습니다", "사람 눈 대신 curl이 상태 코드와 본문을 판정하므로 같은 검사를 반복하기 쉽습니다.",
                 "curl -i http://{}/health".format(ip), "HTTP/1.1 200 OK\n\nOK", src=EXPECT, state=full, hot=["user", "ec2"], flow="reply"),
            step("서버: /health 응답을 고정", "user-data가 Nginx 설치부터 설정까지 첫 부팅에 끝냅니다.",
                 "scripts/user-data.sh", 'location = /health {\n  return 200 "OK\\n";\n}', state=full, hot=["ec2"]),
            step("네트워크: 길 세 가지를 확보", "SG 80 허용, 퍼블릭 IP 자동 할당, 0.0.0.0/0 → igw 경로입니다.", state=full, hot=["igw", "rt", "subnet", "sg"], flow="http"),
        ]},
        {"id": "2-4", "shots": ["13-check-leftovers.png"], "steps": [
            step("네 겹으로 추적합니다", "하나를 놓쳐도 다음 기준에서 걸립니다.", **table(layer_head, layers)),
            step("이름과 태그로 찾습니다", "볼륨까지 모든 리소스에 같은 태그를 붙였습니다.", "aws ec2 describe-tags --filters Name=value,Values=codyssey-b3-1", **table(layer_head, layers, [0, 1])),
            step("상태 파일로 지우고 체크리스트로 증명합니다", "근거가 없는 체크는 체크로 치지 않습니다.", "scripts/destroy-infra.sh", **table(layer_head, layers, [2, 3])),
        ]},
    ]


def part_three(sim):
    create = sim["create"]
    full, me = after(create, "run-instances"), sim["me"]
    no_route = {**full, "route": 0}
    open_ssh = {**full, "rules": [[80, "0.0.0.0/0"], [22, "0.0.0.0/0"]]}
    compare = [["막는 대상", "네트워크 패킷", "AWS API 호출"], ["질문", "누가 어느 포트로 접속하나", "누가 무엇을 만들고 지우나"],
               ["적용 위치", "인스턴스의 ENI", "사용자, Role"], ["이 과제", "22번은 내 IP만", "서울 리전, micro 타입만"]]
    compare_head = ["", "Security Group", "IAM"]
    method = [["1 증상", "timeout인가 refused인가", "조사 범위를 먼저 좁힘"], ["2 가설", "라우팅, SG, IP, 프로세스", "계층별로 하나씩"],
              ["3 검증", "describe-*, ss -ltnp, error.log", "명령 출력으로 참과 거짓 판정"], ["4 조치", "한 번에 하나만 변경", "무엇이 고쳤는지 남음"],
              ["5 재확인", "같은 명령을 다시 실행", "바뀐 결과가 증빙"]]
    method_head = ["단계", "하는 일", "이유"]
    return [
        {"id": "3-1", "shots": ["04-route-table.png"], "steps": [
            step("기본 라우트는 VPC 안만 압니다", "10.0.0.0/16 → local만 있으면 밖으로 가는 패킷은 갈 곳이 없습니다.", state=no_route, hot=["rt"], flow="lost", tone="red"),
            step("응답도 못 나갑니다", "퍼블릭 IP가 있어도 외부 접속과 apt가 모두 timeout 납니다.", "curl -I https://example.com", "Connection timed out", src=EXPECT, state=no_route, hot=["ec2", "rt"], flow="lost", tone="red"),
            step("0.0.0.0/0 → IGW가 기본 출구입니다", "VPC 밖은 전부 IGW로 보냅니다. 이름과 상관없이 이 경로가 퍼블릭 서브넷을 만듭니다.", state=full, hot=["rt", "igw"], flow="out"),
        ]},
        {"id": "3-2", "shots": ["01-iam-user-policy.png"], "steps": [
            step("SG는 패킷, IAM은 API 호출", "막는 대상이 다르므로 서로를 대신할 수 없습니다.", **table(compare_head, compare)),
            step("SG: 서버로 들어오는 길목", "연결할 포트와 출발지를 봅니다.", state=full, hot=["sg"], flow="http"),
            step("IAM: AWS를 조작하는 길목", "NAT, ELB, RDS, S3는 명시적으로 거부했습니다.", "aws rds describe-db-instances", "AccessDenied", src=EXPECT, state=full, hot=["iam"], flow="api"),
            step("최소 권한은 피해 범위를 줄입니다", "키가 새도 서울 리전의 micro 인스턴스와 네트워크로 한정됩니다.", **table(compare_head, compare, [3])),
        ]},
        {"id": "3-3", "shots": ["05-security-group-inbound.png"], "steps": [
            step("22번을 모두에게 열면", "전 세계 스캐너가 비밀번호와 취약점을 시도합니다. SSH는 서버 장악, DB는 데이터 유출로 이어집니다.", state=open_ssh, hot=["user", "sg", "ec2"], flow="attack", tone="red"),
            step("SSH 대안: 내 IP/32와 키 인증", "{}/32만 허용합니다. SSM Session Manager를 쓰면 22번을 아예 닫을 수 있습니다.".format(me), state=full, hot=["me", "sg"], flow="ssh"),
            step("DB 대안: 프라이빗 서브넷", "소스를 IP 대신 웹 서버의 SG로 지정합니다.", **table(["대상", "열어 두면", "대안"], [["SSH 22", "서버 장악", "내 IP/32, 키 인증, Session Manager"], ["DB 3306, 5432", "데이터 유출", "프라이빗 서브넷, 웹 서버 SG만 허용"]], [1])),
        ]},
        {"id": "3-4", "shots": [], "doc": "docs/troubleshooting.md", "steps": [
            step("검증 없이 고치면 원인을 모릅니다", "증상만 사라지면 같은 문제가 다시 옵니다. 그래서 순서를 지켰습니다.", **table(method_head, method)),
            step("증상으로 범위를 좁힙니다", "timed out은 패킷이 버려진 것, refused는 서버까지 갔지만 프로세스가 없는 것입니다.", **table(method_head, method, [0, 1])),
            step("출력으로 판정하고 다시 확인합니다", "같은 명령의 전후 결과를 보고서에 남깁니다.", **table(method_head, method, [2, 3, 4])),
        ]},
    ]


def part_four(sim):
    full, me, ip = after(sim["create"], "run-instances"), sim["me"], sim["ip"]
    lines = "0.0.0.0/0  igw-demo\n10.0.0.0/16  local"
    iam = [["1", "거부된 액션 확인", "sts decode-authorization-message"], ["2", "기록에서 찾기", "CloudTrail errorCode=AccessDenied"],
           ["3", "그 액션 하나만 추가", "리전, 타입 조건을 함께"], ["4", "다시 시도", "정책 버전으로 되돌리기 가능"]]
    iam_head = ["순서", "할 일", "방법"]
    bill = [["1", "NAT Gateway, ELB", "켜 두기만 해도 시간당 과금"], ["2", "다른 리전의 EC2", "콘솔은 리전별이라 안 보임"], ["3", "EBS, 스냅샷", "Stop 해도 과금"],
            ["4", "퍼블릭 IPv4, 남은 EIP", "시간당 과금"], ["5", "micro가 아닌 타입", "프리 티어 아님"]]
    bill_head = ["의심 순서", "리소스", "이유"]
    return [
        {"id": "4-1", "shots": [], "steps": [
            step("먼저 증상을 나눕니다", "timeout이면 1~3번 네트워크, refused나 404면 4번 서버부터 봅니다.", "curl http://{}/health".format(ip), "Connection timed out", src=EXPECT, state=full, hot=["user"], flow="http"),
            step("1. 라우팅", "0.0.0.0/0 → igw 경로와 IGW attach 상태를 봅니다.", "aws ec2 describe-route-tables", lines, src=EXPECT, state=full, hot=["igw", "rt"]),
            step("2. Security Group", "80 규칙이 있는지, 22의 소스가 지금 내 IP와 같은지 봅니다.", "aws ec2 describe-security-groups", "80  0.0.0.0/0\n22  {}/32".format(me), src=EXPECT, state=full, hot=["sg"]),
            step("3. 퍼블릭 IP와 DNS", "인스턴스를 껐다 켜면 IP가 바뀝니다. 접속 주소와 같은지 봅니다.", "aws ec2 describe-instances --query ...PublicIpAddress", ip, src=EXPECT, state=full, hot=["subnet", "ec2"]),
            step("4. 서버 프로세스와 로그", "Nginx가 80에서 듣는지 보고 error.log를 읽습니다.", "sudo ss -ltnp | grep :80", "LISTEN 0.0.0.0:80 nginx", src=EXPECT, state=full, hot=["ec2"]),
        ]},
        {"id": "4-2", "shots": ["01-iam-user-policy.png"], "steps": [
            step("권한을 넓히지 않습니다", "거부된 액션 하나만 찾아 그것만 추가합니다.", "aws ec2 ...", "UnauthorizedOperation", src=EXPECT, tone="red", state=full, hot=["iam"], flow="api"),
            step("무엇이 막혔는지 읽습니다", "인코딩된 메시지를 풀면 액션, 리소스, 막힌 조건이 나옵니다.", "aws sts decode-authorization-message", **table(iam_head, iam, [0, 1])),
            step("하나만, 조건을 붙여 추가합니다", "AdministratorAccess로 우회하지 않습니다.", **table(iam_head, iam, [2, 3])),
        ]},
        {"id": "4-3", "shots": [], "steps": [
            step("병목: 들어오는 주소가 하나", "사용자는 EC2 한 대의 퍼블릭 IP로 옵니다. 두 대를 만들어도 나눌 방법이 없고 AZ도 하나입니다.", state=full, hot=["ec2"], flow="http", tone="red"),
            step("ALB가 요청을 나눕니다", "주소는 하나로 두고 AZ 두 곳의 서버로 보냅니다. /health는 헬스체크로 다시 씁니다.", scene="scale", hot=["alb"], flow="split"),
            step("서버는 프라이빗 서브넷으로", "SG 80의 소스를 ALB의 SG로 좁힙니다. 밖으로 나갈 때는 NAT를 씁니다.", scene="scale", hot=["web1", "web2", "nat"], flow="split"),
            step("비용과 권한도 바뀝니다", "ALB와 NAT는 시간당 과금되고 지금 IAM 정책은 둘 다 거부합니다. 정책부터 고쳐야 합니다.", scene="scale", hot=["alb", "nat"], flow="", tone="time"),
        ]},
        {"id": "4-4", "shots": ["14-billing.png"], "steps": [
            step("서비스별, 리전별로 쪼갭니다", "Billing의 Bills와 Cost Explorer에서 무엇이 과금되는지 먼저 확인합니다.", **table(bill_head, bill)),
            step("시간당 과금부터 의심합니다", "NAT, ELB, 그리고 안 보이는 다른 리전입니다.", "scripts/check-leftovers.sh --all-regions", **table(bill_head, bill, [0, 1])),
            step("태그로 확인하고 역순으로 지웁니다", "다음 날 비용이 멈췄는지 다시 봅니다. Budgets 알림으로 재발을 막습니다.", "scripts/destroy-infra.sh", **table(bill_head, bill, [2, 3, 4])),
        ]},
    ]


TITLES = ("구성 확인", "내 구성 설명", "원리 설명", "상황 대처")


def build(sim):
    return [{"name": "항목 {}".format(i + 1), "title": title, "chapters": part(sim)}
            for i, (title, part) in enumerate(zip(TITLES, (part_one, part_two, part_three, part_four)))]
