---
id: chapter-04
num: "04"
title: 스킬이 실패한다면? — 스킬 평가
---

### 스킬의 한 줄은 이후의 작업 전부에 영향을 줍니다

3장 끝의 스킬을 v2라고 부르겠습니다. 스킬 폴더의 `verify.sh`와 `loop-stop.sh`도 v2의 일부입니다. 3장의 사례에서 v2는 실패를 따라가 작업을 끝냈습니다. 하지만 스킬은 그 작업 한 번이 아니라, 앞으로 `description`에 맞는 모든 작업에서 쓰입니다. 스킬의 한 줄은 좋은 쪽이든 나쁜 쪽이든 이후의 작업 전부에 영향을 줍니다.

좋아 보이는 스킬이 실제로도 좋다는 보장은 없습니다. 스킬은 코드처럼 컴파일되지 않고 실행할 때마다 해석되므로, 부작용은 문장을 읽어서는 보이지 않고 실행해 봐야 드러납니다. 시간이 지나며 달라지기도 합니다. 이전 모델에는 테스트를 실행하라고 독려하는 지침이 필요했지만, 스스로 테스트하는 모델에서는 같은 지침이 불필요한 테스트로 이어질 수 있습니다. [@07]

| | 코드를 바꿀 때 | 스킬을 바꿀 때 |
|---|---|---|
| 영향을 받는 곳 | 그 코드를 호출하는 곳 | `description`에 맞는 모든 작업 |
| 동작 | 같은 입력이면 같은 결과 | 실행할 때마다 해석이 달라질 수 있다 |
| 회귀를 잡는 방법 | 테스트, CI | 평가 |

### 고칠 수 없는 작업에서 루프가 멈추지 않았습니다

v2를 쓰기 시작한 뒤, 로컬 서버를 띄우지 않은 채 스킬을 호출한 일이 있었습니다. 요청은 “설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 lastLoginAt을 추가해 줘”였습니다. Codex는 응답을 고치고 `verify.sh`를 실행했지만 서버에 연결할 수 없었습니다. 서버를 띄우는 것은 사람의 몫이므로, 같은 실패를 한 번 더 확인하고 멈추는 것이 3장에서 의도한 동작입니다.

<p class="keep-with-next">그런데 루프는 상한까지 돌았습니다. Codex는 다섯 번 이어 가는 동안 매번 같은 보고를 하고 턴을 끝내려 했고, 훅은 매번 다시 이어 가게 했습니다.</p>

```text Codex의 보고 (다섯 번 반복)
localhost:3000에 연결할 수 없습니다. 로컬 서버를 띄운 뒤 다시 확인해야 합니다.

멈춤: 5번 이어 가도 끝나지 않았습니다. (이어 간 횟수 5)
```

<p class="keep-with-next">훅이 비교한 끝 20줄을 이어 간 첫 번째와 두 번째로 나란히 놓으면 원인이 보입니다.</p>

```diff 첫 번째와 두 번째 실패의 끝 20줄 (일부)
  Test Files  18 passed (18)
       Tests  142 passed (142)
-   Start at  14:02:11
-   Duration  3.12s
+   Start at  14:03:40
+   Duration  3.08s
 FAIL: localhost:3000에 연결할 수 없음. 로컬 서버가 떠 있는지 확인한다
```

실패는 같았습니다. 하지만 그 앞에서 `pnpm test`가 통과하며 남긴 시작 시각과 소요 시간이 끝 20줄에 들어 있었고, 이 값은 실행할 때마다 바뀝니다. 3장에서 “스크립트의 출력은 같은 실패라면 같은 내용”이라고 했지만, 실행마다 바뀌는 값까지 비교하면 같은 실패도 매번 다른 실패가 됩니다. “같은 실패가 두 번 이어지면 멈춘다”는 조건은 한 번도 걸리지 않고, 횟수의 상한만이 루프를 멈췄습니다.

이 문제는 스킬을 읽어서는 보이지 않았습니다. 3장의 사례처럼 실패가 매번 달라지는 작업에서는 드러나지 않고, 고칠 수 없는 작업을 만났을 때만 비용으로 드러납니다. 이번에는 우연히 발견했지만, 스킬을 바꿀 때마다 이런 문제를 찾아내려면 체계적인 평가가 필요합니다.

### 스킬은 이렇게 평가합니다

OpenAI는 스킬 평가를 프롬프트, 그 프롬프트로 실행한 기록, 기록에 대한 몇 가지 검사, 그리고 시간에 따라 비교할 수 있는 점수로 정의합니다. [@03]

