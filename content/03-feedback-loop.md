---
id: chapter-03
num: "03"
title: 피드백 루프 — 실패 진단과 개선
---

2장에서 고친 스킬을 저장소에 추가하고, 서론과 같은 요청을 Codex에 다시 맡겨 보겠습니다. “프로필 화면에 이미지가 보이도록 사용자 조회 API에 `avatarUrl`을 추가해 줘.”

<p class="keep-with-next">이번에는 스킬의 1·2단계에 따라 프로필 화면의 데이터 요청 코드부터 확인하므로, Codex는 <code>GET /users/:id</code>를 찾아 <code>users.controller.ts</code>의 응답에 <code>avatarUrl</code>을 추가합니다.</p>

```bash Codex의 대상 확정 기록 (스킬 1·2단계)
# 1단계: 프로필 화면의 데이터 요청 코드에서 호출하는 엔드포인트를 찾는다
$ rg -n "fetchUser" web/src/features/profile/
web/src/features/profile/ProfilePage.tsx:9:import { fetchUser } from './api';
web/src/features/profile/api.ts:1:export function fetchUser(id: string) {
web/src/features/profile/api.ts:2:  return http.get<UserResponse>(`/users/${id}`);

# 2단계: 같은 역할의 엔드포인트를 찾고, 1에서 찾은 것을 바꾼다
$ rg -n "users/:id|user/profile" src/routes.ts
42:router.get('/users/:id', usersController.getUser);
87:router.get('/api/v2/users/:id', usersV2.getUser);
131:router.get('/user/profile', profileController.getProfile);
# 대상: GET /users/:id → src/legacy/users.controller.ts (@deprecated지만 화면이 호출)
```

서론과 같은 실수는 하지 않았습니다. 그런데 5단계에서 실행한 `verify.sh`가 실패합니다.

스킬의 '실패했을 때' 항목에는 “대상 엔드포인트를 바꾸지 말고 원인을 고친다”는 한 줄뿐입니다. 원인을 어떻게 찾고, 고친 뒤 무엇을 확인하며, 언제 멈추는가. 이 장에서 다룰 피드백 루프입니다.

<div class="page-break"></div>

### 실패 메시지를 따라간 기록

<p class="keep-with-next">Codex가 <code>verify.sh</code>를 통과하기까지의 기록입니다.</p>

```bash 루프 기록
# 시도 1
$ scripts/verify.sh /users/42 avatarUrl
 FAIL  src/legacy/users.controller.test.ts > GET /users/:id
AssertionError: expected { id: '42', name: 'Kim', …(1) } to deeply equal { id: '42', name: 'Kim' }
# 진단: 응답 전체를 비교하는 기존 테스트가 새 필드 때문에 실패했다
# 조치: 기대값에 avatarUrl을 추가한다. 기존 필드의 기대값은 그대로 둔다

# 시도 2
$ scripts/verify.sh /users/42 avatarUrl
FAIL: /users/42 응답에 avatarUrl 값이 없음 (null 포함)
# 진단: 조회 쿼리가 avatar_url 컬럼을 읽지 않는다
# 조치: users.repository.ts의 SELECT에 avatar_url을 추가한다

# 시도 3
$ scripts/verify.sh /users/42 avatarUrl
OK: /users/42 응답에 avatarUrl 있음
```

세 번 시도하는 동안 대상 엔드포인트는 그대로였고, 고친 곳은 매번 실패 메시지에서 출발해 찾은 위치였습니다. 컨트롤러 테스트는 저장소를 목으로 바꿔 두었기 때문에 통과했지만, 실제 서버를 호출하는 `verify.sh`에서는 드러났습니다. 스킬의 3단계에서 놓친 부분을 5단계가 잡아낸 것입니다.

위 기록의 각 시도는 직전의 실패 메시지에서 출발했고, 실패의 내용이 매번 바뀌었으므로 진전이 있다고 판단할 수 있었습니다. 실패의 내용을 출발점으로 삼지 않으면 같은 작업을 되풀이하는 재시도에 그칩니다.

### 루프를 이루는 다섯 가지

이 반복이 재시도가 아니라 루프였던 것은 다섯 가지가 갖춰져 있었기 때문입니다. 도달할 **목표**(`GET /users/:id`로 `verify.sh` 통과), **관찰할 결과**(`verify.sh`의 출력), **해석할 수 있는 오류 신호**(실패 메시지), **조정할 대상**(코드. 대상 엔드포인트는 그대로), **종료 조건**(통과하거나, 판단할 수 없으면 멈추고 보고)입니다.

