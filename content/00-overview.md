---
id: overview
title: 들어가기 전에
---

사용자 프로필 화면에 프로필 이미지를 보여 주기 위해, 사용자 조회 API 응답에 `avatarUrl` 필드를 추가해 달라는 요청이 들어왔다고 해 봅시다. 필드 하나를 더하는 작은 작업입니다.

```json 사용자 조회 응답
{
  "id": "42",
  "name": "Kim"
  // "avatarUrl": TODO 프로필 이미지 경로 추가
}
```

Codex에게 맡기자 몇 분 뒤 보고가 돌아옵니다.

> 사용자 조회 API에 `avatarUrl` 필드를 추가하고 응답 타입을 갱신했습니다. 관련 테스트를 추가했으며 전체 테스트가 통과합니다. 로컬 서버에서 `GET /api/v2/users/:id`를 호출해 응답에 필드가 포함된 것도 확인했습니다.

변경 내용은 깔끔하고, 테스트뿐 아니라 실제 호출까지 확인했다고 합니다. 리뷰를 거쳐 병합하고 배포합니다. 그런데 다음 날 프런트엔드 개발자가 묻습니다. **“화면에 이미지가 안 나오는데요, 응답에 `avatarUrl`이 없어요.”**

원인을 찾는 데는 생각보다 오래 걸립니다. 알고 보니 이 저장소에는 사용자 정보를 돌려주는 엔드포인트가 하나가 아니었습니다. 오래전 같은 요구사항을 여러 사람이 각자 구현한 탓에 `GET /users/:id`, `GET /api/v2/users/:id`, `GET /user/profile`이 모두 같은 일을 하고 있었고, 셋 다 여전히 정상적으로 응답했습니다. 그중 프런트엔드가 실제로 호출하는 것은 `GET /users/:id` 하나뿐이었고, Codex가 고치고 확인한 것은 `GET /api/v2/users/:id`였습니다.

<div aria-label="사용자 정보를 돌려주는 엔드포인트 세 개 가운데 프로필 화면은 GET /users/:id 만 호출하고, Codex는 GET /api/v2/users/:id 를 고치고 확인했으며, GET /user/profile 은 아무도 건드리지 않았다는 그림" class="endpoint-figure" role="img">
<div class="endpoint-head"><span>호출한 쪽</span> <span></span> <span>서버 · 같은 일을 하는 엔드포인트</span></div>
<div class="endpoint-row endpoint-row--req"><span class="endpoint-caller">프로필 화면</span> <span class="endpoint-arrow">→</span> <span class="endpoint-route"><code>GET /users/:id</code> <span class="badge fail">avatarUrl 없음</span></span></div>
<div class="endpoint-row"><span class="endpoint-caller">Codex · 테스트와 호출 확인</span> <span class="endpoint-arrow">→</span> <span class="endpoint-route"><code>GET /api/v2/users/:id</code> <span class="badge pass">avatarUrl 추가</span></span></div>
<div class="endpoint-row"><span class="endpoint-caller"></span> <span class="endpoint-arrow"></span> <span class="endpoint-route"><code>GET /user/profile</code> <span class="badge na">변경 없음</span></span></div>
</div>

<div class="page-break"></div>

Codex의 보고에는 거짓이 없었습니다. 필드를 추가했고, 테스트는 통과했고, 직접 호출한 엔드포인트의 응답에는 필드가 있었습니다. 문제는 그 사실들이 **“요구사항이 완료되었다”는 결론을 뒷받침하지 못한다**는 데 있습니다. 요구사항은 “프로필 화면에 이미지가 보인다”였고, 그 화면이 어느 API를 쓰는지는 아무도 확인하지 않았습니다. 검증을 하지 않은 것이 아니라, **엉뚱한 대상을 검증했습니다.**

오래된 코드베이스에서 일해 본 개발자라면 낯설지 않은 장면일 것입니다.

### 이 자료가 답하려는 질문

원인을 찾았다면 프런트엔드가 쓰는 엔드포인트를 고치면 됩니다. 그러나 거기서 끝난다면 비슷한 일은 다시 일어납니다. 같은 역할의 엔드포인트는 여전히 여러 벌 남아 있고, 에이전트는 다음에도 먼저 찾은 쪽을 고칠 것이며, “테스트 통과”와 “호출 확인”은 여전히 완료의 증거로 받아들여질 것입니다. **코드는 고쳤지만 일하는 방식은 그대로입니다.**