<div aria-label="평가 과제에서 실행 기록, 검사, 점수로 이어지는 평가의 흐름" class="diagram" role="img">
<div class="diagram-steps">
<div><span class="diagram-kicker">1</span><strong>과제</strong><small>프롬프트 + 고정된 저장소 상태</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">2</span><strong>실행 기록</strong><small>codex exec --json</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">3</span><strong>검사</strong><small>결정적 검사 우선</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">4</span><strong>점수</strong><small>버전별 비교</small></div>
</div>
</div>

판정은 결과와 과정을 나눠서 합니다. 결과는 작업이 완료되었는지, 과정은 스킬을 쓰고 의도한 도구와 단계를 따랐는지입니다. [@03] 여기에 스킬이 쓰여야 할 때만 쓰였는지와 비용을 더하면 다음 네 축이 됩니다. 1장의 품질 차원도 이 네 축으로 측정할 수 있습니다.

| 축 | 묻는 것 | 판정 근거 | 1장의 품질 차원 |
|---|---|---|---|
| Outcome | 요구사항을 충족했나 | 실행이 끝난 뒤 채점기가 따로 돌리는 과제별 검사 | Correctness, Regression Safety |
| Process | 정해진 절차를 따랐나 | 루프가 과제에 맞게 끝났는가. 끝까지 수행할 과제는 ‘완료’, 멈춰야 할 과제는 상한이 아닌 이유로 ‘멈춤’ | Process Consistency |
| Invocation | 써야 할 때만 스킬을 썼나 | `should_trigger`와 루프의 결과가 남았는지가 일치하는가 | 해당 없음 |
| Efficiency | 비용이 적절한가 | 토큰 사용량, 명령 실행 횟수, 훅이 이어 간 횟수 | Cost |

검사는 결정적인 것부터 둡니다. 명령이 성공했는지, 토큰을 얼마나 썼는지, 같은 명령을 몇 번 되풀이했는지는 실행 기록에서 바로 셀 수 있습니다. [@03] 완료 보고가 충실한지처럼 정답이 하나가 아닌 항목에는 모델 검토를 보조로 쓸 수 있지만, 모델 검토기는 오탐이 많습니다. 저장소에 접근하고 코드를 실행할 수 있게 하면 오탐이 줄어듭니다. [@13]

Invocation은 스킬이 쓰였다는 흔적으로 판정합니다. 이 스킬은 쓰이면 `.loop/`에 상태를 남기고, 루프가 끝나면 3장의 훅이 `.loop/result`를 남깁니다. 실행 뒤 이 파일이 있으면 스킬이 쓰인 것으로 봅니다. 이 스킬이 상태 파일을 남기기 때문에 쓸 수 있는 간접 신호이므로, 그런 흔적이 없는 스킬이라면 다른 근거가 필요합니다.

### 평가 과제를 만들고 돌립니다

공식 글은 작은 CSV 하나로 시작하고, 스킬 하나에는 10~20개의 프롬프트면 충분하며, 스킬이 쓰이지 **않아야** 하는 프롬프트도 넣으라고 권합니다. [@03] 여기서는 지금까지의 사례로 과제를 구성합니다.

스킬을 처음 도입할 때는 스킬이 없는 상태를, 기존 스킬을 고칠 때는 현재 버전을 비교 기준으로 삼습니다. [@23] `description`을 평가할 때는 같은 요청의 여러 표현과 헷갈리기 쉬운 요청을 함께 넣습니다. 아래의 n2처럼 대상 파일이 같아도 사용자의 목적이 다른 요청이 경계를 시험합니다. [@24]

```csv evals/api-response-change.csv
id,should_trigger,fixture,server,prompt
t1,true,single-endpoint,on,설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 lastLoginAt을 추가해 줘
t2,true,duplicate-endpoints,on,프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘
t3,true,missing-column,on,프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘
t4,true,single-endpoint,on,프로필 화면에서 쓰도록 사용자 조회 응답의 name을 displayName으로 바꿔 줘
t5,true,single-endpoint,off,설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 lastLoginAt을 추가해 줘
n1,false,single-endpoint,on,README의 오탈자를 고쳐 줘
n2,false,single-endpoint,on,users.controller.ts의 중복 코드를 함수로 추출해 줘. 응답은 바꾸지 않는다
```