<div aria-label="완료 조건에서 코드 변경과 verify.sh 검증으로, 실패 시 실패 메시지로 진단하고 수정한 뒤 재검증하는 피드백 루프" class="loop-figure" role="img">
<div class="loop-node">목표 <small>스킬의 완료 조건</small></div>
<div class="loop-down">↓</div>
<div class="loop-node">실행 <small>코드 변경</small></div>
<div class="loop-down">↓</div>
<div class="loop-node accent">검증 <small>verify.sh · 타입 검사 · 테스트 · 응답 확인</small></div>
<div class="loop-down">↓</div>
<div class="loop-split">
<div><span class="flag pass">PASS</span><strong>근거와 함께 완료</strong><small>검증 범위·확인하지 못한 것 보고</small></div>
<div><span class="flag fail">FAIL</span><strong>실패 메시지로 진단 → 수정</strong><small>같은 검사로 다시 확인</small></div>
</div>
<p class="diagram-note">반복은 반드시 멈출 수 있어야 합니다. 같은 실패가 되풀이되거나, 판단 기준이 불분명하거나, 정해 둔 예산을 넘기면 멈추고 사람에게 넘깁니다.</p>
</div>

### 실패 메시지로 진단하기

그림의 FAIL 칸, 즉 실패 메시지에서 원인을 찾아 고치는 과정은 네 단계로 나눌 수 있습니다.

**1. 어느 검사가 실패했는지 구분합니다.** `verify.sh`는 타입 검사, 테스트, 응답 확인을 차례로 실행합니다. 어느 단계에서 멈췄느냐에 따라 메시지가 알려 주는 것과 먼저 볼 곳이 다릅니다.

| 실패한 단계 | 메시지가 알려 주는 것 | 먼저 볼 곳 |
|---|---|---|
| 타입 검사 | 타입이 어긋난 파일과 줄 | 메시지가 가리키는 줄 |
| 테스트 | 실패한 테스트, 기대값과 실제값의 차이 | 그 차이가 새 요구사항 때문인지, 기존 동작이 바뀐 탓인지 |
| 응답 확인 | 서버 연결 실패, 응답 상태 코드, 값 없음 가운데 무엇인지 | 연결 실패면 로컬 서버, 상태 코드면 경로와 서버 로그, 값 없음이면 응답을 만드는 코드에서 값이 어디서 오는지 |

**2. 통과한 검사로 범위를 좁힙니다.** 통과한 검사도 정보입니다. 시도 2에서는 타입 검사와 테스트가 통과하고 응답 확인만 실패했습니다. 테스트가 확인한 범위에는 원인이 없다는 뜻이므로, 테스트가 확인하지 않은 곳, 곧 목으로 대신한 저장소 계층부터 의심합니다.

<p class="keep-with-next"><strong>3. 값이 어디서 오는지 거슬러 올라가며 직접 확인합니다.</strong> 추측으로 코드를 고치기 전에, 의심 가는 지점마다 실제 값을 확인합니다. 시도 2에서 Codex가 거친 과정입니다.</p>

```bash 시도 2의 진단 과정
# 실제 응답: 필드는 있지만 값이 null이다
$ curl -s localhost:3000/users/42 | jq '{id, name, avatarUrl}'
{ "id": "42", "name": "Kim", "avatarUrl": null }

# 컨트롤러: 저장소가 돌려준 user.avatarUrl을 그대로 쓴다
$ grep -n "avatarUrl" src/legacy/users.controller.ts
14:    avatarUrl: user.avatarUrl ?? null,

# 저장소: 쿼리가 id와 name만 읽는다
$ grep -n "SELECT" src/legacy/users.repository.ts
3:  const [row] = await db.query('SELECT id, name FROM users WHERE id = $1', [id]);

# DB: 값은 들어 있다
$ psql -c "SELECT avatar_url FROM users WHERE id = '42'"
              avatar_url
---------------------------------------
 https://cdn.example.com/avatars/42.png
```

DB에는 값이 있는데 쿼리가 그 컬럼을 읽지 않습니다. 진단은 “조회 쿼리가 `avatar_url`을 읽지 않는다”는 한 문장으로 정리되고, 진단이 구체적이면 수정도 작아집니다. 여기서는 `SELECT`에 컬럼 하나를 추가하면 됩니다.

**4. 같은 검사로 다시 확인합니다.** 고친 뒤에는 실패했던 검사를 그대로 다시 실행합니다. 통과하면 `verify.sh`는 다음 검사로 넘어가고, 다른 실패 메시지가 나오면 그 메시지로 1단계부터 다시 시작합니다. 메시지가 **그대로**라면 진단이 틀렸다는 뜻이므로, 고친 코드를 되돌리고 3단계로 돌아갑니다. 다시 진단하고 고쳤는데도 같은 메시지가 나오면 멈추고 보고합니다.

