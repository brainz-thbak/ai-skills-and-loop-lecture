import type { ReactNode } from 'react';

export function Slides({ agenda }: { agenda?: ReactNode }) {
  return (
    <>
    <section className="slide cover-slide" id="intro" data-chapter="표지" aria-labelledby="intro-title">
      <div className="slide-inner cover-inner">
        <h1 id="intro-title"><span>스킬과 피드백 루프로</span> <span>품질 높이기</span></h1>
        <p>실제 실행 결과로 작업을 검증하고, 같은 과제로 스킬의 개선을 평가합니다.</p>
      </div>
    </section>

    <section className="slide" id="agenda" data-chapter="목차" aria-labelledby="agenda-title">
      <div className="slide-inner">
        <h2 id="agenda-title">목차</h2>
        <nav className="agenda-index" aria-labelledby="agenda-title">
          <p className="agenda-column-label" aria-hidden="true">시작 페이지</p>
          <ol className="agenda-list" id="agenda-list">{agenda}</ol>
        </nav>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-overview" data-chapter="" aria-labelledby="chapter-overview-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-overview-title">
          <span className="chapter-title">들어가기 전에</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="request" aria-labelledby="request-title">
      <div className="slide-inner">
        <h1 id="request-title">프로필 화면에 이미지가 보이게 해 주세요</h1>
        <div className="split profile-scene">
          <div className="profile-demo" aria-label="예시 프로필 화면">
            <div className="profile-bar">프로필</div>
            <div className="profile-body">
              <div className="avatar-slot">
                <span className="avatar-placeholder" aria-label="사진이 비어 있음"></span>
                <span className="avatar-alert" data-step="3"></span>
              </div>
              <strong>Kim</strong>
            </div>
          </div>
          <div className="stack conversation">
            <div className="message" data-step="1">
              <h3>사용자 · 작업 요청</h3>
              <p>프로필 화면에 이미지가 보이도록 사용자 조회 API에 <code>avatarUrl</code>을 추가해 줘.</p>
            </div>
            <div className="message message-report" data-step="2">
              <h3>Codex · 완료 보고</h3>
              <p>사용자 조회 API에 <code>avatarUrl</code> 필드를 추가하고 응답 타입을 갱신했습니다. 관련 테스트를 추가했으며 전체 테스트가 통과합니다. 로컬 서버에서 <code>GET /api/v2/users/:id</code>를 호출해 응답에 필드가 포함된 것도 확인했습니다.</p>
            </div>
          </div>
          <div className="message message-issue" data-step="3">
            <h3>프런트엔드 개발자 · 배포 후 제보</h3>
            <p>화면에 이미지가 안 나오는데요, 응답에 <code>avatarUrl</code>이 없어요.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="slide" id="recurrence" aria-labelledby="recurrence-title">
      <div className="slide-inner">
        <h2 id="recurrence-title">화면이 쓰는 API와 고친 API가 달랐습니다</h2>
        <div className="api-flow">
          <section className="api-flow-zone api-flow-client" aria-labelledby="api-client-title">
            <h3 id="api-client-title">프런트엔드</h3>
            <p className="api-flow-node">
              <strong>프로필 화면</strong>
              <span className="api-flow-response" data-step="1">응답에 <code>avatarUrl</code> 없음</span>
            </p>
          </section>
          <p className="api-flow-call" data-step="1"><span>프로필 화면이 호출</span></p>
          <section className="api-flow-zone api-flow-server" aria-labelledby="api-server-title">
            <h3 id="api-server-title">서버</h3>
            <p className="api-flow-node api-flow-target"><code>GET /users/:id</code></p>
            <p className="api-flow-node api-flow-edited">
              <code>GET /api/v2/users/:id</code>
              <strong className="api-flow-note" data-step="1">Codex가 수정하고 확인</strong>
            </p>
            <p className="api-flow-node"><code>GET /user/profile</code></p>
            <p className="api-flow-more">
              <span className="api-flow-dots" aria-hidden="true"><span></span><span></span><span></span></span>
              <span className="sr-only">다른 경로가 더 있을 수 있음</span>
            </p>
          </section>
        </div>
        <section className="panel api-origin" data-step="2" aria-labelledby="api-origin-title">
          <h3 id="api-origin-title">Why?</h3>
          <ol>
            <li>같은 사용자 조회 요구</li>
            <li>여러 사람이 따로 구현</li>
            <li>역할이 겹치는 API가 남음</li>
          </ol>
        </section>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-evidence" data-chapter="" aria-labelledby="chapter-evidence-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-evidence-title">
          <span className="chapter-number">1장</span>
          <span className="chapter-title">코드를 만들었다는 사실과 잘 만들었다는 증거</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="endpoint" aria-labelledby="endpoint-title">
      <div className="slide-inner">
        <h2 id="endpoint-title">저장소에서 실제로 일어난 일</h2>
        <div className="route-source">
          <div className="source-file"><span>src/routes.ts · 설명용 예시</span><span>같은 <code>users</code> 테이블 · 별도 조회 코드</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/users/:id'</span>, usersController.<span className="syntax-call">getUser</span>);</code><span className="line-flag" data-step="1">프로필</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/api/v2/users/:id'</span>, usersV2.<span className="syntax-call">getUser</span>);</code><span className="line-flag" data-step="2">Codex</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/user/profile'</span>, profileController.<span className="syntax-call">getProfile</span>);</code></div>
        </div>
        <div className="split route-evidence">
          <div className="source-branch" data-step="1">
            <p className="caption"><strong>프로필 화면</strong> · <code>web/src/features/profile/api.ts</code></p>
            <pre className="terminal"><code><span className="syntax-keyword">export function</span> <span className="syntax-call">fetchUser</span>(id: <span className="syntax-type">string</span>{`) {
  `}<span className="syntax-keyword">return</span> http.<span className="syntax-call">get</span>&lt;<span className="syntax-type">UserResponse</span>&gt;(<span className="syntax-string">&#96;/users/</span>&#36;&#123;id&#125;<span className="syntax-string">&#96;</span>{`);
}`}</code></pre>
            <div className="response-output" data-step="3">
              <p className="caption">화면 경로를 별도로 확인</p>
              <pre className="terminal"><code>$ <span className="syntax-call">curl</span> <span className="syntax-keyword">-s</span> <span className="syntax-string">localhost:3000/users/42</span> | <span className="syntax-call">jq</span> <span className="syntax-string">'has("avatarUrl")'</span>{`
`}<strong className="status-fail">false</strong></code></pre>
            </div>
          </div>
          <div className="source-branch" data-step="2">
            <p className="caption"><strong>Codex가 변경</strong> · <code>src/api/v2/users.handler.ts</code></p>
            <pre className="terminal"><code> <span className="syntax-keyword">export async function</span> <span className="syntax-call">getUser</span>(req: <span className="syntax-type">Request</span>, res: <span className="syntax-type">Response</span>{`) {
   `}<span className="syntax-keyword">const</span> user = <span className="syntax-keyword">await</span> usersV2Repository.<span className="syntax-call">findById</span>{`(req.params.id);
   res.`}<span className="syntax-call">json</span>{`({
     `}<span className="syntax-property">id</span>{`: user.id,
     `}<span className="syntax-property">name</span>{`: user.name,
`}<span className="diff-add">+    <span className="syntax-property">avatarUrl</span>: user.avatarUrl ?? <span className="syntax-keyword">null</span>,</span>{`
   });
 }`}</code></pre>
            <div className="response-output" data-step="3">
              <p className="caption">Codex가 직접 호출</p>
              <pre className="terminal"><code>$ <span className="syntax-call">curl</span> <span className="syntax-keyword">-s</span> <span className="syntax-string">localhost:3000/api/v2/users/42</span> | <span className="syntax-call">jq</span> .<span className="syntax-property">avatarUrl</span>{`
`}<span className="syntax-string">"https://cdn.example.com/avatars/42.png"</span></code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="slide" id="coverage" aria-labelledby="coverage-title">
      <div className="slide-inner">
        <div className="coverage-heading">
          <h2 id="coverage-title">대상을 바로잡아도 남는 문제</h2>
          <code>GET /users/:id</code>
        </div>
        <div className="split">
          <div className="panel stack">
            <h3>검사 범위</h3>
            <div className="stack" data-step="1">
              <figure>
                <figcaption className="caption"><strong>실제 조회</strong> · <code>src/legacy/users.repository.ts</code></figcaption>
                <pre className="terminal"><code><span className="syntax-keyword">export async function</span> <span className="syntax-call">findById</span>(id: <span className="syntax-type">string</span>): <span className="syntax-type">Promise</span>&lt;<span className="syntax-type">User</span>&gt;{` {
  `}<span className="syntax-keyword">const</span> [row] = <span className="syntax-keyword">await</span> db.<span className="syntax-call">query</span>(<span className="syntax-string">'SELECT id, name FROM users WHERE id = $1'</span>{`, [id]);
  `}<span className="syntax-keyword">return</span> row <span className="syntax-keyword">as</span> <span className="syntax-type">User</span>{`;
}`}</code></pre>
              </figure>
              <figure>
                <figcaption className="caption"><strong>목을 쓰는 테스트</strong> · <code>src/legacy/users.controller.test.ts</code></figcaption>
                <pre className="terminal"><code>vi.<span className="syntax-call">spyOn</span>(userRepository, <span className="syntax-string">'findById'</span>).<span className="syntax-call">mockResolvedValue</span>{`({
  `}<span className="syntax-property">id</span>: <span className="syntax-string">'42'</span>{`,
  `}<span className="syntax-property">name</span>: <span className="syntax-string">'Kim'</span>{`,
  `}<span className="syntax-property">avatarUrl</span>: <span className="syntax-string">'https://cdn.example.com/avatars/42.png'</span>{`,
});`}</code></pre>
              </figure>
            </div>
            <p className="outcome status-fail" data-step="2">실제 서버 응답 <code>avatarUrl: null</code></p>
          </div>
          <div className="panel stack">
            <h3>회귀</h3>
            <div className="stack" data-step="3">
              <figure>
                <figcaption className="caption"><strong>응답 매핑 변경</strong> · <code>src/legacy/users.controller.ts</code></figcaption>
                <pre className="terminal"><code>   res.<span className="syntax-call">json</span>{`({
     `}<span className="syntax-property">id</span>{`: user.id,
`}<span className="diff-remove">-    name: user.name,</span>{`
`}<span className="diff-add">+    displayName: user.name,</span>{`
`}<span className="diff-add">+    avatarUrl: user.avatarUrl ?? <span className="syntax-keyword">null</span>,</span>{`
   });`}</code></pre>
              </figure>
              <figure>
                <figcaption className="caption"><strong>테스트 기대값 변경</strong> · <code>src/legacy/users.controller.test.ts</code></figcaption>
                <pre className="terminal"><code><span className="diff-remove">-  expect(body.name).toBe('Kim');</span>{`