이것은 모델의 성능이 부족해서 생긴 문제가 아닙니다. 더 뛰어난 모델이라도 같은 역할의 엔드포인트 가운데 무엇이 실제로 쓰이는지 알아낼 단서가 없다면 같은 선택을 할 수 있습니다. 부족했던 것은 두 가지입니다.

- **작업 절차가 남아 있지 않았습니다.** API 응답을 바꿀 때는 그 응답을 쓰는 화면이나 클라이언트에서 출발해 실제로 호출되는 엔드포인트를 찾는다는 순서가 어디에도 적혀 있지 않았습니다.
- **요구사항에서 출발한 검사가 없었습니다.** 프런트엔드가 호출하는 `GET /users/:id`의 응답을 확인하는 검사가 있었다면, 에이전트가 어느 엔드포인트를 고쳤든 결과는 바로 드러났을 것입니다.

이 자료는 두 가지 질문에 답하려 합니다. 첫째, 좋은 결과를 한 번이 아니라 **반복해서** 얻으려면 작업 방법을 어떻게 남겨야 하는가. 둘째, 그 방법을 바꿨을 때 **정말 나아졌는지** 어떻게 알 수 있는가.

답의 뼈대는 세 요소와 그 연결입니다. **스킬**은 반복되는 작업의 절차를 정의합니다. **평가**는 결과와 과정이 기대에 맞았는지를 에이전트의 보고와 독립된 증거로 확인합니다. **피드백 루프**는 평가에서 드러난 차이를 다음 행동에 반영합니다. 피드백 루프에는 지금의 코드를 고치는 짧은 루프와, 같은 실패가 반복되지 않도록 스킬·문서·테스트를 고치는 긴 루프가 있습니다.

<div aria-label="작업 절차를 스킬로 제공하고, 결과 평가를 통해 수정하고, 검증된 교훈을 시스템에 반영하는 흐름" class="diagram" role="img">
<div class="diagram-steps">
<div><span class="diagram-kicker">절차</span><strong>Skill</strong><small>무엇을, 어떤 순서로</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">관찰</span><strong>Evaluation</strong><small>무엇이 통과·실패했나</small></div>
<span class="diagram-arrow">→</span>
<div><span class="diagram-kicker">조정</span><strong>Feedback</strong><small>어떤 부분을 바꿀까</small></div>
</div>
<p class="diagram-note">수정이 끝나면 다시 평가합니다. 개선을 장기적으로 유지하려면 스킬·테스트·CI 등 적절한 위치에 그 결과를 남깁니다.</p>
</div>

<div class="page-break"></div>

### 이 자료의 구성

- **1장**은 앞의 장면을 일반화합니다. 작업 품질과 품질의 증거를 구분하고, 품질을 여러 차원으로 나눠 봅니다.
- **2장**은 스킬을 작업 프로토콜로 설계하는 법을 다룹니다. `SKILL.md`를 쓰는 법과, 상세 자료와 스크립트를 부속 파일로 나누는 법을 정리합니다.
- **3장**은 피드백 루프를 다룹니다. 실패 메시지로 원인을 진단하는 방법과, Codex의 훅으로 스킬 한 번 호출 안에서 검증과 수정을 반복하는 자동 루프를 다룹니다.
- **4장**은 스킬 자체를 평가하는 법을 다룹니다. 스킬을 바꾼 뒤 정말 나아졌는지 공정하게 비교하는 방법입니다.
- **5장**은 하네스, 곧 스킬 밖에 두는 규칙을 다룹니다. 프런트엔드 코드를 볼 수 없는 저장소를 예로 들어, 훅과 CI로 확인 요청과 계약 검사가 매번 일어나게 하고, 그래도 CI가 최종 판정을 맡는 이유를 살핍니다.
- **결론**은 서론의 장면이 각 장에서 어떻게 바뀌었는지 정리하고, 팀에서 작게 시작하는 순서와 점검 질문을 제시합니다.

### 일러두기

- 이 자료의 사례와 코드는 원리를 설명하기 위해 구성한 것이며, 특정 저장소에서 측정한 결과가 아닙니다.
- 본문의 [@01]과 같은 번호는 자료 끝의 참고 문헌을 가리킵니다.
- Codex의 스킬, 훅, `codex exec` 같은 기능은 버전에 따라 동작이 달라질 수 있습니다. 실제로 적용하기 전에 설치한 버전의 공식 문서를 확인하기 바랍니다.