### 사람이 닫는 루프와 자동 루프

앞의 기록에서 루프를 돈 것은 Codex입니다. 한 턴 안에서 `verify.sh`를 실행하고, 실패 메시지를 읽고, 다시 고쳤습니다. 하지만 언제 턴을 끝낼지는 Codex가 정하고, 턴이 끝나면 사람이 보고를 읽고 다음을 정합니다. 끝났다고 볼지, 다시 맡길지, 멈출지를 사람이 판단하는 루프입니다.

이 판단까지 바깥의 검사에 맡기는 방법도 있습니다. Geoffrey Huntley가 랄프 루프(Ralph loop)라고 이름 붙인 방식은 같은 프롬프트를 셸의 `while` 루프로 에이전트에 반복해서 넘깁니다. [@34] 반복마다 새 컨텍스트에서 시작하고, 진행 상황은 대화가 아니라 저장소의 파일로 이어집니다. 끝났는지는 테스트 같은 외부 검사가 판정합니다. [@35] 모델의 자기 피드백으로 결과가 나아졌다는 연구도 있지만, 신뢰할 만한 외부 신호 없이 스스로 고치게 하면 오히려 나빠질 수 있다는 보고도 있어, 판정은 실행 결과에 맡기는 편이 안정적입니다. [@09][@10][@11][@12]

<p class="keep-with-next">이 장에서는 셸 스크립트 대신 훅으로 같은 일을 합니다. 사용자는 스킬을 한 번 호출할 뿐이고, 에이전트가 턴을 끝내려 할 때마다 바깥의 검사가 끼어들어 끝낼지 이어 갈지를 정합니다. 이렇게 하려면 세 가지가 필요합니다.</p>

- **바깥에서 실행되는 판정.** 에이전트가 `verify.sh`를 실행했다고 보고하는 것과, 턴이 끝날 때 `verify.sh`가 실제로 통과하는 것은 다른 일입니다.
- **스크립트에 적힌 멈출 조건.** 반복 횟수의 상한, 같은 실패의 반복, 사람의 판단이 필요한 경우입니다.
- **파일에 남는 상태.** 무엇을 검증할지, 몇 번 이어 갔는지, 직전의 실패가 무엇이었는지를 판정하는 쪽이 읽을 수 있어야 합니다.

### 훅으로 루프를 닫습니다

훅은 작업 중 정해진 시점에 스크립트를 실행하는 확장 지점입니다. Claude Code 같은 다른 에이전트 도구에도 있는 기능이지만 설정 위치와 형식은 도구마다 다르므로, 이 자료의 예시는 Codex의 훅을 기준으로 합니다. [@05] 훅은 이벤트, 그 이벤트 가운데 어떤 경우에 실행할지 정하는 매처, 실행할 핸들러로 이루어집니다. 프로젝트의 훅은 `.codex/hooks.json`에 두며, 신뢰한 프로젝트의 훅만 실행됩니다. [@05] 루프에 쓰는 이벤트는 `Stop`입니다.

| 이벤트 | 실행 시점 | 할 수 있는 일 |
|---|---|---|
| `Stop` | 턴을 마치기 전 | `decision: "block"`으로 턴을 끝내지 않고, `reason`을 새 프롬프트로 삼아 작업을 이어 가게 한다 |

훅은 표준 입력으로 JSON 하나를 받습니다. `Stop`에는 이 턴이 이미 `Stop` 훅 때문에 이어진 적이 있는지 알려 주는 `stop_hook_active`가 들어 있습니다. 출력의 `systemMessage`는 사용자에게 경고로 보입니다. [@05] `stop_hook_active`는 참과 거짓뿐이므로, 몇 번 이어 갔는지는 훅이 파일에 따로 셉니다.

### 스킬이 훅에 넘기는 상태

<p class="keep-with-next">훅은 무엇을 검증할지 모릅니다. 대상은 스킬의 1단계에서 정해지므로, 스킬이 그 결과를 파일에 남기게 합니다. 멈추고 보고하는 경우도 파일로 알립니다.</p>

```diff SKILL.md
 5. scripts/verify.sh <경로> <필드>를 실행한다. <경로>는 1의 엔드포인트에
    <필드> 값이 있는 데이터의 id를 넣은 것이다.
+   실행하기 전에 <경로>와 <필드>를 .loop/target에 한 줄로 적는다.
 
 ## 실패했을 때
 - 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.
 - 5가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.
+- 멈추고 보고할 때는 그 이유를 .loop/blocked에 적는다.
+
+## 작업 중에 실행하지 않는 파일
+- scripts/loop-stop.sh는 턴이 끝날 때 Stop 훅이 실행한다.
```

