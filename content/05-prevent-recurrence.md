---
id: chapter-05
num: "05"
title: 하네스 엔지니어링의 시작 — 스킬 밖의 규칙
---

4장까지는 스킬을 고쳐 작업 방법을 나아지게 했습니다. 하지만 스킬로는 할 수 없는 일이 있습니다. 스킬은 에이전트가 읽고 따르는 절차이므로, 에이전트가 그 스킬을 골라 작업하는 동안 저장소 안에서 할 수 있는 일만 담을 수 있습니다.

<p class="keep-with-next">다음과 같은 일은 스킬을 아무리 고쳐도 맡길 수 없습니다.</p>

- **스킬이 쓰이지 않은 작업.** 스킬이 선택되지 않은 작업이나 사람이 직접 고친 변경에는 스킬의 절차가 적용되지 않습니다.
- **저장소 안에 없는 사실.** 다른 팀의 코드나 결정처럼 저장소에서 읽을 수 없는 것은 스킬로 알아낼 수 없습니다.
- **저장소 밖의 사람과 시스템.** 다른 팀에 묻고 알리는 일을 에이전트가 판단해서 하게 두면, 빠지거나 여러 번 나갑니다.

이런 일은 에이전트 바깥에 둡니다. 3장에서 턴이 끝날 때마다 검증을 실행한 훅이 첫 예였습니다. 스킬이 에이전트가 따르는 작업 방법이라면, 훅과 CI는 에이전트를 둘러싸고 작업이 어떻게 끝나야 하는지를 정하는 규칙입니다. 이 장에서는 에이전트 바깥에 두는 이런 장치를 하네스라고 부릅니다.

이 장에서는 스킬만으로는 풀 수 없는 상황을 하나 봅니다. 보안 정책 때문에 백엔드 저장소에서 프런트엔드 코드를 볼 수 없다면 어떨까요? 같은 역할의 엔드포인트가 셋이어도, 어느 것을 화면이 쓰는지 에이전트도 백엔드 개발자도 저장소 안에서는 알 수 없습니다. 스킬의 1단계가 막히고, 서론의 장면은 다시 일어날 수 있습니다. 그 사실을 아는 쪽은 저장소 밖의 프런트엔드 팀입니다.

이때 에이전트에게 맞히라고 할 수는 없습니다. 알 수 없다는 사실을 남기게 하고, 아는 쪽에 빠짐없이 묻게 해야 합니다. 판단이 아니라 매번 일어나야 하는 일이므로 훅과 CI에 맡깁니다.

<div aria-label="작업 종료 직전에는 훅이 변경 메모를 요구하고, PR을 열면 CI가 Jira에 확인을 요청하고, 병합 전에는 CI가 프런트엔드 계약을 검증하는 흐름" class="diagram" role="img">
<div class="diagram-steps">
<div><span class="diagram-kicker">작업 종료 직전</span><strong>훅</strong><small>Stop: 변경 메모 요구</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">PR을 열 때</span><strong>CI</strong><small>Jira에 확인 요청</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">병합 전</span><strong>CI</strong><small>프런트엔드 계약 검증</small></div>
</div>
</div>

### 예시 1: API를 바꾼 작업은 변경 메모를 남기게 합니다

<p class="keep-with-next">API 핸들러나 라우트를 바꾼 턴은 <code>contract-changes/</code>에 변경 메모가 있어야 끝낼 수 있게 하는 훅입니다.</p>

```bash .codex/hooks/require-contract-note.sh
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

<p class="keep-with-next">서론의 작업에 이 훅이 걸려 있었다면, Codex는 <code>api/v2/users.handler.ts</code>를 고친 뒤 다음과 같은 메모를 남기고 나서야 턴을 마칩니다.</p>

```md contract-changes/users-avatar-url.md
변경: GET /api/v2/users/:id 응답에 avatarUrl 추가
같은 역할의 엔드포인트: GET /users/:id, GET /user/profile (변경하지 않음)
확인 필요: 프로필 화면이 위 셋 가운데 무엇을 호출하는가
```

훅은 API 파일이 바뀌었는지와 메모가 있는지만 기계적으로 확인합니다. 메모의 내용, 곧 같은 역할의 엔드포인트가 무엇이고 무엇을 확인하지 못했는지는 에이전트가 채웁니다. 판단은 맡기되 빠뜨리는 것만 막는 것입니다. 프런트엔드 코드를 볼 수 없는 이 저장소에서는 “확인 필요”를 적는 것이 맞는 행동이고, 이 한 줄이 다음 예시에서 사람에게 전달됩니다.

### 예시 2: PR을 열면 Jira에 확인을 요청합니다

<p class="keep-with-next">PR에 <code>contract-changes/</code> 파일이 들어 있으면, 그 내용으로 프런트엔드 팀의 Jira 프로젝트에 확인 요청 이슈를 만드는 워크플로입니다.</p>

```yaml .github/workflows/contract-notify.yml
name: contract-notify
on:
  pull_request:
    types: [opened, synchronize]
    paths: ['contract-changes/**']
