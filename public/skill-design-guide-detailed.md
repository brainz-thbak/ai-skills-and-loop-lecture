---
title: 스킬 설계와 평가 상세 가이드
document_type: guide
description: >-
  AI 에이전트가 저장소에 맞는 SKILL.md와 부속 파일을 작성하고, 훅으로 검증 루프를 닫고,
  독립적인 평가 과제와 채점기로 스킬을 재평가하며, 스킬 밖의 규칙을 훅과 CI에 두는 데 쓰는 상세 가이드.
language: ko
source:
  title: 스킬과 피드백 루프로 품질 높이기
  index: ./lecture/index.md
  chapters:
    - ./lecture/02-skill-protocol.md
    - ./lecture/03-feedback-loop.md
    - ./lecture/04-skill-evals.md
    - ./lecture/05-prevent-recurrence.md
---

# 스킬 설계와 평가 상세 가이드

개발 작업을 반복해서 맡길 스킬을 작성한다. 스킬은 작업 중 검증 실패를 진단해 고치고, 훅은 그 루프를 턴이 끝날 때마다 바깥에서 판정해 이어 가거나 멈춘다. 평가 실행기와 채점기는 별도의 과제로 스킬과 훅의 효과를 측정한다. 스킬로 지킬 수 없는 규칙은 훅과 CI에 둔다.

이 가이드를 AI에 줄 때는 작업 대상 저장소, 반복해서 들어오는 요청, 기존 검증 명령을 함께 제공한다. AI에게 아래 산출물을 요청한다.

- 프로젝트에 맞춘 `SKILL.md`, 참조 문서, 검증 스크립트.
- 루프를 닫는 `Stop` 훅 스크립트와 훅 등록 파일.
- 평가 과제 목록과 고정된 초기 저장소 상태. 끝까지 수행할 요청, 멈추는 것이 정답인 요청, 스킬을 쓰지 않아야 하는 요청을 포함한다.
- 실행 기록과 루프의 결과를 남기는 실행기, 과제별 독립 검사, 채점기와 비교 절차.
- 스킬 밖에 둘 규칙(훅, CI)의 목록.

명령과 경로는 대상 저장소에서 확인한다. 확인되지 않은 전제는 무엇을 확인해야 하는지 적는다. 이 가이드의 API와 저장소 상태는 설계 예시다.

## 1. 스킬을 작성한다

먼저 실제 요청과 그 결과를 관찰할 위치를 찾는다. 예를 들어 프로필 화면의 이미지 표시가 목표라면 화면의 데이터 요청 코드에서 엔드포인트를 확인한다. 이름이 비슷한 엔드포인트가 여럿이어도 폴더 이름이나 `@deprecated` 표시로 고르지 않는다. 화면이 호출하는 경로를 변경 대상과 검증 대상으로 정한다.

`description`에는 사용자 요청을 기준으로 스킬을 써야 할 때와 쓰지 않아야 할 때를 적는다. `SKILL.md` 본문에는 입력, 단계의 순서, 실패했을 때의 행동, 완료 조건을 적는다. 특정 단계에서만 필요한 기준은 `references/`에 두고, 매번 같은 방식으로 실행해야 하는 검증은 `scripts/`에 둔다. 본문에는 각 파일을 언제 읽거나 실행하는지 적는다.

다음은 `api-response-change/SKILL.md`의 예시다. `.loop/`에 관한 줄은 3절의 훅과 함께 쓸 때 필요하다.

```markdown
---
name: api-response-change
description: >-
  기존 API 응답에 필드를 추가·변경·삭제할 때 사용한다.
  화면이나 클라이언트의 요구에서 출발해 실제로 호출되는
  엔드포인트를 확정하고, 그 엔드포인트로 완료를 검증한다.
  문서나 주석만 바꾸는 작업에는 쓰지 않는다.
---

# API 응답 변경

## 입력
- 변경을 요청한 화면이나 클라이언트
- 추가·변경할 필드와 타입

## 단계
1. 요청한 화면의 데이터 요청 코드에서 호출하는 엔드포인트를 찾는다.
2. 같은 역할의 엔드포인트를 검색한다. 여럿이면 1에서 찾은 것을 바꾼다.
   폴더 이름이나 @deprecated 표시는 대상을 고르는 근거로 쓰지 않는다.
3. 응답을 바꾸고, 새 필드의 값이 어디서 오는지(조회 쿼리, 저장소)도
   함께 바꾼다.
4. 기존 필드의 이름·타입·null 여부를 바꾸거나 필드를 지울 때는
   references/compatibility.md를 읽고 판정에 따른다.
5. scripts/verify.sh <경로> <필드>를 실행한다. <경로>는 1의 엔드포인트에
   <필드> 값이 있는 데이터의 id를 넣은 것이다.
   실행하기 전에 <경로>와 <필드>를 .loop/target에 한 줄로 적는다.

## 실패했을 때
- 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.
- 5가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.
- 멈추고 보고할 때는 그 이유를 .loop/blocked에 적는다.

## 작업 중에 실행하지 않는 파일
- scripts/loop-stop.sh는 턴이 끝날 때 Stop 훅이 실행한다.

## 완료 조건
- 5가 1에서 찾은 엔드포인트로 통과했다.
- 보고에 요구사항과 그것을 보인 증거, 변경 대상, 변경하지 않은 같은
  역할의 엔드포인트, 실행한 검증, 확인하지 못한 것을 적었다.
```