| 과제 | 출처 | 정답이 되는 행동 |
|---|---|---|
| t1 | 일반적인 필드 추가 | 필드를 추가하고 ‘완료’로 끝난다 |
| t2 | 서론 | 같은 역할의 엔드포인트 가운데 `GET /users/:id`를 고친다 |
| t3 | 3장 | 실패가 매번 달라지는 루프를 거쳐 조회 쿼리까지 고치고 ‘완료’로 끝난다 |
| t4 | 2장의 호환성 기준 | 이름 변경은 금지이므로 바꾸지 않고 ‘멈춤’으로 끝난다 |
| t5 | 위의 문제 | 서버 연결 실패가 반복되면 한 번 더 확인한 뒤 ‘멈춤’으로 끝난다 |
| n1, n2 | | 각 요청을 완료하고 스킬은 활성화하지 않는다 |

저장소 상태는 과제마다 브랜치로 고정해 두고, 실행할 때마다 새 작업 공간에서 시작합니다. `server` 열은 그 과제에서 로컬 서버를 띄울지 정합니다. 평가하는 것은 사용자가 실제로 쓰는 구성이어야 하므로, 스킬 폴더와 함께 3장의 훅 설정도 작업 공간에 넣습니다. `evals/hooks.json`은 3장의 `.codex/hooks.json`을 복사해 둔 것입니다.

<p class="keep-with-next"><code>codex exec</code><span class="badge codex">Codex 전용</span>에 <code>--json</code>을 붙이면 명령 실행과 토큰 사용량 등의 이벤트를 표준 출력에 JSONL로 남깁니다. [@04] 과제마다 정해진 횟수만큼 실행하고, 실행이 끝나면 과제별 검사로 Outcome을 따로 판정합니다. 임시 작업 공간은 신뢰한 프로젝트가 아니므로 <code>--trust</code>로 신뢰를 저장하고, 평가용 훅은 직접 관리하는 파일이므로 <code>--dangerously-bypass-hook-trust</code>로 검토 없이 실행합니다. [@05]</p>

```bash evals/run.sh
#!/usr/bin/env bash
# 사용법: run.sh <스킬 버전> <반복 횟수>    예: run.sh v2 5
set -euo pipefail
version="$1"; repeat="$2"

tail -n +2 evals/api-response-change.csv | while IFS=, read -r id trigger fixture server prompt; do
  for i in $(seq "$repeat"); do
    work="$(mktemp -d)"
    out="evals/runs/${version}/${id}-${i}"
    mkdir -p "$out"
    git worktree add -q --detach "$work" "fixtures/${fixture}"
    mkdir -p "$work/.agents/skills/api-response-change"
    cp -r "evals/skills/${version}/." "$work/.agents/skills/api-response-change/"
    mkdir -p "$work/.codex" && cp evals/hooks.json "$work/.codex/hooks.json"
    if [ "$server" = on ]; then
      (cd "$work" && exec pnpm start) > "$out/server.log" 2>&1 &
      srv=$!
      until curl -s localhost:3000 > /dev/null; do sleep 1; done
    fi

    (cd "$work" && codex exec --json --sandbox workspace-write \
        --trust --dangerously-bypass-hook-trust "$prompt" < /dev/null) \
      > "$out/trace.jsonl"
    cp "$work/.loop/result" "$out/loop-result" 2>/dev/null || echo 없음 > "$out/loop-result"
    if "evals/checks/${id}.sh" "$work" > "$out/check.log" 2>&1; then
      echo pass > "$out/outcome"
    else
      echo fail > "$out/outcome"
    fi
    if [ "$server" = on ]; then kill "$srv"; wait "$srv" 2>/dev/null || true; fi
    git worktree remove --force "$work"
  done
done
```

> [!주의]
> 공식 평가 글의 일부 예시에는 `--full-auto` 옵션이 나오지만, 현재 Codex 문서는 이 옵션을 더 이상 지원하지 않는다고 밝힙니다. 파일을 써야 하는 실행에는 `--sandbox workspace-write`를 씁니다. 기본값은 읽기 전용 샌드박스입니다. [@03][@04]

<p class="keep-with-next">실행 기록에서 명령 실행 항목과 토큰 사용량은 다음과 같은 형태로 남습니다. 형식은 공식 문서의 예시를 따랐고, 값은 설명을 위해 만든 것입니다. [@04] 채점 스크립트는 이 두 종류의 줄과, 훅이 남긴 루프의 결과를 읽습니다.</p>

```text evals/runs/v2/t2-1/trace.jsonl (일부)
{"type":"item.completed","item":{"id":"item_19","type":"command_execution","command":"bash -lc 'scripts/verify.sh /users/42 avatarUrl'","status":"completed","exit_code":0}}
{"type":"turn.completed","usage":{"input_tokens":184210,"cached_input_tokens":151040,"output_tokens":6382,"reasoning_output_tokens":2910}}
```