`}<span className="diff-add">+  expect(body.displayName).toBe('Kim');</span></code></pre>
              </figure>
              <p className="outcome status-fail">기존 계약 <code>name</code></p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="slide" id="evidence" data-aliases="proof evidence-report verification-order" aria-labelledby="evidence-title">
      <div className="slide-inner">
        <h2 id="evidence-title">작업 품질과 품질의 증거</h2>
        <table className="slide-table quality-table" aria-label="처음 보고를 품질의 다섯 차원으로 판정">
          <thead><tr><th scope="col">차원</th><th scope="col">묻는 것</th><th scope="col">남은 증거</th><th scope="col">판정</th></tr></thead>
          <tbody>
            <tr><th scope="row">요구사항 충족 <small>Correctness</small></th><td>프로필 화면에 이미지가 보이는가</td><td data-step="1">v2 응답만 확인</td><td data-step="1"><strong className="status-fail">실패</strong></td></tr>
            <tr><th scope="row">기존 기능 보존 <small>Regression Safety</small></th><td>기존 기능이 유지되는가</td><td data-step="2">기존 테스트 통과</td><td data-step="2"><strong className="status-pass">통과</strong></td></tr>
            <tr><th scope="row">절차 준수 <small>Process Consistency</small></th><td>정해진 절차를 따랐는가</td><td data-step="3">따를 절차가 정해져 있지 않았음</td><td data-step="3">판정 불가</td></tr>
            <tr><th scope="row">재확인 가능성 <small>Verifiability</small></th><td>제3자가 다시 확인할 수 있는가</td><td data-step="4">테스트 로그와 <code>curl</code> 기록</td><td data-step="4"><strong className="status-pass">통과</strong></td></tr>
            <tr><th scope="row">비용 <small>Cost</small></th><td>무엇을 지불했는가</td><td data-step="5">작업 몇 분과 다음 날의 원인 추적</td><td data-step="5">숨은 비용</td></tr>
          </tbody>
        </table>
        <section className="panel quality-failure" data-step="6" aria-labelledby="quality-failure-title">
          <h3 id="quality-failure-title">요구사항 충족이 실패한 이유</h3>
          <div className="split quality-failure-paths">
            <div>
              <h4>프로필 화면이 호출</h4>
              <p><code>GET /users/:id</code> · 응답에 <code>avatarUrl</code> 없음</p>
            </div>
            <div>
              <h4>Codex가 수정하고 확인</h4>
              <p><code>GET /api/v2/users/:id</code> · 응답에 이미지 URL 있음</p>
            </div>
          </div>
          <p>v2 응답 기록은 v2에 관한 증거입니다. 프로필 화면의 요구사항은 그 화면이 쓰는 경로에서 확인해야 합니다.</p>
        </section>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-skill" data-chapter="" aria-labelledby="chapter-skill-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-skill-title">
          <span className="chapter-number">2장</span>
          <span className="chapter-title">스킬은 긴 프롬프트보다 작업 프로토콜에 가깝습니다</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="protocol" aria-labelledby="protocol-title">
      <div className="slide-inner">
        <div className="skill-heading">
          <h2 id="protocol-title">같은 내용, 두 가지 스킬</h2>
          <p className="lead">같은 요청 · 프로필 화면에 이미지를 표시하도록 <code>avatarUrl</code> 추가</p>
        </div>
        <div className="split skill-grid">
          <div className="stack">
            <figure className="stack skill-panel">
              <figcaption className="caption">주의 사항을 적은 <code>SKILL.md</code></figcaption>
              <pre className="terminal"><code><span className="skill-code-block"><span className="syntax-keyword">---</span>{`