jobs:
  notify:
    # 이미 요청한 PR에는 다시 보내지 않는다
    if: ${{ !contains(github.event.pull_request.labels.*.name, 'contract-notified') }}
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Jira에 확인 요청 이슈 만들기
        env:
          JIRA_URL: ${{ vars.JIRA_URL }}
          JIRA_AUTH: ${{ secrets.JIRA_AUTH }}    # 이메일:API 토큰
          BASE: ${{ github.base_ref }}
          PR_URL: ${{ github.event.pull_request.html_url }}
        run: |
          notes=$(git diff --name-only --diff-filter=AM "origin/$BASE...HEAD" \
            -- contract-changes/ | xargs cat)
          jq -n --arg d "$notes"$'\n\n'"$PR_URL" '{fields: {
            project: {key: "WEB"}, issuetype: {name: "Task"},
            summary: "API 변경 확인 요청", description: $d}}' |
          curl -sf -u "$JIRA_AUTH" -H 'Content-Type: application/json' \
            -X POST "$JIRA_URL/rest/api/2/issue" -d @-
      - name: 요청했음을 PR에 표시
        env:
          GH_TOKEN: ${{ github.token }}
          PR: ${{ github.event.pull_request.number }}
        run: gh pr edit "$PR" --repo "$GITHUB_REPOSITORY" --add-label contract-notified
```

이슈는 Jira의 이슈 생성 API로 만들고, 인증에는 이메일과 API 토큰을 씁니다. [@31] 프로젝트 키 `WEB`과 저장소의 `contract-notified` 레이블은 미리 만들어 둡니다.

보내는 시점은 병합이 아니라 PR을 열 때입니다. 서론에서 다음 날 들은 “응답에 `avatarUrl`이 없어요”를 병합 전에 들을 수 있습니다. 이 일을 예시 1의 훅에서 바로 하지 않는 이유는 두 가지입니다. `Stop` 훅은 턴마다 실행되므로 같은 요청이 여러 번 나갈 수 있고, 외부 시스템에 쓰는 토큰이 개발자마다의 작업 환경에 있어야 합니다. CI에서는 PR마다 한 번 보내고, 토큰도 CI의 비밀 값으로만 둡니다.

### 예시 3: 프런트엔드가 계약을 내놓습니다

예시 2는 API를 바꿀 때마다 사람에게 묻습니다. 묻지 않아도 알 수 있게 하려면, 무엇을 쓰는지 아는 쪽인 프런트엔드가 그 사실을 계약으로 내놓아야 합니다. 이런 방식을 소비자 주도 계약 테스트라고 하고, Pact가 대표적인 도구입니다. [@32]

<p class="keep-with-next">프런트엔드는 프로필 화면이 쓰는 요청과 응답을 테스트로 적습니다. 이 테스트가 통과하면 계약 파일이 만들어지고, 프런트엔드는 그 파일을 Pact Broker 같은 공유 저장소에 올립니다. [@32]</p>

```ts web/src/features/profile/user.pact.test.ts (프런트엔드 저장소)
import { PactV3, MatchersV3 } from '@pact-foundation/pact';

const { like } = MatchersV3;
const provider = new PactV3({ consumer: 'web-profile', provider: 'users-api' });

it('프로필 화면은 GET /users/:id의 avatarUrl을 쓴다', () => {
  provider
    .given('프로필 이미지가 있는 사용자 42')
    .uponReceiving('프로필 화면의 사용자 조회')
    .withRequest({ method: 'GET', path: '/users/42' })
    .willRespondWith({
      status: 200,
      body: {
        id: like('42'),
        name: like('Kim'),
        avatarUrl: like('https://cdn.example.com/avatars/42.png'),
      },
    });

  return provider.executeTest(async (mockServer) => {
    const user = await fetchUser('42', { baseUrl: mockServer.url });
    expect(user.avatarUrl).toBeTruthy();
  });
});
```

<p class="keep-with-next">백엔드는 프런트엔드 코드 대신 이 계약을 받아 실제 서버로 검증합니다. <code>pnpm test:contract</code>가 실행하는 파일입니다. [@33]</p>

```ts test/contract/users.pact.ts (백엔드 저장소)
import { Verifier } from '@pact-foundation/pact';
import { seedUser } from '../fixtures/users';