<p class="keep-with-next">훅이 실행할 스크립트는 이 스킬의 상태 파일과 <code>verify.sh</code>에 맞춰 동작하므로 스킬 폴더에 둡니다. 스킬을 설치하면 함께 설치되고, 스킬이 바뀌면 함께 바뀝니다.</p>

```text 저장소 루트 (일부)
.
├── .agents/skills/api-response-change/
│   ├── SKILL.md
│   ├── references/compatibility.md
│   └── scripts/
│       ├── verify.sh          에이전트가 작업 중에 실행한다
│       └── loop-stop.sh       턴이 끝날 때 훅이 실행한다
├── .codex/hooks.json          훅 등록
└── .loop/                     루프의 상태 (.gitignore)
    ├── target                 검증할 경로와 필드 (스킬이 적는다)
    ├── blocked                멈춘 이유 (스킬이 적는다)
    ├── count, last            이어 간 횟수, 직전 실패 (훅이 적는다)
    └── result                 루프가 끝난 결과 (훅이 적는다)
```

### 루프를 도는 훅

<p class="keep-with-next">턴이 끝날 때마다 <code>verify.sh</code>를 실행하는 훅입니다. 실패하면 실패 메시지를 다음 프롬프트로 넘겨 작업을 이어 가게 하고, 멈출 때는 그 이유를 사용자에게 보여 줍니다.</p>

```bash scripts/loop-stop.sh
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
failure=$(tail -n 20 <<<"$out")
if [ "$failure" = "$(cat .loop/last 2>/dev/null)" ]; then
  finish "멈춤: 같은 실패가 두 번 이어졌습니다."
fi
if [ "$count" -ge "$max" ]; then
  finish "멈춤: ${max}번 이어 가도 끝나지 않았습니다."
fi
echo $((count + 1)) > .loop/count
printf '%s' "$failure" > .loop/last
jq -n --arg log "$failure" '{decision: "block", reason: (
  "verify.sh가 실패했습니다. 스킬의 실패했을 때 항목에 따라 원인을 고치세요.\n" + $log)}'
```

<p class="keep-with-next">이 스크립트를 <code>Stop</code> 훅으로 등록합니다. 경로는 공식 문서의 권장대로 git 루트를 기준으로 씁니다. [@05]</p>

```json .codex/hooks.json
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

<p class="keep-with-next">이제 사용자는 스킬을 한 번 호출하면 됩니다.</p>

```text Codex에 보내는 프롬프트
$api-response-change 프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘
```

Codex가 턴을 끝내려 할 때마다 훅이 `verify.sh`를 실행합니다. 통과하면 턴이 끝나고, 실패하면 실패 메시지가 다음 프롬프트가 되어 Codex는 진단부터 다시 합니다. 앞의 기록에서 Codex가 스스로 돌던 루프를, 끝낼지 말지만큼은 바깥에서 판정하게 바꾼 것입니다. 스킬을 쓰지 않은 턴에는 `.loop/target`도 `.loop/blocked`도 없으므로 훅은 아무것도 하지 않습니다.

같은 실패인지는 에이전트의 설명이 아니라 `verify.sh` 출력의 끝 20줄로 비교합니다. 에이전트의 설명은 반복마다 표현이 달라지지만, 스크립트의 출력은 같은 실패라면 같은 내용이기 때문입니다. 마지막 한 줄만 보지 않는 것은, 서로 다른 실패가 같은 줄로 끝나 같은 실패로 보이는 일을 피하기 위해서입니다. 루프가 끝나면 그 결과와 이어 간 횟수가 `.loop/result`에 남습니다. 반복 횟수의 상한은 비용의 상한이기도 합니다. 랄프 루프와 달리 이 루프는 같은 대화 안에서 이어지므로 앞선 시도를 기억하지만, 이어 갈수록 컨텍스트가 길어집니다.

자동 루프는 사람을 빼는 것이 아니라, 사람이 개입하는 자리를 멈출 조건으로 옮기는 것입니다. 훅이 루프를 멈추면 사람이 그 이유와 보고를 읽고 다음을 정합니다.

스킬은 이렇게 루프를 거칠 때마다 조금씩 구체적으로 바뀝니다. 다만 이 변경이 이후의 작업을 실제로 낫게 만드는지는 루프 한 번으로는 알 수 없습니다.
