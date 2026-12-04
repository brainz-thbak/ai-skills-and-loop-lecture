---
id: chapter-01
num: "01"
title: Prove It Works — 보고와 증거
---

서론에서 에이전트의 최종 메시지와 실제 결과는 맞지 않았습니다. 이 장에서는 저장소에서 실제로 무슨 일이 있었는지 다시 한번 살펴보고, 보고 속의 **증거와 증거처럼 보이는 주장**을 나눠 봅니다.

### 저장소에서 실제로 일어난 일

<p class="keep-with-next">이 저장소의 <code>src</code> 폴더는 다음과 같습니다.</p>

```text src/ (일부)
src/
├── api/v2/
│   ├── orders.handler.ts
│   ├── products.handler.ts
│   ├── users.handler.ts
│   └── … 핸들러 140여 개
├── legacy/
│   ├── profile.controller.ts
│   ├── users.controller.ts
│   ├── users.repository.ts
│   └── … 컨트롤러 60여 개
└── routes.ts
```

이름만 보면 `api/v2`가 지금의 구조이고 `legacy`는 더는 쓰지 않는 코드입니다. 주문과 상품 API도 `api/v2` 아래에 있으니, 사용자 조회도 그쪽을 고치면 된다고 판단하기 쉽습니다. `routes.ts`에 등록된 라우트는 312개라 하나씩 호출하는 곳을 확인하기도 어렵습니다. 이 규모에서는 폴더 이름과 다수가 따르는 규칙이 가장 그럴듯한 단서이고, Codex도 그 단서를 따랐습니다.

<p class="keep-with-next">하지만 라우터를 보면 두 폴더의 코드가 모두 연결되어 있습니다. <code>legacy</code> 쪽 라우트에는 <code>@deprecated</code>가 붙어 있지만 등록은 그대로입니다. 사용자 정보를 돌려주는 엔드포인트가 세 개이고, 셋 모두 같은 <code>users</code> 테이블을 읽지만 조회 코드는 따로 있습니다.</p>

```ts src/routes.ts (일부)
import * as usersController from './legacy/users.controller';
import * as usersV2 from './api/v2/users.handler';
import * as profileController from './legacy/profile.controller';
// …

/** @deprecated api/v2로 이전 중 */
router.get('/users/:id', usersController.getUser);
router.get('/api/v2/users/:id', usersV2.getUser);
/** @deprecated api/v2로 이전 중 */
router.get('/user/profile', profileController.getProfile);
// …
```

<p class="keep-with-next">Codex의 변경은 <code>api/v2</code>의 핸들러에 들어갔습니다. 변경 자체에는 흠이 없습니다.</p>

```diff src/api/v2/users.handler.ts
 export async function getUser(req: Request, res: Response) {
   const user = await usersV2Repository.findById(req.params.id);
   res.json({
     id: user.id,
     name: user.name,
+    avatarUrl: user.avatarUrl ?? null,
   });
 }
```

<p class="keep-with-next">완료 확인도 같은 엔드포인트를 대상으로 이뤄졌습니다.</p>

```bash Codex의 확인 기록
$ pnpm test
 ✓ src/api/v2/users.handler.test.ts (4 tests)
 ✓ src/legacy/users.controller.test.ts (6 tests)
   …
 Test Files  18 passed (18)
      Tests  142 passed (142)

$ curl -s localhost:3000/api/v2/users/42 | jq .avatarUrl
"https://cdn.example.com/avatars/42.png"
```

<p class="keep-with-next">화면이 쓰는 엔드포인트에 같은 확인을 하면 결과가 다릅니다.</p>

```bash 프로필 화면이 쓰는 엔드포인트
$ curl -s localhost:3000/users/42 | jq 'has("avatarUrl")'
false
```

<p class="keep-with-next">프로필 화면이 호출하는 것은 첫 번째, <code>legacy</code> 폴더의 컨트롤러로 이어지는 엔드포인트입니다.</p>

```ts web/src/features/profile/api.ts
export function fetchUser(id: string) {
  return http.get<UserResponse>(`/users/${id}`);
}
```

### 작업 품질과 품질의 증거

작업의 품질은 **Correctness**(요구사항 충족), **Regression Safety**(기존 기능 보존), **Process Consistency**(정해진 절차 준수), **Verifiability**(제3자의 재확인 가능성), **Cost**(지불한 비용)의 다섯 가지 기준으로 나눠 볼 수 있습니다. 서론의 사례를 이 기준으로 판정하면 다음과 같습니다.

| 차원 | 묻는 것 | 남은 증거 | 판정 |
|---|---|---|---|
| Correctness | 프로필 화면에 이미지가 보이는가 | 없음. v2 응답만 확인했다 | <span class="badge fail">실패</span> |
| Regression Safety | 기존 기능이 유지되는가 | 142개 테스트 통과 | <span class="badge pass">통과</span> |
| Process Consistency | 정해진 절차를 따랐는가 | 따를 절차가 정해져 있지 않았다 | <span class="badge na">판정 불가</span> |
| Verifiability | 제3자가 결과를 다시 확인할 수 있는가 | 테스트 로그, `curl` 기록 | <span class="badge pass">통과</span> |
| Cost | 무엇을 지불했는가 | 작업 몇 분, 다음 날의 원인 추적 | <span class="badge warn">숨은 비용</span> |

증거가 가장 잘 남은 Verifiability는 통과인데 Correctness는 실패입니다. **증거가 있다는 것과 그 증거가 요구사항을 증명한다는 것은 다른 문제입니다.**

### 매번 확인하게 만들려면

그럼 요구사항을 증명하는 증거를 매번 남기려면 어떻게 해야 할까요? 요청마다 “꼼꼼히 확인해 줘”를 덧붙이는 것으로는 에이전트가 매번 올바른 대상을 고르게 만들 수 없습니다. 서론의 Codex에게 부족했던 것은 성실함이 아니라 대상을 정하는 기준과 확인 순서였습니다.

이 사례라면 그 기준과 순서는 세 줄로 적을 수 있습니다. 폴더 이름이 아니라 변경을 요청한 화면에서 출발해 실제로 호출되는 엔드포인트를 찾는다. 같은 역할의 엔드포인트가 더 있는지 확인한다. 완료 확인은 처음 찾은 엔드포인트로 한다. 이런 절차를 작업 단위로 남겨 에이전트가 매번 같은 순서로 밟게 하는 장치가 2장에서 다룰 스킬입니다.