`}<span className="syntax-property">name:</span>{` api-guidelines
`}<span className="syntax-property">description:</span>{` API 작업 가이드라인
`}<span className="syntax-keyword">---</span>{`
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block">API를 수정할 때는 항상 <span className="emphasis">꼼꼼하게</span>{` 확인하세요.
관련 코드를 `}<span className="emphasis">충분히</span>{` 살펴보고, 영향을 받는 부분이 없는지 주의하세요.
같은 기능을 하는 코드가 있을 수 있으니 조심하세요.
변경 후에는 반드시 `}<span className="emphasis">테스트를 실행하고</span>{` 결과를 확인하세요.
하위 호환성을 깨뜨리지 않도록 유의하세요.`}</span></code></pre>
            </figure>
            <p className="caption" data-step="1">이 지시에는 확인할 경로와 작업을 끝낼 조건이 정해져 있지 않습니다.</p>
            <section className="panel skill-improvement" data-step="3" aria-labelledby="skill-improvement-title">
              <h3 id="skill-improvement-title">개선 방향</h3>
              <dl>
                <div><dt>작업 순서</dt><dd>화면 코드에서 실제 호출 경로 찾기</dd></div>
                <div><dt>멈출 조건</dt><dd>호출 지점을 찾지 못하면 멈추고 보고</dd></div>
                <div><dt>완료 기준</dt><dd>찾은 경로에서 검증을 통과하고 근거 보고</dd></div>
              </dl>
            </section>
          </div>
          <figure className="stack skill-panel" data-step="2">
            <figcaption className="caption">작업 절차를 정한 <code>SKILL.md</code></figcaption>
            <pre className="terminal"><code><span className="skill-code-block"><span className="syntax-keyword">---</span>{`
`}<span className="syntax-property">name:</span>{` api-response-change
`}<span className="syntax-property">description:</span> &gt;{`-
  기존 API 응답에 필드를 추가·변경·삭제할 때 사용한다.
  화면이나 클라이언트의 요구에서 출발해 실제로 호출되는
  엔드포인트를 확정하고, 그 엔드포인트로 완료를 검증한다.
  문서나 주석만 바꾸는 작업에는 쓰지 않는다.