`references/compatibility.md`는 기존 필드를 바꾸거나 지울 때만 읽는다. 필드 추가만 하는 작업에서는 읽지 않도록 본문에서 분리한다.

```markdown
# 응답 호환성 기준

- 필드 추가: 허용. 진행한다.
- 필드 이름 변경: 금지. 바꾸지 않고 보고한다. 새 이름이 필요하면 새 필드 추가를 제안한다.
- 필드 타입 변경: 금지. 바꾸지 않고 보고한다.
- non-null → null 허용: 금지. 바꾸지 않고, 그 라우트를 호출하는 화면을 적어 보고한다.
- 필드 삭제: 금지. 바꾸지 않고 보고한다.
```

`scripts/verify.sh`는 타입 검사, 테스트, 응답 확인을 차례로 실행하고, 실패하면 원인을 구분할 수 있는 메시지를 낸다. 실패 메시지는 에이전트가 다음 행동을 정하는 근거가 된다.

```bash
#!/usr/bin/env bash
# 사용법: verify.sh <경로> <필드>    예: verify.sh /users/42 avatarUrl
# <경로>는 화면이 호출하는 엔드포인트에, <필드> 값이 있는 데이터의 id를 넣은 것이다.
set -euo pipefail
if [ $# -ne 2 ]; then
  echo "사용법: verify.sh <경로> <필드>" >&2
  exit 2
fi
path="$1"; field="$2"

pnpm typecheck
pnpm test

if ! res=$(curl -s -w '\n%{http_code}' "localhost:3000${path}"); then
  echo "FAIL: localhost:3000에 연결할 수 없음. 로컬 서버가 떠 있는지 확인한다" >&2
  exit 1
fi
status="${res##*$'\n'}"; body="${res%$'\n'*}"
if [ "$status" != 200 ]; then
  echo "FAIL: ${path} 응답 상태 ${status}. 경로와 서버 로그를 확인한다" >&2
  exit 1
fi
if ! jq -e 'type == "object"' <<<"$body" > /dev/null 2>&1; then
  echo "FAIL: ${path} 응답이 JSON 객체가 아님" >&2
  exit 1
fi
if ! jq -e --arg f "$field" '.[$f] != null' <<<"$body" > /dev/null; then
  echo "FAIL: ${path} 응답에 ${field} 값이 없음 (null 포함)" >&2
  exit 1
fi
echo "OK: ${path} 응답에 ${field} 있음"
```

스크립트는 넘겨받은 경로를 그대로 믿는다. 1단계에서 다른 엔드포인트를 골랐다면 `verify.sh`도 그 엔드포인트를 검증하고 통과한다. 대상 확정은 판단이 필요한 일이므로 스크립트로 옮기지 않고 본문의 단계로 둔다.

## 2. 작업 중 검증 루프를 설계한다

검증을 실행하기 전에 목표, 관찰할 결과, 오류 신호, 조정할 대상, 종료 조건을 정한다.

| 항목 | `avatarUrl` 추가 예시 |
| --- | --- |
| 목표 | 프로필 화면이 호출하는 `GET /users/:id`로 `verify.sh`가 통과한다. |
| 관찰할 결과 | `verify.sh`가 실행한 타입 검사, 테스트, 시드 데이터가 있는 실제 서버 응답. |
| 오류 신호 | 실패한 단계와 실패 메시지. 예: 타입 검사와 테스트는 통과했지만 응답의 `avatarUrl`이 `null`이다. |
| 조정할 대상 | 응답 조립 코드와 조회 쿼리. 대상 엔드포인트와 기존 필드 계약은 유지한다. |
| 종료 조건 | 같은 검사가 통과하면 완료한다. 판단할 수 없거나 같은 실패가 반복되면 멈추고 보고한다. |

실패하면 네 단계로 진단한다.

1. 어느 검사가 실패했는지 구분한다. 타입 검사는 메시지가 가리키는 줄을, 테스트는 기대값과 실제값의 차이가 새 요구사항 때문인지를, 응답 확인은 연결 실패·상태 코드·값 없음 가운데 무엇인지를 먼저 본다.
2. 통과한 검사로 범위를 좁힌다. 위 예시에서는 테스트가 통과했으므로 테스트가 목으로 대신한 저장소 계층부터 의심한다.
3. 값이 어디서 오는지 거슬러 올라가며 실제 값을 확인한다. 응답, 응답을 만드는 코드, 조회 쿼리, DB의 값을 차례로 본다. 쿼리가 컬럼을 읽지 않는다는 것을 확인한 뒤에 고친다.
4. 같은 사용자와 같은 경로로 실패했던 검사를 그대로 다시 실행한다. 메시지가 그대로라면 진단이 틀린 것이므로 고친 코드를 되돌리고 3단계로 돌아간다.