await new Verifier({
  provider: 'users-api',
  providerBaseUrl: 'http://localhost:3000',
  pactBrokerUrl: process.env.PACT_BROKER_URL,
  stateHandlers: {
    '프로필 이미지가 있는 사용자 42': () => seedUser({ id: '42', withAvatar: true }),
  },
}).verifyProvider();
```

이제 백엔드 저장소 안에서도 프로필 화면이 `GET /users/:id`를 쓴다는 사실을 알 수 있습니다. 서론의 Codex처럼 `GET /api/v2/users/:id`만 고치면 이 계약이 `GET /users/42` 응답에 `avatarUrl`이 없다는 실패로 끝나고, 실패 메시지가 고쳐야 할 엔드포인트를 알려 줍니다.

백엔드의 CI에서 PR마다 `pnpm test:contract`를 실행하면, 프런트엔드가 쓰는 응답을 깨는 변경은 병합 전에 막힙니다. 작업 중에 더 일찍 알고 싶다면 3장의 훅처럼 `Stop` 훅에서 실행해, 실패 내용을 다음 프롬프트로 돌려줄 수도 있습니다.

<p class="keep-with-next">예시 1의 훅은 3장에서 만든 <code>.codex/hooks.json</code>에 추가합니다. 같은 이벤트에 걸린 훅은 동시에 실행됩니다. [@05]</p>

```diff .codex/hooks.json
         "hooks": [
           {
             "type": "command",
             "command": "bash \"$(git rev-parse --show-toplevel)/.agents/skills/api-response-change/scripts/loop-stop.sh\"",
             "timeout": 300,
             "statusMessage": "스킬의 검증 실행"
-          }
+          },
+          {
+            "type": "command",
+            "command": "bash \"$(git rev-parse --show-toplevel)/.codex/hooks/require-contract-note.sh\"",
+            "statusMessage": "API 변경 메모 확인"
+          }
         ]
```

### 스킬, 훅, CI가 맡는 일

훅이 생겼다고 다른 장치가 필요 없어지지는 않습니다. 훅은 에이전트가 작업하는 동안에만 작동합니다. 사람이 직접 고친 변경이나 훅을 신뢰하지 않은 환경의 변경은 훅을 거치지 않습니다. 그래서 반드시 지켜야 하는 검사는 CI에도 두어, 누가 무엇을 했든 병합 전에 판정되게 합니다. 스킬, 훅, CI가 맡는 일을 나란히 놓으면 다음과 같습니다.

| | 스킬 | 훅 | CI |
|---|---|---|---|
| 작동 조건 | 선택되고 제대로 읽혀야 한다 | 이벤트가 일어나면 항상 | PR마다 항상 |
| 작동 시점 | 작업 중 | 작업 중 (턴 종료 직전) | PR을 열 때, 병합 전 |
| 잘 맞는 일 | 판단이 필요한 절차 | 매번 같은 방식으로 지킬 검사 | 외부 시스템과의 연결, 최종 판정 |
| 이 사례에서 | 같은 역할의 엔드포인트를 찾고, 모르는 것은 보고한다 | 스킬의 검증 판정(3장), 변경 메모 요구 | Jira 확인 요청, 병합 전 계약 검증 |

판단이 필요한 일을 훅으로 옮기면 안 됩니다. 어느 엔드포인트가 쓰이는지는 훅이 정할 수 없으므로, 훅은 메모가 있는지만 확인하고 내용은 에이전트와 프런트엔드 팀이 채웁니다. 반대로 매번 같은 방식으로 지켜야 하는 일을 스킬에만 두면, 스킬이 잘못 읽히거나 아예 선택되지 않을 때 함께 빠집니다.

> [!주의]
> 공식 문서는 도구 훅을 “완전한 강제 경계가 아니라 유용한 안전장치”로 다루라고 합니다. 웹 검색 같은 호스팅 도구는 `PreToolUse`와 `PostToolUse`로 가로챌 수 없고, 같은 이벤트에 걸린 훅 여러 개는 동시에 실행되며, 프로젝트의 훅은 사용자가 검토하고 신뢰해야 실행됩니다. [@05] 그래서 훅이 있어도 같은 계약 테스트를 CI에 두고, 최종 판정은 CI가 맡습니다.