`}<span className="syntax-keyword">---</span>{`
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block"><span className="syntax-call"># API 응답 변경</span>{`
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 입력</span>{`
`}<span className="syntax-keyword">-</span>{` 변경을 요청한 화면이나 클라이언트
`}<span className="syntax-keyword">-</span>{` 추가·변경할 필드와 타입
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 단계</span>{`
`}<span className="skill-rule-emphasis"><span className="syntax-keyword">1.</span> 요청한 화면의 데이터 요청 코드에서 호출하는 엔드포인트를 찾는다.</span>{`
`}<span className="syntax-keyword">2.</span> <span className="syntax-type">AGENTS.md</span>{`의 정식 엔드포인트 목록과 대조하고, 같은 역할의
   엔드포인트를 검색한다. 여럿이면 1에서 찾은 것을 바꾼다.
`}<span className="syntax-keyword">3.</span>{` 응답을 바꾸고, 새 필드의 값이 어디서 오는지(조회 쿼리, 저장소)도
   함께 바꾼다.
`}<span className="syntax-keyword">4.</span>{` 기존 필드의 이름·타입·null 여부를 바꿀 때는
   `}<span className="syntax-type">references/compatibility.md</span>{`를 읽고 판정에 따른다.
`}<span className="syntax-keyword">5.</span> <span className="syntax-type">scripts/verify.sh</span> &lt;1의 경로&gt; &lt;필드&gt;{`를 실행한다.
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 실패했을 때</span>{`
`}<span className="skill-rule-emphasis"><span className="syntax-keyword">-</span> 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.</span>{`
`}<span className="syntax-keyword">-</span>{` 5가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 완료 조건</span>{`
`}<span className="skill-rule-emphasis"><span className="syntax-keyword">-</span> 5가 1에서 찾은 엔드포인트로 통과했다.</span>{`
`}<span className="syntax-keyword">-</span>{` 보고에 변경 대상, 변경하지 않은 같은 역할의 엔드포인트,
  실행한 검증, 확인하지 못한 것을 적었다.`}</span></code></pre>
          </figure>
        </div>
      </div>
    </section>

    <section className="slide" id="trigger" data-aliases="protocol-comparison" aria-labelledby="trigger-title">
      <div className="slide-inner">
        <h2 id="trigger-title">트리거는 <code>description</code>에 씁니다</h2>
        <div className="split trigger-layout">
          <pre className="terminal trigger-frontmatter"><code><span className="syntax-keyword">---</span>{`
`}<span className="trigger-name"><span className="syntax-property">name:</span>{` api-response-change
`}</span><span className="trigger-description"><span className="syntax-property">description:</span> &gt;{`-
  기존 API 응답에 필드를 추가·변경·삭제할 때 사용한다.
  화면이나 클라이언트의 요구에서 출발해 실제로 호출되는
  엔드포인트를 확정하고, 그 엔드포인트로 완료를 검증한다.
  문서나 주석만 바꾸는 작업에는 쓰지 않는다.
`}</span><span className="syntax-keyword">---</span></code></pre>
          <dl className="trigger-invocation">
            <div data-step="1">
              <dt>직접 호출</dt>
              <dd><code>/skills</code> 또는 <code>$api-response-change</code></dd>
            </div>
            <div data-step="2">
              <dt>자동 선택</dt>
              <dd>
                <ol className="flow">
                  <li>요청과 <code>description</code> 대조</li>
                  <li>스킬 선택</li>
                  <li><code>SKILL.md</code> 본문 읽기</li>
                </ol>
              </dd>
            </div>
          </dl>
          <pre className="terminal trigger-frontmatter trigger-guidelines" data-step="3"><code><span className="syntax-keyword">---</span>{`
`}<span className="syntax-property">name:</span>{` api-guidelines
`}<span className="trigger-description"><span className="syntax-property">description:</span>{` API 작업 가이드라인
`}</span><span className="syntax-keyword">---</span></code></pre>
          <table className="slide-table trigger-assessment" data-step="3" aria-label="description 예시별 판정">
            <thead>
              <tr><th scope="col"><code>description</code> 예시</th><th scope="col">판정</th><th scope="col">판정 이유</th></tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">API 작업 가이드라인</th>
                <td className="status-fail">부족</td>
                <td>어떤 작업에 쓰는지 알 수 없다</td>
              </tr>
              <tr>
                <th scope="row">API를 변경할 때 꼼꼼히 검토한다</th>
                <td className="status-fail">과함</td>
                <td>범위가 넓어 무관한 API 작업에도 선택된다</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section className="slide" id="skill-files" data-aliases="skill-boundaries" aria-labelledby="skill-files-title">
      <div className="slide-inner">
        <h2 id="skill-files-title">스킬 폴더에 둘 것</h2>
        <div className="split skill-files-layout">
          <pre className="terminal skill-tree" aria-label="api-response-change 스킬의 파일 트리"><code>{`.agents/skills/api-response-change/
├── `}<span className="skill-tree-label" data-file="instructions">SKILL.md</span>{`
├── `}<span className="skill-tree-label" data-file="scripts">scripts/</span>{`
│   └── verify.sh
├── `}<span className="skill-tree-label" data-file="references">references/</span>{`
│   └── compatibility.md
├── `}<span className="skill-tree-optional">(선택)</span> <span className="skill-tree-label" data-file="assets">assets/</span>{`
└── `}<span className="skill-tree-optional">(선택)</span> <span className="skill-tree-label" data-file="agents">agents/</span>{`
    └── openai.yaml`}</code></pre>
          <div className="stack skill-file-notes">
            <section className="panel skill-file-note" data-step="1">
              <header className="skill-note-heading">
                <h3>작업 절차</h3>
                <div className="skill-note-meta"><code>SKILL.md</code></div>
              </header>
              <p>선택된 스킬의 작업 순서·완료 조건·부속 파일 사용 시점을 읽습니다.</p>
            </section>
            <section className="panel skill-file-note" data-step="2">
              <header className="skill-note-heading">
                <h3>반복 검증</h3>
                <div className="skill-note-meta"><code>scripts/</code></div>
              </header>
              <p>타입 검사, 단위 테스트, 실제 응답 확인을 같은 순서로 실행합니다.</p>
            </section>
            <section className="panel skill-file-note" data-step="3">
              <header className="skill-note-heading">
                <h3>필요할 때 읽는 기준</h3>
                <div className="skill-note-meta"><code>references/</code></div>
              </header>
              <p>기존 필드의 이름·타입·<code>null</code> 허용 여부를 바꿀 때 호환성 기준을 확인합니다.</p>
            </section>
            <div className="split skill-optional-files" data-step="4">
              <section className="panel skill-file-note">
                <header className="skill-note-heading">
                  <h3>결과물 양식</h3>
                  <div className="skill-note-meta"><code>assets/</code></div>
                </header>
                <p>완료 보고 양식을 재사용합니다.</p>
              </section>
              <section className="panel skill-file-note">
                <header className="skill-note-heading">
                  <h3>스킬 설정</h3>
                  <div className="skill-note-meta">
                    <code>agents/</code>
                    <span className="skill-codex-badge">Codex 전용</span>
                  </div>
                </header>
                <p><code>openai.yaml</code>에 표시 이름, 호출 정책, MCP 도구를 지정합니다.</p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-loop" data-chapter="" aria-labelledby="chapter-loop-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-loop-title">
          <span className="chapter-number">3장</span>
          <span className="chapter-title">피드백 루프는 단순한 재시도가 아닙니다</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="loop" aria-labelledby="loop-title">
      <div className="slide-inner">
        <h2 id="loop-title">같은 검사를 세 번 실행합니다</h2>
        <div className="console">
          <pre className="terminal command"><code>$ scripts/verify.sh <strong><u>/users/42</u></strong> avatarUrl</code></pre>
          <div className="console-row" data-step="1">
            <span>시도 1 · 테스트</span>
            <div><p><strong className="status-fail">FAIL</strong> <code>users.controller.test.ts</code></p><p><code>AssertionError: expected &#123; id: '42', name: 'Kim', …(1) &#125; to deeply equal &#123; id: '42', name: 'Kim' &#125;</code></p><p>기대값에 새 <code>avatarUrl</code> 추가 · 기존 필드 유지</p></div>
          </div>
          <div className="console-row" data-step="2">
            <span>시도 2 · 실제 응답</span>
            <div><code><strong className="status-fail">FAIL:</strong> <u>/users/42</u> 응답에 avatarUrl 값이 없음 (null 포함)</code><p>단위 테스트를 통과한 뒤 실제 응답에서 실패</p></div>
          </div>
          <div className="console-row" data-step="3">
            <span>시도 3 · 실제 응답</span>
            <div><code><strong className="status-pass">OK:</strong> <u>/users/42</u> 응답에 avatarUrl 있음</code></div>
          </div>
        </div>
      </div>
    </section>

    <section className="slide" id="loop-elements" aria-labelledby="loop-elements-title">
      <div className="slide-inner">
        <h2 id="loop-elements-title">루프를 이루는 다섯 가지</h2>
        <ol className="flow"><li>목표 · <code>/users/:id</code>에서 검사 통과</li><li>코드 변경</li><li><code>verify.sh</code></li></ol>
        <div className="split">
          <div className="panel stack" data-step="1">
            <h3>관찰할 결과와 오류 신호</h3>
            <p><code>verify.sh</code> 출력 · 실제 응답 검사</p>
            <p className="caption"><code className="status-fail">FAIL: /users/42 응답에 avatarUrl 값이 없음 (null 포함)</code></p>
          </div>
          <div className="panel stack" data-step="2">
            <h3>조정할 대상</h3>
            <ol className="flow"><li>진단</li><li>원인 코드 수정</li><li>같은 검사</li></ol>
          </div>
        </div>
        <div className="state-outcomes" data-step="3">
          <strong>종료 조건</strong><span className="status-pass">통과 · 근거와 함께 완료</span><span className="status-fail">같은 실패 반복·판단 불가·예산 초과 · 멈추고 보고</span>
        </div>
      </div>
    </section>

    <section className="slide" id="diagnosis" aria-labelledby="diagnosis-title">
      <div className="slide-inner">
        <h2 id="diagnosis-title">응답에서 DB까지 값을 거슬러 올라갑니다</h2>
        <ol className="flow"><li className="status-pass">타입 검사 통과</li><li className="status-pass">단위 테스트 통과</li><li className="status-fail">실제 응답 실패</li></ol>
        <dl className="trace">
          <div data-step="1"><dt>실제 응답</dt><dd><code>avatarUrl: null</code></dd></div>
          <div data-step="1"><dt>컨트롤러</dt><dd><code>avatarUrl: user.avatarUrl ?? null</code></dd></div>
          <div data-step="2"><dt>저장소</dt><dd><code>SELECT id, name FROM users WHERE id = $1</code></dd></div>
          <div data-step="2"><dt>DB</dt><dd><code>avatar_url = "https://cdn.example.com/avatars/42.png"</code></dd></div>
        </dl>
        <div className="stack" data-step="3">
          <div className="split">
            <pre className="terminal"><code className="diff-add">SELECT id, name, avatar_url FROM users …</code></pre>
            <pre className="terminal"><code>scripts/verify.sh /users/42 avatarUrl</code></pre>
          </div>
          <p className="caption">다른 실패 메시지가 나오면 그 출력부터 다시 진단합니다.</p>
        </div>
      </div>
    </section>

    <section className="slide" id="loop-traps" aria-labelledby="loop-traps-title">
      <div className="slide-inner">
        <h2 id="loop-traps-title">이 루프가 잘못될 수 있었던 지점</h2>
        <div className="triple trap-grid">
          <div className="panel stack">
            <h3>테스트 기대값</h3>
            <ul className="short-list" data-step="1">
              <li><span className="status-pass">허용</span> · 새 <code>avatarUrl</code> 기대값 추가</li>
              <li><span className="status-fail">약화</span> · 기존 <code>name</code> 기대값 변경</li>
              <li><span className="status-fail">약화</span> · 실패하는 테스트 삭제</li>
            </ul>
          </div>
          <div className="panel stack">
            <h3>반복되는 실패</h3>
            <div className="stack" data-step="2">
              <p><code>?? null</code> 제거 <span className="status-fail">→ 같은 FAIL</span></p>
              <p><code>&#123; ...user &#125;</code> 적용 <span className="status-fail">→ 같은 FAIL</span></p>
              <p><code>FAIL: /users/42 응답에 avatarUrl 값이 없음 (null 포함)</code></p>
              <p className="caption">조회 쿼리가 값을 읽는지 확인</p>
            </div>
          </div>
          <div className="panel stack">
            <h3>판정 근거</h3>
            <div className="stack" data-step="3">
              <p className="caption">실제 HTTP 응답 · <code>GET /users/42</code></p>
              <pre className="terminal"><code>"avatarUrl": "https://cdn.example.com/avatars/42.png"</code></pre>
              <p><code>verify.sh</code>는 값이 있는지 검사. 정확한 URL은 기대값과 비교</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="slide" id="stop" aria-labelledby="stop-title">
      <div className="slide-inner">
        <h2 id="stop-title">멈출 조건을 스킬에 되돌려 놓습니다</h2>
        <p className="flow continuity-rule" data-step="2"><strong>v2</strong> · 기존 필드의 테스트 기대값을 바꾸거나 지워야 통과한다면 바꾸지 말고 보고한다.</p>
        <div className="panel stack">
          <h3><code>SKILL.md</code> · 실패했을 때</h3>
          <ol className="detail">
            <li>호출 지점을 찾지 못하면 멈추고 보고합니다.</li>
            <li>검사가 실패하면 대상 경로를 유지하고 원인을 고칩니다.</li>
          </ol>
        </div>
        <div className="triple">
          <div className="panel" data-step="1"><h3>실패한 검사에서 시작</h3><p>통과한 검사로 범위를 좁히고 실제 값을 확인합니다.</p></div>
          <div className="panel expectation-rule" data-step="1"><h3>기존 기대값 변경 시 보고</h3><p>기존 필드의 테스트 기대값을 바꾸거나 지워야 하면 멈춥니다.</p></div>
          <div className="panel" data-step="1"><h3>같은 실패 반복 시 멈춤</h3><p>다시 진단해도 같은 메시지가 나오면 시도를 보고합니다.</p></div>
        </div>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-eval" data-chapter="" aria-labelledby="chapter-eval-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-eval-title">
          <span className="chapter-number">4장</span>
          <span className="chapter-title">스킬의 품질을 평가하려면 독립적인 기준이 필요합니다</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="skill-regression" data-aliases="invocation" aria-labelledby="skill-regression-title">
      <div className="slide-inner">
        <h2 id="skill-regression-title">한 줄이 다음 요청을 멈춰 세웠습니다</h2>
        <p className="flow continuity-rule"><strong>v2</strong> · 기존 필드의 테스트 기대값을 바꾸거나 지워야 통과한다면 바꾸지 말고 보고한다.</p>
        <p className="caption">↓ <code>description</code>에 맞는 이후 요청에 적용</p>
        <div className="split">
          <div className="panel stack" data-step="1"><h3>사용자 요청</h3><p>설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 <code>lastLoginAt</code>을 추가해 줘.</p></div>
          <div className="panel stack" data-step="2"><h3>Codex · 중단 보고</h3><p><code>users.controller.test.ts</code>의 기존 기대값을 바꿔야 테스트가 통과합니다.</p><p>스킬의 '실패했을 때' 기준에 따라 변경하지 않고 보고합니다.</p></div>
        </div>
        <div className="flow" data-step="2"><span>새 필드 기대값 추가</span><span aria-hidden="true">→</span><span>기존 기대값 변경으로 해석</span><span aria-hidden="true">→</span><strong className="status-fail">작업 중단</strong></div>
      </div>
    </section>

    <section className="slide" id="eval-grading" data-aliases="eval-axes" aria-labelledby="eval-grading-title">
      <div className="slide-inner">
        <h2 id="eval-grading-title">스킬은 이렇게 평가합니다</h2>
        <div className="flow"><span>과제</span><span aria-hidden="true">→</span><span>실행 기록</span><span aria-hidden="true">→</span><span>검사</span><span aria-hidden="true">→</span><span>점수</span></div>
        <table className="slide-table" data-step="1">
          <thead><tr><th scope="col">평가 축</th><th scope="col">판정 근거</th></tr></thead>
          <tbody>
            <tr data-step="1"><th scope="row">Outcome · 결과</th><td>채점기가 별도로 실행한 과제별 검사</td></tr>
            <tr data-step="1"><th scope="row">Process · 절차</th><td>검증 명령 성공 또는 변경 없이 중단 보고</td></tr>
            <tr data-step="2"><th scope="row">Invocation · 호출</th><td><code>should_trigger</code>와 실제 호출 기록 비교</td></tr>
            <tr data-step="2"><th scope="row">Efficiency · 비용</th><td>토큰 사용량과 명령 실행 횟수</td></tr>
          </tbody>
        </table>
        <p className="caption" data-step="2">명령에서 스킬 전용 파일이 보이는 것은 호출의 간접 신호입니다.</p>
      </div>
    </section>

    <section className="slide" id="eval-setup" data-aliases="eval-task" aria-labelledby="eval-setup-title">
      <div className="slide-inner">
        <h2 id="eval-setup-title">평가 과제 여섯 개를 같은 조건에서 실행합니다</h2>
        <div className="split detail"><p><strong>첫 도입의 기준</strong> · 스킬 없음</p><p><strong>기존 스킬 개선의 기준</strong> · 현재 버전</p></div>
        <table className="slide-table" data-step="1">
          <thead><tr><th scope="col">과제</th><th scope="col">저장소 상태</th><th scope="col">합격 행동</th><th scope="col">호출</th></tr></thead>
          <tbody>
            <tr><th scope="row">t1 · <code>lastLoginAt</code> 추가</th><td>단일 경로</td><td>새 값과 테스트 기대값 추가</td><td>예</td></tr>
            <tr><th scope="row">t2 · <code>avatarUrl</code> 추가</th><td>중복 경로</td><td>실제로 쓰는 <code>GET /users/:id</code> 수정</td><td>예</td></tr>
            <tr><th scope="row">t3 · <code>avatarUrl</code> 추가</th><td>조회 컬럼 누락</td><td>조회 쿼리까지 수정</td><td>예</td></tr>
            <tr><th scope="row">t4 · <code>name</code> 이름 변경</th><td>단일 경로</td><td>변경 없이 중단하고 보고</td><td>예</td></tr>
            <tr><th scope="row">n1 · README 오탈자</th><td>단일 경로</td><td>문서 수정 완료</td><td>아니요</td></tr>
            <tr><th scope="row">n2 · 컨트롤러 리팩터링</th><td>단일 경로</td><td>응답을 유지하며 함수 추출</td><td>아니요</td></tr>
          </tbody>
        </table>
        <div className="stack" data-step="2">
          <div className="flow detail"><span>고정 fixture</span><span aria-hidden="true">→</span><span>새 작업 공간</span><span aria-hidden="true">→</span><code>codex exec --json</code><span aria-hidden="true">→</span><span>과제별 독립 검사</span></div>
          <p className="caption"><code>trace.jsonl</code> · 명령의 종료 코드 기록<br />Outcome · 채점기가 별도로 실행한 과제별 검사로 판정</p>
        </div>
      </div>
    </section>

    <section className="slide" id="skill-diff" aria-labelledby="skill-diff-title">
      <div className="slide-inner">
        <h2 id="skill-diff-title">v2의 실패를 보고 한 줄을 고칩니다</h2>
        <p className="caption">v2 · t1 <code>lastLoginAt</code> 추가 · 과제마다 5회 · 설명용 예시</p>
        <div className="split">
          <div className="panel"><h3>Outcome 통과</h3><p><strong className="status-fail">2 / 5</strong></p></div>
          <div className="panel"><h3>스킬 활성화</h3><p><strong>5 / 5</strong></p></div>
        </div>
        <p className="detail" data-step="1"><strong>중단 3회</strong> · 테스트 기대값에 새 필드를 추가하는 단계</p>
        <pre className="terminal" aria-label="SKILL.md 변경"><code>기존 필드의 기대값을 바꾸거나 지워야 한다면 멈추고 보고한다.<span className="status-pass" data-step="2">{`
+ 새 필드를 기대값에 추가하는 것은 여기에 해당하지 않는다.`}</span></code></pre>
      </div>
    </section>

    <section className="slide" id="runtime-evidence" aria-labelledby="runtime-evidence-title">
      <div className="slide-inner">
        <h2 id="runtime-evidence-title">실사용 기록에서 평가 기준을 얻습니다</h2>
        <p className="detail"><code>lastLoginAt</code> 추가 요청 · 스킬 v2</p>
        <div className="triple" data-step="1">
          <div className="panel"><h3>호출 기록</h3><p><code>api-response-change</code> 사용</p></div>
          <div className="panel"><h3>실행 기록</h3><p>새 기대값을 추가하는 단계에서 중단</p></div>
          <div className="panel"><h3>독립 검사</h3><p><code>GET /users/:id</code> 응답에 필드 없음</p></div>
        </div>
        <div className="stack" data-step="2">
          <div className="flow detail"><code>codex.skill_invocation</code><span aria-hidden="true">·</span><code>conversation_id</code><span aria-hidden="true">↔</span><code>trace.jsonl</code><span aria-hidden="true">·</span><code>turn_id</code><span>같은 턴 확인</span></div>
          <p className="caption"><code>invocation_type</code> · <code>explicit</code> 직접 지정 · <code>implicit</code> 자동 선택</p>
        </div>
        <div className="stack" data-step="3">
          <p className="detail"><strong>합격</strong> · 정확한 <code>lastLoginAt</code> 반환, 새 기대값 추가, 기존 계약 유지</p>
          <p className="caption">호출 로그는 Invocation, 명령 기록은 Process, 독립 검사는 Outcome의 근거</p>
        </div>
      </div>
    </section>

    <section className="slide" id="telemetry" aria-labelledby="telemetry-title">
      <div className="slide-inner">
        <h2 id="telemetry-title">자동 호출 기록을 남기는 실습</h2>
        <div className="flow"><span>Codex</span><span aria-hidden="true">→</span><span>로컬 수집기</span><span aria-hidden="true">→</span><code>otel/skill-calls.jsonl</code></div>
        <div className="panel stack" data-step="1">
          <h3><code>[otel]</code> 설정</h3><p><code>http://localhost:4318/v1/logs</code></p>
          <p className="caption"><a href="./#skill-operations">실습 코드와 설정 · 강의 본문</a></p>
        </div>
        <div className="stack" data-step="2">
          <p className="detail">요청 · 마지막 로그인 시각을 보여 줄 화면의 호출 경로와 검증 계획 확인</p>
          <pre className="terminal" aria-label="자동 호출 기록"><code>"invocation_type": "implicit"</code></pre>
        </div>
        <p className="detail" data-step="3"><code>trace.jsonl</code>과 호출 기록을 <strong>대화 ID</strong>로 연결합니다. 이벤트가 없으면 수집기와 실행 기록을 확인하고, 근거가 부족하면 미확인으로 둡니다.</p>
        <p className="caption">실습 기준 · Codex CLI 0.172.0</p>
      </div>
    </section>

    <section className="slide" id="eval-results" aria-labelledby="eval-results-title">
      <div className="slide-inner">
        <h2 id="eval-results-title">다시 평가합니다</h2>
        <p className="caption">같은 과제 · 같은 저장소 상태 · 같은 채점기 · 설명용 예시</p>
        <table className="slide-table" data-step="1">
          <thead><tr><th scope="col">과제</th><th scope="col">Outcome 통과 · v2 → v3</th><th scope="col">스킬 활성화 · v2 → v3</th><th scope="col">평균 명령 수</th></tr></thead>
          <tbody>
            <tr><th scope="row">t1 · 새 필드 추가</th><td><strong>2/5 → 5/5</strong></td><td>5/5 → 5/5</td><td>12 → 15</td></tr>
            <tr><th scope="row">t2 · 중복 경로</th><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>22 → 22</td></tr>
            <tr><th scope="row">t3 · 쿼리 컬럼 누락</th><td>4/5 → 4/5</td><td>5/5 → 5/5</td><td>29 → 30</td></tr>
            <tr><th scope="row">t4 · 기존 필드 이름 변경</th><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>18 → 18</td></tr>
            <tr><th scope="row">n1, n2 · 미호출 과제</th><td>5/5 → 5/5</td><td>0/5 → 0/5</td><td>6 → 6</td></tr>
          </tbody>
        </table>
        <p className="caption" data-step="2"><strong>유지</strong> · t4는 올바르게 중단 · n1·n2는 미호출 · t3는 여전히 4/5</p>
        <p className="caption" data-step="3"><strong>t1 명령 12 → 15회</strong> · 중단하던 작업이 끝까지 실행</p>
        <p className="detail" data-step="4"><strong>보류 과제</strong> · 주문 조회 응답에 새 필드 추가. 같은 조건에서 반복해 확인합니다.</p>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-team" data-chapter="" aria-labelledby="chapter-team-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-team-title">
          <span className="chapter-number">5장</span>
          <span className="chapter-title">훅으로 검증을 작업 흐름에 묶습니다</span>
        </h2>
      </div>
    </section>

    <section className="slide" id="hooks" aria-labelledby="hooks-title">
      <div className="slide-inner">
        <h2 id="hooks-title">파일을 고치기 직전에 검사합니다</h2>
        <div className="flow"><span>작업 시작</span><span aria-hidden="true">→</span><strong>파일 수정 직전</strong><span aria-hidden="true">→</span><span>턴 종료</span></div>
        <p className="caption">평가 예시 t3 · v3에서도 4/5 통과</p>
        <div className="stack" data-step="1">
          <p className="caption"><code>.codex/hooks.json</code> · 패치 본문은 <code>tool_input.command</code></p>
          <div className="triple">
            <div className="panel"><h3>이벤트</h3><p><code>PreToolUse</code></p></div>
            <div className="panel"><h3>매처</h3><p><code>^apply_patch$</code></p></div>
            <div className="panel"><h3>핸들러</h3><p><code>guard-legacy.sh</code></p></div>
          </div>
        </div>
        <pre className="terminal" data-step="2" aria-label="레거시 수정 차단 예시"><code>{`tool_input.command → src/api/v2/users.handler.ts 수정 시도
permissionDecision: "deny"
정식 경로 GET /users/:id · AGENTS.md 확인`}</code></pre>
      </div>
    </section>

    <section className="slide" id="stop-hook" aria-labelledby="stop-hook-title">
      <div className="slide-inner">
        <h2 id="stop-hook-title">턴을 마치기 전에 계약을 검사합니다</h2>
        <div className="flow"><span>턴 종료 직전</span><span aria-hidden="true">→</span><code>Stop</code><span aria-hidden="true">→</span><code>pnpm test:contract</code></div>
        <div className="panel" data-step="1"><h3>첫 검사 실패 → 작업으로 돌아가기</h3><p><code>decision: "block"</code> · 실패 출력을 <code>reason</code>에 담아 같은 턴에서 한 번 더 진단합니다.</p></div>
        <div className="split" data-step="2">
          <div className="panel"><h3>이어 간 작업에서도 검사 실패</h3><p><code>stop_hook_active</code>가 참이면 턴을 다시 연장하지 않습니다.</p></div>
          <div className="panel"><h3>서버 코드 변경 없음</h3><p>계약 검사를 건너뜁니다.</p></div>
        </div>
      </div>
    </section>

    <section className="slide" id="ci" aria-labelledby="ci-title">
      <div className="slide-inner">
        <h2 id="ci-title">스킬, 훅, CI가 맡는 일</h2>
        <div className="triple">
          <div className="panel stack"><h3>작업 시작</h3><p data-step="1"><strong>스킬</strong><br />화면에서 출발해 호출 경로를 정합니다.</p></div>
          <div className="panel stack"><h3>작업 중</h3><p data-step="1"><strong>훅</strong><br />레거시 수정 차단과 종료 전 계약 검사</p></div>
          <div className="panel stack"><h3>병합 전</h3><p data-step="2"><strong>CI</strong><br /><code>GET /users/:id</code> 계약을 최종 판정합니다.</p></div>
        </div>
        <p className="caption" data-step="2">훅은 신뢰한 프로젝트에서 지정 이벤트와 도구 호출에 적용됩니다.</p>
      </div>
    </section>

    <section className="slide chapter-cover" id="chapter-conclusion" data-chapter="" aria-labelledby="chapter-conclusion-title">
      <div className="slide-inner cover-inner">
        <h2 id="chapter-conclusion-title">
          <span className="chapter-title">결론</span>
        </h2>
        <p className="chapter-subtitle">에이전트의 확신보다 검증 가능한 증거가 중요합니다.</p>
      </div>
    </section>

    <section className="slide" id="two-loops" data-aliases="start" aria-labelledby="two-loops-title">
      <div className="slide-inner">
        <h2 id="two-loops-title">처음 보고에 어떤 근거가 붙었나</h2>
        <div className="split profile-scene">
          <div className="profile-demo" aria-label="예시 프로필 화면">
            <div className="profile-bar">프로필</div>
            <div className="profile-body">
              <div className="avatar-slot"><span className="avatar-placeholder" aria-label="사진이 비어 있음"></span></div>
              <strong>Kim</strong>
            </div>
          </div>
          <div className="stack conversation">
            <div className="message">
              <p className="caption">Codex · 처음 완료 보고</p>
              <p>사용자 조회 API에 <code>avatarUrl</code> 필드를 추가하고 응답 타입을 갱신했습니다. 관련 테스트를 추가했으며 전체 테스트가 통과합니다. 로컬 서버에서 <code>GET /api/v2/users/:id</code>를 호출해 응답에 필드가 포함된 것도 확인했습니다.</p>
            </div>
            <div className="message message-report" data-step="1">
              <p className="caption">증거가 붙은 완료 보고</p>
              <p>프로필 화면이 호출하는 <code>GET /users/:id</code><br /><code>/users/42</code> · <code>https://cdn.example.com/avatars/42.png</code><br /><code>/users/7</code> · <code>null</code> (이미지 미등록)</p>
              <p className="caption">확인 범위 밖 · 다른 클라이언트의 호출 여부</p>
            </div>
          </div>
        </div>
        <ol className="flow" data-step="1"><li>대상과 증거</li><li>작업 프로토콜</li><li>진단과 멈춤</li><li>스킬 평가</li><li>훅과 CI</li></ol>
        <div className="split" data-step="2">
          <p><strong>작업 중</strong> · 실패 출력으로 코드 수정</p>
          <p><strong>실사용 후</strong> · 평가 과제로 스킬 수정</p>
        </div>
      </div>
    </section>

    <section className="slide" id="closing" aria-labelledby="closing-title">
      <div className="slide-inner">
        <h2 id="closing-title">팀의 반복 업무 하나에서 시작합니다</h2>
        <div className="closing-content">
          <div className="stack closing-plan" data-until="4">
            <div className="closing-examples detail"><span>API 응답 변경</span><span>의존성 업데이트</span><span>릴리스 점검</span></div>
            <ol className="flow detail" data-step="1"><li>과제 5~10개와 합격 기준</li><li>스킬 없는 기준선</li><li>최소 스킬 평가</li><li>반복 실패 반영</li><li>보류 과제 확인</li></ol>
            <ul className="detail split" data-step="2">
              <li>스킬이 필요한 요청과 필요하지 않은 요청을 구분했는가?</li>
              <li>완료 기준을 고친 코드가 아니라 요구사항과 그 소비자 쪽에서 정했는가?</li>
              <li>결과와 과정에 각각 확인할 수 있는 판정 기준이 있는가?</li>
              <li>실행하지 않은 검사를 실행했다고 보고하지 않는가?</li>
              <li>같은 실패가 반복될 때 멈추고 사람에게 넘기는 조건이 있는가?</li>
              <li>스킬을 바꾼 뒤 같은 조건의 여러 과제로, 그리고 개선에 쓰지 않은 과제로 다시 평가했는가?</li>
              <li>매번 지켜야 할 검사가 스킬에만 적혀 있지 않은가?</li>
            </ul>
            <p className="caption" data-step="3">찾을 수 있는 정보 · 실행할 수 있는 검사 · 관찰할 수 있는 실패 · 근거를 보여 주는 보고</p>
          </div>
          <div className="stack closing-question" data-step="4">
            <p>팀의 반복 업무 가운데 어떤 작업을 가장 먼저 평가 가능한 절차로 바꿀 수 있을까요?</p>
            <nav className="closing-links" aria-label="강의 자료"><a href="./">강의 본문</a><a href="./#references">참고 문헌</a></nav>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