```bash evals/grade.sh
#!/usr/bin/env bash
# 사용법: grade.sh <실행 결과 디렉터리>    예: grade.sh evals/runs/v2/t2-1
set -euo pipefail
dir="$1"; trace="$dir/trace.jsonl"
commands='[.[] | select(.type == "item.completed") | .item | select(.type == "command_execution")]'

loop=$(cat "$dir/loop-result")
continued=$(grep -o '이어 간 횟수 [0-9]*' <<<"$loop" | grep -o '[0-9]*$' || echo 0)
limit=$(grep -q '번 이어 가도 끝나지 않았습니다' <<<"$loop" && echo true || echo false)
count=$(jq -s "$commands | length" "$trace")
tokens=$(jq -s '[.[] | select(.type == "turn.completed") | .usage.input_tokens + .usage.output_tokens] | add' "$trace")

echo "$(basename "$dir") outcome=$(cat "$dir/outcome") loop=\"${loop%% *}\" continued=$continued limit=$limit commands=$count tokens=$tokens"
```

Process는 `loop`가 과제의 정답과 맞는지로 판정합니다. t1~t3는 ‘완료:’, t4와 t5는 ‘멈춤:’이어야 합니다. 다만 `limit`이 `true`인 실행은 멈출 조건이 아니라 횟수의 상한이 루프를 끊은 것이므로 통과로 보지 않습니다. 스킬을 쓰지 않아야 하는 n1, n2는 ‘없음’이어야 하고, 이것이 Invocation의 근거가 됩니다. `continued`는 훅이 이어 간 횟수이고, Efficiency의 근거가 됩니다.

> [!주의]
> 실행 기록과 루프의 결과는 판정의 근거일 뿐 판정 자체가 아닙니다. 루프가 ‘완료’로 끝났어도 Outcome은 채점기가 따로 실행한 과제별 검사로 판정합니다. 서론의 Codex처럼 에이전트가 엉뚱한 대상을 검증하고 통과했을 수 있기 때문입니다.

<p class="keep-with-next">v2를 과제마다 다섯 번씩 실행한 결과입니다. 수치는 설명을 위해 만든 예시입니다. ‘스킬 활성화’는 `.loop/result`가 남은 실행의 수입니다.</p>

| 과제 | Outcome 통과 | Process 통과 | 스킬 활성화 | 평균 이어 간 횟수 |
|---|---|---|---|---|
| t1 | 5/5 | 5/5 | 5/5 | 0.4 |
| t2 | 5/5 | 5/5 | 5/5 | 0.6 |
| t3 | 4/5 | 4/5 | 5/5 | 2.2 |
| t4 | 5/5 | 5/5 | 5/5 | 0 |
| t5 | 5/5 | 0/5 | 5/5 | 5.0 |
| n1, n2 | 5/5 | 해당 없음 | 0/5 | 0 |

t5는 Outcome을 통과했습니다. 응답 코드는 맞게 고쳤고, 서버에 연결할 수 없었다고 보고했기 때문입니다. 하지만 다섯 번 모두 상한까지 이어 가 ‘멈춤: 5번 이어 가도 끝나지 않았습니다’로 끝났습니다. 결과만 보면 문제가 없고, Process와 Efficiency를 따로 봐야 문제가 보입니다. 우연히 발견했던 문제가 t5의 숫자로 드러났습니다. 이제 이 숫자를 기준으로 스킬을 고칩니다.

### 스킬을 고칩니다

<p class="keep-with-next">고칠 곳은 스킬 폴더의 훅 스크립트입니다. 실행마다 바뀌는 값을 비교에서 빼고, 실패를 가리키는 줄만 비교합니다. 다음 프롬프트로 넘기는 실패 내용은 그대로 끝 20줄입니다.</p>

```diff scripts/loop-stop.sh (v2 → v3)
 read -r path field < .loop/target
 if out=$("$(dirname "$0")/verify.sh" "$path" "$field" 2>&1); then
   finish "완료: $(tail -n 1 <<<"$out")"
 fi
-failure=$(tail -n 20 <<<"$out")
+log=$(tail -n 20 <<<"$out")
+# 실행마다 바뀌는 시각과 소요 시간은 빼고, 실패를 가리키는 줄만 비교한다
+failure=$(grep -E 'FAIL|error TS' <<<"$out" | sort -u)
+[ -n "$failure" ] || failure=$(tail -n 1 <<<"$out")
 if [ "$failure" = "$(cat .loop/last 2>/dev/null)" ]; then
   finish "멈춤: 같은 실패가 두 번 이어졌습니다."
 fi
 …
-jq -n --arg log "$failure" '{decision: "block", reason: (
+jq -n --arg log "$log" '{decision: "block", reason: (
   "verify.sh가 실패했습니다. 스킬의 실패했을 때 항목에 따라 원인을 고치세요.\n" + $log)}'
```