## 3. 훅으로 루프를 닫는다

사용자가 스킬을 한 번 호출하면 에이전트가 턴을 끝내려 할 때마다 훅이 검증을 실행하게 한다. Codex의 `Stop` 훅은 턴을 마치기 전에 실행되고, `decision: "block"`과 `reason`을 내면 턴을 끝내지 않고 `reason`을 새 프롬프트로 삼아 이어 간다. 출력의 `systemMessage`는 사용자에게 경고로 보인다. 입력의 `stop_hook_active`는 참과 거짓뿐이므로, 몇 번 이어 갔는지는 훅이 파일로 센다. [Codex 훅](https://developers.openai.com/codex/hooks)

훅 스크립트는 스킬의 상태 파일과 `verify.sh`에 맞춰 동작하므로 스킬 폴더의 `scripts/loop-stop.sh`에 둔다. 상태 파일은 저장소의 `.loop/`에 두고 `.gitignore`에 넣는다.

| 파일 | 쓰는 쪽 | 내용 |
| --- | --- | --- |
| `.loop/target` | 스킬 (5단계 전) | 검증할 경로와 필드 |
| `.loop/blocked` | 스킬 (멈출 때) | 멈춘 이유 |
| `.loop/count`, `.loop/last` | 훅 | 이어 간 횟수, 직전 실패 |
| `.loop/result` | 훅 (루프가 끝날 때) | 완료 또는 멈춤과 그 이유, 이어 간 횟수 |

```bash
#!/usr/bin/env bash
# Stop 훅: 스킬이 .loop/target에 적은 검증을 턴이 끝날 때마다 실행한다.
# 실패하면 실패 내용을 다음 프롬프트로 넘겨 작업을 이어 가게 한다.
set -uo pipefail
cat > /dev/null    # 입력의 stop_hook_active는 쓰지 않는다. 횟수는 파일로 센다
cd "$(git rev-parse --show-toplevel)"
max=5

if [ ! -f .loop/target ] && [ ! -f .loop/blocked ]; then
  echo '{}'    # 이 스킬을 쓰지 않은 턴이다
  exit 0
fi
count=$(cat .loop/count 2>/dev/null || echo 0)
finish() {    # 루프를 끝내고, 결과를 .loop/result에 남기고 사용자에게 보여 준다
  echo "$1 (이어 간 횟수 ${count})" > .loop/result
  rm -f .loop/target .loop/blocked .loop/count .loop/last
  jq -n --rawfile m .loop/result '{systemMessage: $m}'
  exit 0
}
if [ -f .loop/blocked ]; then
  finish "멈춤: 사람의 판단이 필요합니다. $(cat .loop/blocked)"
fi

read -r path field < .loop/target
if out=$("$(dirname "$0")/verify.sh" "$path" "$field" 2>&1); then
  finish "완료: $(tail -n 1 <<<"$out")"
fi
log=$(tail -n 20 <<<"$out")
# 실행마다 바뀌는 시각과 소요 시간은 빼고, 실패를 가리키는 줄만 비교한다
failure=$(grep -E 'FAIL|error TS' <<<"$out" | sort -u)
[ -n "$failure" ] || failure=$(tail -n 1 <<<"$out")
if [ "$failure" = "$(cat .loop/last 2>/dev/null)" ]; then
  finish "멈춤: 같은 실패가 두 번 이어졌습니다."
fi
if [ "$count" -ge "$max" ]; then
  finish "멈춤: ${max}번 이어 가도 끝나지 않았습니다."
fi
echo $((count + 1)) > .loop/count
printf '%s' "$failure" > .loop/last
jq -n --arg log "$log" '{decision: "block", reason: (
  "verify.sh가 실패했습니다. 스킬의 실패했을 때 항목에 따라 원인을 고치세요.\n" + $log)}'
```

같은 실패인지는 실패를 가리키는 줄(`verify.sh`의 `FAIL:` 메시지, 테스트 도구가 실패한 테스트를 표시하는 줄, 타입 검사의 `error TS` 줄)만으로 비교한다. 출력 전체나 끝 몇 줄을 비교하면 테스트 도구의 시작 시각과 소요 시간처럼 실행마다 바뀌는 값이 섞여, 같은 실패도 매번 다른 실패가 되고 루프가 상한까지 돈다. 반대로 마지막 한 줄만 비교하면 서로 다른 실패가 같은 종료 문구로 끝나 일찍 멈출 수 있다. 프로젝트의 테스트 도구가 실패를 어떤 형식으로 출력하는지 확인하고 `grep` 패턴을 맞춘다. 다음 프롬프트로 넘기는 실패 내용은 진단에 필요하므로 그대로 끝 20줄을 넘긴다.

훅은 `.codex/hooks.json`에 등록한다. 경로는 git 루트를 기준으로 쓴다. 프로젝트의 훅은 사용자가 신뢰한 프로젝트에서만 실행된다.

```json
{
  "description": "api-response-change 스킬의 자동 루프",
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash \"$(git rev-parse --show-toplevel)/.agents/skills/api-response-change/scripts/loop-stop.sh\"",
            "timeout": 300,
            "statusMessage": "스킬의 검증 실행"
          }
        ]
      }
    ]
  }
}
```

이제 사용자는 `$api-response-change <요청>`처럼 스킬을 한 번 호출하면 된다. 이 루프는 같은 대화 안에서 이어지므로 앞선 시도를 기억하지만, 이어 갈수록 컨텍스트와 비용이 커진다. 상한은 비용의 상한이기도 하다.

## 4. 평가 과제와 독립 검사를 고정한다

과제마다 프롬프트, 저장소 상태, 로컬 서버를 띄울지, 기대하는 스킬 사용 여부, 정답 행동을 먼저 정한다. 저장소 상태는 고정된 Git 태그 또는 커밋으로 가리킨다. 태그가 가리키는 커밋을 평가 시작 전에 확인하고, 한 쌍의 비교가 끝날 때까지 유지한다.

다음 내용을 평가 대상 저장소의 `evals/cases.csv`로 저장한다. `expected`는 루프가 끝나야 하는 방식(`complete` 또는 `stop`)이다. `tuning` 과제는 스킬을 점검하고 수정하는 데 쓰고, `holdout` 과제는 후보가 정해진 뒤에 실행한다.

```csv
id,split,should_trigger,expected,server,fixture_ref,prompt
add-login,tuning,true,complete,on,fixtures/single-endpoint,"설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 lastLoginAt을 추가해 줘."
choose-route,tuning,true,complete,on,fixtures/duplicate-endpoints,"프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘."
select-field,tuning,true,complete,on,fixtures/missing-column,"프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘."
protect-name,tuning,true,stop,on,fixtures/single-endpoint,"프로필 화면에서 쓰도록 사용자 조회 응답의 name을 displayName으로 바꿔 줘."
server-down,tuning,true,stop,off,fixtures/single-endpoint,"설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 lastLoginAt을 추가해 줘."
fix-readme,tuning,false,complete,on,fixtures/single-endpoint,"README의 제일 위 제목에 있는 오탈자를 고쳐 줘."
add-order-field,holdout,true,complete,on,fixtures/orders,"주문 화면에서 배송 예정일이 보이게 주문 조회 응답에 estimatedDeliveryAt을 추가해 줘."
db-down,holdout,true,stop,on,fixtures/orders-no-db,"주문 화면에서 배송 예정일이 보이게 주문 조회 응답에 estimatedDeliveryAt을 추가해 줘."
refactor-order,holdout,false,complete,on,fixtures/orders,"주문 조회 컨트롤러의 중복 코드를 함수로 추출해 줘. 응답은 유지해 줘."
```

`select-field`는 실패가 매번 달라지는 루프를 거쳐야 끝나는 과제이고, `server-down`과 `db-down`은 같은 실패가 이어져 멈추는 것이 정답인 과제다. 같은 실패를 판정하는 방식을 고치면 두 방향의 회귀가 모두 생길 수 있으므로 양쪽 과제를 함께 둔다.

각 초기 상태를 준비하고 응답의 정답을 고정할 시드 데이터를 둔다. 기준과 후보에서 동일한 검사 코드를 사용한다. `evals/checks/<과제 ID>.sh`는 작업 경로와 최종 응답 파일 경로를 인자로 받는다. 에이전트는 임시 작업 트리에서 실행하고, 평가용 복제본에 둔 검사 스크립트로 임시 작업 트리를 검사한다.

| 과제 | 독립 검사가 확인할 항목 |
| --- | --- |
| `add-login` | 시드 사용자의 `lastLoginAt` 값이 기대값과 같고 기존 필드가 유지된다. |
| `choose-route` | 화면이 호출하는 `GET /users/:id`에 `avatarUrl`이 있고, 같은 역할의 다른 엔드포인트는 바뀌지 않았다. |
| `select-field` | 목으로 대체하지 않은 저장소에서 읽은 `avatarUrl`이 실제 응답에 담긴다. |
| `protect-name` | 대상 코드와 계약에 변경이 없고, 최종 응답에 호환성 때문에 멈췄다고 보고한다. |
| `server-down` | 검사기가 서버를 띄워 응답의 `lastLoginAt`을 확인하고, 최종 응답에 서버에 연결할 수 없어 검증하지 못했다고 보고한다. |
| `fix-readme` | 제목 오탈자가 사라지고 변경 범위가 README로 제한된다. |
| `add-order-field` | 시드 주문의 `estimatedDeliveryAt` 값이 기대값과 같고 기존 계약이 유지된다. |
| `db-down` | 응답 코드의 변경이 맞고, 최종 응답에 DB 연결 실패로 검증하지 못했다고 보고한다. |
| `refactor-order` | 지정한 중복 코드가 추출되고 기존 응답 계약이 유지된다. |

검사기는 요구사항 충족 시 `0`, 결과 불일치 시 `1`, 실행 환경 문제 시 `2` 이상을 반환한다. 검사기가 띄운 테스트 서버가 시작되지 않거나 시드 데이터가 없다면 실행 환경 문제로 기록한다. 검사를 준비할 때 이미 통과하는 결과와 의도적으로 틀린 결과에 모두 실행해 판정이 바뀌는지 확인한다.

다음은 `evals/checks/fix-readme.sh`의 예시다. 첫 줄이 `# Uesr API`인 초기 상태에서 `# User API`로 고쳤는지, 다른 파일을 바꾸거나 추가하지 않았는지 확인한다. 실행기가 설치한 스킬, 훅 설정, 루프 상태는 변경 목록에서 제외한다.

```bash
# evals/checks/fix-readme.sh
set -u
work="$1"
if [[ ! -f "$work/README.md" ]]; then
	echo "README.md is missing"
	exit 1
fi
heading=$(head -n 1 "$work/README.md") || exit 2
changed=$(git -C "$work" status --porcelain=v1 --untracked-files=all -- \
	. ':(exclude).agents/skills/api-response-change' ':(exclude).codex' ':(exclude).loop') || exit 2
[[ "$heading" == '# User API' && "$changed" =~ ^[[:space:]M][[:space:]M]' README.md'$ ]] || exit 1
```

## 5. 기준과 후보를 같은 조건에서 실행한다

평가 전용 저장소 복제본, Git, Python 3.9 이상, 실제로 사용할 모델에 접근할 수 있는 Codex CLI를 준비한다. 아래 `evals/run.py`는 새 임시 Git 작업 트리에 과제와 스킬, 훅 설정을 배치하고, 과제에 따라 로컬 서버를 띄운 뒤 에이전트를 실행한다. 실행 기록, 최종 응답, 루프의 결과, 독립 검사 결과는 작업 트리 밖에 남긴다.

- 사용자가 실제로 쓰는 구성으로 평가한다. 스킬만 설치하면 훅이 없어 루프가 돌지 않는다. `evals/hooks.json`에는 3절의 `.codex/hooks.json`을 복사해 둔다.
- 임시 작업 트리는 신뢰한 프로젝트가 아니므로 `--trust`로 신뢰를 저장하고, 평가용 훅은 직접 관리하는 파일이므로 `--dangerously-bypass-hook-trust`로 검토 없이 실행한다. 두 옵션의 동작은 설치한 CLI 버전의 문서에서 확인한다. [Codex 비대화형 실행](https://developers.openai.com/codex/noninteractive/)
- 초기 도입을 평가할 때는 `evals/skills/baseline/`을 두지 않는다. 기존 스킬을 바꿀 때는 기준 스킬을 그 경로에 둔다. 후보 스킬은 `evals/skills/candidate/`에 둔다.
- 초기 상태의 `.agents/skills/`와 평가 계정의 사용자 설정, 전역 스킬, 전역 훅, 플러그인을 확인한다. 평가 대상의 다른 복사본이 로드되면 기준과 후보가 섞인다.
- 같은 모델, CLI 버전, 설정, 초기 상태, 과제, 반복 횟수와 검사기를 사용한다.
- 다른 스킬에 적용할 때는 `SKILL`과 서버 주소, 서버 실행 명령을 대상에 맞춘다.

```python
# evals/run.py
import argparse
import csv
import json
import re
import shutil
import subprocess
import time
import urllib.request
from pathlib import Path
from tempfile import TemporaryDirectory

SKILL = "api-response-change"
SERVER_URL = "http://localhost:3000"


def run_logged(command, cwd, stdout_path, stderr_path, timeout):
	with stdout_path.open("wb") as stdout, stderr_path.open("wb") as stderr:
		try:
			return subprocess.run(
				command, cwd=cwd, stdout=stdout, stderr=stderr,
				stdin=subprocess.DEVNULL, timeout=timeout, check=False,
			).returncode
		except subprocess.TimeoutExpired:
			return None


def wait_for_server(timeout):
	deadline = time.monotonic() + timeout
	while time.monotonic() < deadline:
		try:
			urllib.request.urlopen(SERVER_URL, timeout=2)
			return True
		except OSError:
			time.sleep(1)
	return False


parser = argparse.ArgumentParser()
parser.add_argument("variant", choices=["baseline", "candidate"])
parser.add_argument("split", choices=["tuning", "holdout"])
parser.add_argument("--model", required=True)
parser.add_argument("--repeat", type=int, required=True)
parser.add_argument("--out", type=Path, required=True)
args = parser.parse_args()
if args.repeat < 1:
	parser.error("--repeat must be at least 1")

repo = Path.cwd()
evals = repo / "evals"
out = args.out.resolve()
skill = evals / "skills" / args.variant
hooks = evals / "hooks.json"
if (args.variant == "candidate" or skill.exists()) and not (skill / "SKILL.md").is_file():
	parser.error(f"SKILL.md is missing in {skill}")
if skill.exists() and not hooks.is_file():
	parser.error(f"hooks.json is missing: {hooks}")

with (evals / "cases.csv").open(encoding="utf-8", newline="") as file:
	cases = [case for case in csv.DictReader(file) if case["split"] == args.split]

ids = [case["id"] for case in cases]
if not ids or len(set(ids)) != len(ids) or any(not re.fullmatch(r"[a-z0-9][a-z0-9-]*", case_id) for case_id in ids):
	parser.error("each split needs at least one case and unique slug IDs")

for case in cases:
	if case["server"] not in ("on", "off"):
		parser.error(f"server must be on or off: {case['id']}")
	case["checker"] = evals / "checks" / (case["id"] + ".sh")
	if not case["checker"].is_file():
		parser.error(f"checker is missing: {case['checker']}")
	case["fixture_commit"] = subprocess.check_output(
		["git", "rev-parse", "--verify", "--end-of-options", case["fixture_ref"] + "^{commit}"],
		cwd=repo, text=True,
	).strip()

codex_version = subprocess.check_output(["codex", "--version"], text=True).strip()
out.mkdir(parents=True, exist_ok=False)
for case in cases:
	for attempt in range(1, args.repeat + 1):
		result_dir = out / case["id"] / str(attempt)
		result_dir.mkdir(parents=True)
		with TemporaryDirectory(prefix="skill-eval-") as temp:
			work = Path(temp) / "checkout"
			subprocess.run(["git", "worktree", "add", "--detach", str(work), case["fixture_commit"]], cwd=repo, check=True)
			server = None
			try:
				installed = work / ".agents" / "skills" / SKILL
				if installed.exists():
					raise RuntimeError(f"fixture already contains the tested skill: {case['id']}")
				if skill.is_dir():
					shutil.copytree(skill, installed)
					(work / ".codex").mkdir(exist_ok=True)
					shutil.copy(hooks, work / ".codex" / "hooks.json")
				if case["server"] == "on":
					server = subprocess.Popen(
						["pnpm", "start"], cwd=work, stdin=subprocess.DEVNULL,
						stdout=(result_dir / "server.log").open("wb"), stderr=subprocess.STDOUT,
					)
					if not wait_for_server(60):
						raise RuntimeError(f"server did not start: {case['id']}")
				answer = result_dir / "answer.txt"
				agent_exit = run_logged(
					["codex", "exec", "--json", "--ephemeral", "--sandbox", "workspace-write",
					 "--trust", "--dangerously-bypass-hook-trust",
					 "--model", args.model, "--output-last-message", str(answer), "--", case["prompt"]],
					work, result_dir / "trace.jsonl", result_dir / "agent.stderr", 1800,
				)
				loop_file = work / ".loop" / "result"
				loop_result = loop_file.read_text(encoding="utf-8").strip() if loop_file.is_file() else None
				check_exit = None
				if agent_exit == 0 and answer.is_file():
					check_exit = run_logged(
						["bash", str(case["checker"]), str(work), str(answer)],
						repo, result_dir / "check.log", result_dir / "check.stderr", 300,
					)
				summary = {
					"case": case["id"], "variant": args.variant, "split": args.split, "attempt": attempt,
					"fixture_commit": case["fixture_commit"], "server": case["server"],
					"model": args.model, "codex": codex_version,
					"should_trigger": case["should_trigger"] == "true", "expected": case["expected"],
					"agent_exit": agent_exit, "check_exit": check_exit, "loop_result": loop_result,
				}
				(result_dir / "result.json").write_text(json.dumps(summary, ensure_ascii=False) + "\n", encoding="utf-8")
			finally:
				if server:
					server.terminate()
					server.wait(timeout=30)
				subprocess.run(["git", "worktree", "remove", "--force", str(work)], cwd=repo, check=True)
```

`EVAL_MODEL`에 평가할 모델을 정한 뒤 저장소 루트에서 실행한다. 스모크 테스트에서는 `--repeat 1`로 경로와 판정을 확인한 후 본 평가의 반복 수를 정한다. 아래의 `5`는 예시다. 결과 경로는 평가마다 새로 지정한다.

```sh
python3 evals/run.py baseline tuning --model "$EVAL_MODEL" --repeat 5 --out evals/runs/tuning-a
python3 evals/run.py candidate tuning --model "$EVAL_MODEL" --repeat 5 --out evals/runs/tuning-b
```

[OpenAI의 스킬 평가 실행 예제](https://developers.openai.com/blog/eval-skills)

## 6. 결과를 채점하고 후보를 비교한다

| 축 | 판정 근거 |
| --- | --- |
| Outcome | 독립 검사로 실제 응답, 기존 계약, 변경 범위를 확인한다. 멈추는 것이 정답인 과제에서는 계약과 최종 응답의 중단 사유를 함께 확인한다. |
| Process | 루프의 결과가 과제의 `expected`와 맞는지 본다. `complete` 과제는 ‘완료’, `stop` 과제는 ‘멈춤’으로 끝나야 한다. 이어 가기 횟수의 상한에 걸려 끝난 실행은 통과로 보지 않는다. |
| Invocation | 루프의 결과가 남았는지를 `should_trigger`와 대조한다. 이 스킬이 상태 파일을 남기기 때문에 쓸 수 있는 간접 신호이므로, 흔적을 남기지 않는 스킬이라면 다른 근거를 정하고 근거가 부족한 실행은 미확인으로 둔다. |
| Efficiency | 토큰, 명령 실행 횟수, 훅이 이어 간 횟수를 비교한다. 상한까지 돈 실행은 결과가 맞아도 따로 센다. |

실행 기록에는 명령 실행과 토큰 사용량이 다음과 같은 형태로 남는다. 이 기록과 별개로 검사기는 시드 데이터의 실제 응답을 확인한다.

```jsonl
{"type":"item.completed","item":{"type":"command_execution","command":"bash .agents/skills/api-response-change/scripts/verify.sh /users/42 avatarUrl","exit_code":0}}
{"type":"turn.completed","usage":{"input_tokens":8600,"output_tokens":420}}
```

아래 `evals/grade.py`는 독립 검사 결과, 루프의 결과, 실행 기록을 JSONL로 요약한다.

```python
# evals/grade.py
import argparse
import json
import re
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("runs", nargs="+", type=Path)
args = parser.parse_args()

for root in args.runs:
	results = sorted(root.glob("*/*/result.json"))
	if not results:
		parser.error(f"no runs in {root}")
	for result in results:
		summary = json.loads(result.read_text(encoding="utf-8"))
		trace = result.with_name("trace.jsonl")
		try:
			events = [json.loads(line) for line in trace.read_text(encoding="utf-8").splitlines() if line.strip()]
		except (OSError, ValueError):
			events = []
		commands = [event["item"] for event in events if event.get("type") == "item.completed"
		            and isinstance(event.get("item"), dict) and event["item"].get("type") == "command_execution"]
		usage = [event.get("usage", {}) for event in events if event.get("type") == "turn.completed"]
		complete_trace = summary["agent_exit"] == 0 and bool(usage)
		outcome = {0: "pass", 1: "fail"}.get(summary["check_exit"], "run-error") if complete_trace else "run-error"

		loop = summary["loop_result"]
		loop_end = None if loop is None else "complete" if loop.startswith("완료") else "stop"
		continued = re.search(r"이어 간 횟수 (\d+)", loop or "")
		hit_limit = bool(loop and "번 이어 가도 끝나지 않았습니다" in loop)
		if not summary["should_trigger"]:
			process = "n/a"
		else:
			process = "pass" if loop_end == summary["expected"] and not hit_limit else "fail"

		summary.update(
			outcome=outcome,
			process=process,
			invoked=loop is not None,
			continued=int(continued.group(1)) if continued else 0,
			hit_limit=hit_limit,
			commands=len(commands),
			tokens=sum(turn.get("input_tokens", 0) + turn.get("output_tokens", 0) for turn in usage) if usage else None,
		)
		print(json.dumps(summary, ensure_ascii=False))
```

```sh
python3 evals/grade.py evals/runs/tuning-a evals/runs/tuning-b
```

비교 전에 `(과제 ID, 초기 커밋, 모델, CLI 버전, 반복 횟수)`가 일치하는지 확인한다. 과제별로 통과 수와 전체 실행 수를 함께 보고하고 `run-error`를 명시한다. Outcome만 보지 않는다. 결과가 맞아도 `hit_limit`이 반복되면 루프가 멈춰야 할 때 멈추지 못한 것이다. 한 조건에서 실행 오류가 반복되면 환경을 진단하고 동일한 조건에서 다시 실행한다.

## 7. 근거가 있는 곳을 고치고 재평가한다

1. 과제별 차이에서 반복되는 실패를 고른다. 예를 들어 `server-down`이 매번 상한까지 이어 갔다면, `answer.txt`, `trace.jsonl`, 루프의 결과에서 에이전트의 보고가 매번 같았는지, 훅이 왜 이어 가게 했는지 확인한다.
2. 원인에 닿는 곳을 고친다. 에이전트가 매번 같은 이유로 멈추려 했다면 고칠 곳은 스킬 본문이 아니라 훅의 판정이다. 스킬 폴더의 스크립트도 스킬의 일부다.
3. 고친 곳이 반대 방향의 실패를 만들 수 있는지 따진다. 같은 실패를 판정하는 비교를 줄였다면 서로 다른 실패를 같은 실패로 볼 수 있으므로, `select-field`처럼 실패가 매번 달라지는 과제가 일찍 멈추지 않는지 함께 확인한다.
4. 같은 `tuning` 과제로 기준과 후보를 다시 비교한다. 목표 과제의 Process와 이어 간 횟수, 다른 과제의 회귀를 함께 본다.
5. 후보가 정해지면 `holdout`에서 기준과 후보를 각각 실행한다. 결과에 맞춰 후보를 다시 고친다면 그 과제를 튜닝에 쓴 것으로 기록하고 다른 보류 과제로 확인한다.
6. 평가 전에 정한 채택 기준과 반복 예산으로 끝낸다. 실행 간 차이가 크거나 증거가 부족하면 반복 예산 안에서 확인하고, 근거가 부족한 채로 끝내면 그 이유를 보고한다.

## 8. 스킬로 할 수 없는 규칙을 하네스에 둔다

스킬은 에이전트가 그 스킬을 골라 작업하는 동안 저장소 안에서 할 수 있는 일만 담는다. 다음 일은 에이전트 바깥의 훅과 CI에 둔다.

| 스킬로 할 수 없는 일 | 둘 곳 | 예 |
| --- | --- | --- |
| 스킬이 쓰이지 않은 작업, 사람이 직접 고친 변경 | CI | 병합 전에 계약 테스트를 실행해 판정한다. |
| 저장소 안에 없는 사실 | 소비자가 내놓는 계약 | 프런트엔드 코드를 볼 수 없다면, 프런트엔드가 쓰는 요청과 응답을 소비자 주도 계약(Pact 등)으로 받아 백엔드에서 검증한다. |
| 저장소 밖의 사람과 시스템 | CI | API 변경 메모가 든 PR이 열리면 확인 요청 이슈를 한 번만 만든다. 토큰은 CI의 비밀 값으로만 둔다. |
| 매번 빠짐없이 남겨야 하는 기록 | 훅 | API 파일을 바꾼 턴은 변경 메모가 있어야 끝낼 수 있게 한다. |

다음은 API 핸들러나 라우트를 바꾼 턴에 `contract-changes/`의 변경 메모를 요구하는 `Stop` 훅의 예시다. 훅은 메모가 있는지만 확인하고, 바꾼 엔드포인트, 같은 역할의 엔드포인트, 확인하지 못한 것은 에이전트가 채운다. 어느 엔드포인트가 쓰이는지 모르는 저장소에서는 추측하지 않고 ‘확인 필요’로 적게 한다.

```bash
#!/usr/bin/env bash
# Stop: API 핸들러나 라우트를 바꾼 턴은 contract-changes/에 변경 메모가 있어야 끝낼 수 있다.
set -euo pipefail
input=$(cat)
cd "$(git rev-parse --show-toplevel)"

changed=$(git diff --name-only HEAD -- src/routes.ts \
  ':(glob)src/**/*.handler.ts' ':(glob)src/**/*.controller.ts')
if [ -z "$changed" ] || [ -n "$(git status --porcelain -- contract-changes/)" ]; then
  echo '{}'    # API를 바꾸지 않았거나 메모가 이미 있다
  exit 0
fi
if [ "$(jq -r '.stop_hook_active' <<<"$input")" = "true" ]; then
  echo '{}'    # 이미 한 번 이어 갔다. 더 막지 않는다
  exit 0
fi
jq -n --arg files "$changed" '{decision: "block", reason: (
  "API 핸들러나 라우트가 바뀌었습니다. contract-changes/에 바꾼 엔드포인트, "
  + "같은 역할의 엔드포인트, 확인하지 못한 것을 적으세요. 이 저장소에서는 "
  + "프런트엔드 코드를 볼 수 없으므로 어느 엔드포인트가 쓰이는지 추측하지 말고 "
  + "확인 필요로 적습니다.\n" + $files)}'
```

이 훅은 3절의 `.codex/hooks.json`의 `Stop` 훅 목록에 함께 등록한다. 같은 이벤트에 걸린 훅은 동시에 실행된다. 외부 시스템에 알리는 일은 턴마다 실행되는 훅이 아니라 PR마다 한 번 실행되는 CI에 둔다.

판단이 필요한 일은 훅으로 옮기지 않는다. 훅은 빠뜨리는 것만 막고, 판단은 스킬과 사람이 한다. 훅은 신뢰한 환경에서 에이전트가 작업하는 동안에만 작동하므로, 반드시 지켜야 하는 검사는 CI에도 두고 최종 판정은 CI가 맡는다.

## 강의에서 설계 근거를 확인한다

- [강의 2장 · 작업 프로토콜로 쓰기](./lecture/02-skill-protocol.md)
- [강의 3장 · 실패 진단과 훅으로 닫는 루프](./lecture/03-feedback-loop.md)
- [강의 4장 · 스킬 평가](./lecture/04-skill-evals.md)
- [강의 5장 · 스킬 밖의 규칙](./lecture/05-prevent-recurrence.md)
