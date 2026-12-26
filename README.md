# codyssey-b3-1 — 내가 만든 웹사이트를 인터넷에 올려 누구나 쓰게 하기

AWS 서울 리전(ap-northeast-2)에 VPC → Public Subnet → Internet Gateway → EC2(Nginx) 구성을 직접 구축하고,
보안 그룹·IAM 최소권한을 적용해 외부에서 접속 가능한 웹 서비스를 완성한 미션 제출물입니다.

> `<...>` 로 표시된 곳을 실제 값으로 채우고, 이 안내 블록은 제출 전에 삭제한다.

## 1. 제출물 목록

| # | 결과물 | 경로 |
|---|---|---|
| 1 | 아키텍처 다이어그램 | [`docs/architecture.png`](docs/architecture.png) (대화형: [`docs/architecture.html`](docs/architecture.html), 해설: [`docs/architecture.md`](docs/architecture.md)) |
| 2 | 외부 접속 증빙 | 아래 §3 + [`docs/screenshots/`](docs/screenshots/) |
| 3 | 트러블슈팅 보고서 | [`docs/troubleshooting.md`](docs/troubleshooting.md) |
| 4 | 리소스 정리 체크리스트 | [`docs/cleanup-checklist.md`](docs/cleanup-checklist.md) |

수행 과정 문서: [`docs/guide/00-수행-가이드.md`](docs/guide/00-수행-가이드.md) · 학습 Q&A: [`docs/qa/문제와-답변.md`](docs/qa/문제와-답변.md) · 평가항목 답변서: [`docs/qa/평가항목-답변서.md`](docs/qa/평가항목-답변서.md)

### 시연 자료