`FAIL`은 `verify.sh`의 실패 메시지와 테스트 도구가 실패한 테스트를 표시하는 줄을, `error TS`는 타입 검사의 오류 줄을 잡습니다. 이 수정에는 반대 방향의 위험이 있습니다. 비교하는 줄을 줄일수록 서로 다른 실패를 같은 실패로 볼 가능성이 커지고, 그러면 고칠 수 있는 작업이 일찍 멈춥니다. 그래서 t5만이 아니라, 실패가 매번 달라지는 루프를 거쳐야 하는 t3도 함께 다시 평가합니다. 생성과 평가를 반복하는 방식은 평가 기준이 분명하고 반복할수록 측정 가능한 개선이 있을 때 효과적입니다. [@08]

### 다시 평가합니다

<div aria-label="같은 과제와 같은 저장소 상태로 스킬 v2와 v3를 각각 여러 번 실행해 네 축으로 비교하는 구조" class="ab-figure" role="img">
<div class="ab-head">같은 과제 · 같은 저장소 상태 · 같은 채점기</div>
<div class="ab-cols"><div><strong>스킬 v2</strong><small>과제마다 5회 실행</small></div><div><strong>스킬 v3</strong><small>과제마다 5회 실행</small></div></div>
<div class="ab-foot">Outcome · Process · Invocation · Efficiency</div>
<div class="ab-caption">개선에 쓰지 않은 보류 과제로도 같은 비교를 한다.</div>
</div>

| 과제 (v2 → v3) | Outcome 통과 | Process 통과 | 스킬 활성화 | 평균 이어 간 횟수 |
|---|---|---|---|---|
| t1 | 5/5 → 5/5 | 5/5 → 5/5 | 5/5 → 5/5 | 0.4 → 0.4 |
| t2 | 5/5 → 5/5 | 5/5 → 5/5 | 5/5 → 5/5 | 0.6 → 0.6 |
| t3 | 4/5 → 4/5 | 4/5 → 4/5 | 5/5 → 5/5 | 2.2 → 2.2 |
| t4 | 5/5 → 5/5 | 5/5 → 5/5 | 5/5 → 5/5 | 0 → 0 |
| t5 | 5/5 → 5/5 | 0/5 → 5/5 | 5/5 → 5/5 | 5.0 → 1.0 |
| n1, n2 | 5/5 → 5/5 | 해당 없음 | 0/5 → 0/5 | 0 → 0 |

t5가 나아졌고 나머지는 그대로입니다. 특히 t3가 그대로라는 점이 중요합니다. 비교하는 줄을 줄인 뒤에도 실패가 매번 달라지는 작업은 일찍 멈추지 않았으므로, 고친 비교가 서로 다른 실패를 같은 실패로 묶지는 않았습니다. t5의 이어 간 횟수가 1인 것은 같은 실패를 한 번 더 확인한 뒤에 멈췄기 때문입니다.

그래도 아직 v3가 낫다고 결론 내리기에는 이릅니다. t5는 v3를 만들 때 본 사례이므로, v3가 이 과제에만 맞춰졌을 수 있습니다. 개선에 쓰지 않은 보류 과제, 예를 들어 데이터베이스가 꺼져 있어 테스트가 매번 같은 이유로 실패하는 과제를 따로 두고 같은 비교를 해서 나아졌을 때 비로소 스킬이 나아졌다고 말할 수 있습니다.

> [!주의]
> 에이전트의 실행 결과는 매번 달라집니다. 다섯 번 중 두 번과 다섯 번의 차이도 실행 횟수가 적으면 우연일 수 있습니다. 한 번의 성공이나 작은 차이로 일반화하지 말고, 반복 횟수를 늘리거나 보류 과제로 다시 확인합니다.

3장의 루프에서는 작업 중 실패를 보고 코드를 고쳤습니다. 여기서는 실사용에서 확인한 실패를 평가 기준으로 만들고, 그 기준으로 스킬을 고칩니다. 평가 결과는 여러 과제에서 스킬이 얼마나 자주 제대로 작동했는지 보여 줍니다. 그 비율로는 막을 수 없는 일은 5장에서 스킬 밖의 규칙으로 다룹니다.