| 자료 | 여는 법 |
|---|---|
| 평가 시연 재생기 | [웹에서 보기](https://newids.github.io/codyssey-b3-1/) 또는 [`demo/player/index.html`](demo/player/index.html)을 브라우저로 연다. 평가 질문 17개를 하나씩 재생한다. Space 재생/멈춤, ← → 단계 이동, Enter 다음 질문, N 나레이션, M 음악·효과음 |
| 평가 답변 영상 | [웹에서 보기](https://newids.github.io/codyssey-b3-1/demo/evaluation/) 또는 [`demo/evaluation/index.html`](demo/evaluation/index.html)을 브라우저로 연다. 평가 질문 17개를 하나씩 보여 주고 답한다. 약 7분 20초. Space 재생/멈춤, ← → 질문 이동, M 소리 끄기. 주소 끝에 `#3-2` 를 붙이면 그 질문부터 시작 |
| 가이드 영상 | [웹에서 보기](https://newids.github.io/codyssey-b3-1/demo/video/) 또는 [`demo/video/index.html`](demo/video/index.html)을 브라우저로 연다. 준비부터 정리까지 약 2분 30초. Space 재생/멈춤, ← → 장면 이동, M 소리 끄기 |
| 영상 파일 | [`evaluation.mp4`](https://newids.github.io/codyssey-b3-1/demo/evaluation/evaluation.mp4), [`walkthrough.mp4`](https://newids.github.io/codyssey-b3-1/demo/video/walkthrough.mp4) |

- 세 자료의 실행 결과는 **실제 AWS 실행이 아니다**. `scripts/` 를 가짜 `aws` 로 돌린 모의 실행이거나 가이드의 예상 출력이며, 화면에 그렇게 표시된다. 실제 근거는 §3 과 `docs/screenshots/` 이다.
- 재생기의 "실제 증빙" 칸은 `docs/screenshots/` 에 정해진 이름의 파일이 생기면 자동으로 보여 준다.
- `evaluation.mp4` 와 `walkthrough.mp4` 는 저장소에 넣지 않는다. `main` 에 푸시하면 GitHub Actions(`.github/workflows/pages.yml`)가 녹화해 GitHub Pages 에 배포하고, 영상 내용이 그대로면 전에 녹화한 파일을 쓴다.
- 다시 만들기: `python3 demo/player/build_player.py`, `python3 demo/video/build_video.py`, `python3 demo/evaluation/build_evaluation.py`. 영상 파일은 `python3 demo/video/record_video.py`, `python3 demo/evaluation/record_evaluation.py` (Playwright, numpy, ffmpeg 필요, `--audio` 를 붙이면 소리만 교체).
- 나레이션은 공개 모델 [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)(OpenRAIL-M)으로 만든 **AI 음성**이다. 배경 음악과 효과음은 외부 음원 없이 `demo/sound/synth.py` 로 합성했다. 브라우저가 자동 재생을 막으면 재생 버튼을 한 번 누른다.
- 직접 설명하면서 시연할 때는 재생기의 "나레이션"을 끄고 "질문마다 멈춤"을 켠다.
- 모션 그래픽의 장면 연출은 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)(Apache-2.0)의 레시피 8개를 참고해 새로 구현했다: typewriter-moves(소개), element-body-moves(권한), graze-face-tour(둘러보기), integration-hub-map(연결), glass-pill-dictation-typing(확인), list-stack-press(정리), word-relay-filmstrip(요약), vertical-word-roll-blur-cycle(끝). 평가 답변 영상도 같은 레시피 8개를 다른 장면으로 썼다: typewriter-moves(소개), list-stack-press(1-1), glass-pill-dictation-typing(1-2), element-body-moves(1-4), graze-face-tour(2-1), integration-hub-map(2-3), word-relay-filmstrip(2-4), vertical-word-roll-blur-cycle(마무리).

## 2. 구성 요약

| 항목 | 값 |
|---|---|
| 리전 / AZ | ap-northeast-2 / ap-northeast-2a |
| VPC | `<vpc-xxxxxxxx>` 10.0.0.0/16 |
| Public Subnet | `<subnet-xxxxxxxx>` 10.0.1.0/24, 퍼블릭 IP 자동할당 ON |
| Internet Gateway | `<igw-xxxxxxxx>` (VPC attach) |
| Route Table | `<rtb-xxxxxxxx>`: 10.0.0.0/16 → local, 0.0.0.0/0 → igw |
| Security Group | `<sg-xxxxxxxx>`: 80 ← 0.0.0.0/0, 22 ← `<내IP>/32` (전체 포트 개방 규칙 없음) |
| EC2 | `<i-xxxxxxxx>` t2.micro, Ubuntu 24.04 LTS, EBS gp3 8 GiB |
| 웹 서버 | Nginx (`/` → index.html, `/health` → `200 "OK"`) |
| IAM | 사용자 `b3-1-operator` + 정책 [`B3-1-MinimalEC2VPC`](docs/guide/01-iam-policy-minimal.json), AdministratorAccess 없음, 루트 미사용 |

## 3. 외부 접속 검증

- **선택한 방식: `<A 또는 B>`**
  - (A) 브라우저 `http://<퍼블릭IP>/`
  - (B) `GET http://<퍼블릭IP>/health` → `200 OK`, 본문 `OK`
- **접속 정보**: `http://<퍼블릭IP>/` , `http://<퍼블릭IP>/health`
- **검증 일시**: `<YYYY-MM-DD HH:MM KST>` (현재는 리소스 정리 완료로 접속 불가)
- **선택 이유**: `/health` 는 상태코드(200)와 고정 본문(`OK`)을 `curl` 로 기계적으로 판정할 수 있어 재현·자동화가 쉽다.
- **이를 위해 구성한 것**
  1. `scripts/user-data.sh`: Nginx 설치, `location = /health { return 200 "OK\n"; }`, Ubuntu 기본 사이트 제거
  2. 네트워크: SG 80 ← `0.0.0.0/0`, 서브넷 퍼블릭 IP 자동할당 ON, 라우트 `0.0.0.0/0 → igw`
  3. `scripts/verify.sh <IP>`: AWS 밖에서 `/health` 의 200 + `OK` 를 판정하고 결과를 `docs/screenshots/verify-*.txt` 로 저장

```
$ curl -i http://<퍼블릭IP>/health
HTTP/1.1 200 OK
Server: nginx/<버전>
Content-Type: text/plain
...

OK
```

| 증빙 | 파일 |
|---|---|
| 외부 `curl /health` 결과 (B) | ![health](docs/screenshots/08-external-health.png) |
| 브라우저 접속 화면 (A) | ![browser](docs/screenshots/09-external-browser.png) |
| 인스턴스 내부 검증 (`curl localhost`, `curl example.com`, nginx 상태) | ![internal](docs/screenshots/07-ssh-internal-check.png) |

## 4. 요구사항 충족 근거

| 요구사항 | 근거 |
|---|---|
| 네트워크 구성 (VPC/Subnet/IGW/Route) | `docs/screenshots/03-vpc-resource-map.png`, `04-route-table.png` |
| 컴퓨트·웹 서버 (SSH, nginx, curl localhost 200) | `07-ssh-internal-check.png` |
| 보안 그룹 (80 any, 22 내 IP, 전체 포트 없음) | `05-security-group-inbound.png` |
| IAM 최소권한 (사용자 1개, Admin 없음) | `01-iam-user-policy.png`, `02-caller-identity.png` |
| 외부 접속 검증 | §3 |
| 리소스 정리 | `docs/cleanup-checklist.md`, `10~14-*.png` |

### 보안 그룹 최소화 기준 (허용/미허용)

| 포트 | 허용 | 소스 | 이유 |
|---|---|---|---|
| 80 HTTP | ✅ | `0.0.0.0/0` | 서비스 포트, 누구나 접속 |
| 22 SSH | ✅ | `<내IP>/32` | 운영 포트, 본인만 |
| 443 HTTPS | ❌ | — | 인증서 없음 (HTTPS 보너스 시에만 추가) |
| DB(3306/5432 등) | ❌ | — | DB 없음. 있어도 외부 공개 금지 |
| 전체 포트 0-65535 | ❌ | — | 미션 금지 |

## 5. 리소스 추적 기준

- 이름: 모든 리소스 `Name=b3-1-*` / 태그: `Project=codyssey-b3-1` (볼륨 포함)
- 생성 ID 는 `.b3-1-state.env` 에 기록하고 `destroy-infra.sh` 가 역순 삭제
- 정리 결과는 [`docs/cleanup-checklist.md`](docs/cleanup-checklist.md) 에 근거와 함께 기록, `scripts/check-leftovers.sh` 로 태그 잔여 0 확인

## 6. 보너스 (수행한 경우만 남김)

### 보너스 2 — Docker
| 항목 | 값 |
|---|---|
| 컨테이너 이미지 | `<nginx:1.27-alpine 또는 사용한 이미지>` |
| 실행 방식 | `docker run -d --name web --restart unless-stopped -p 80:80 ... <이미지>` |
| 포트 매핑 | 호스트 80 → 컨테이너 80 |
| 검증 | ![docker ps](docs/screenshots/15-docker-ps.png) ![external](docs/screenshots/16-docker-external.png) |

### 보너스 1 — HTTPS
| 항목 | 값 |
|---|---|
| 도메인 | `<xxx.duckdns.org>` |
| 인증서 | Let's Encrypt (certbot --nginx), 자동 갱신 dry-run 성공 |
| SG 추가 | 443 ← 0.0.0.0/0 |
| 검증 | ![https](docs/screenshots/17-https-browser.png) |

## 7. 재현 방법 (CLI)

```bash
aws configure                      # IAM 사용자 자격증명, region ap-northeast-2
scripts/create-infra.sh            # VPC~EC2 생성, 상태를 .b3-1-state.env 에 저장
scripts/verify.sh <퍼블릭IP>        # 외부 접속 검증, 결과를 docs/screenshots/verify-*.txt 로 저장
scripts/destroy-infra.sh           # 역순 삭제
scripts/check-leftovers.sh         # 잔여 리소스 0 확인
```
