import type { ReactNode } from 'react';
import {
  Caption, ChapterCover, CodeBlock, Columns, Flow, Message, Panel, ProfilePreview, QrLink, Slide, SlideTable,
} from './slide-ui.tsx';
import { SkillFilesSlide } from './skill-files-slide.tsx';

const NOTES_URL = 'https://brainz-thbak.github.io/ai-skills-and-loop-lecture/';

export function Slides({ agenda }: { agenda?: ReactNode }) {
  return (
    <>
      <Slide id="intro" chapter="표지" title={<><span>스킬과 피드백 루프로</span> <span>품질 높이기</span></>} titleAs="h1" cover="intro">
        <p>실제 실행 결과로 작업을 검증하고, 같은 과제로 스킬의 개선을 평가합니다.</p>
        <div className="qr-links">
          <QrLink href={NOTES_URL} label="강의 노트" />
        </div>
      </Slide>

      <Slide id="agenda" chapter="목차" title="목차">
        <nav className="agenda-index" aria-labelledby="agenda-title">
          <p className="agenda-column-label" aria-hidden="true">시작 페이지</p>
          <ol className="agenda-list" id="agenda-list">{agenda}</ol>
        </nav>
      </Slide>

      <ChapterCover id="chapter-overview" title="들어가기 전에" />

      <Slide id="request" title="프로필 화면에 이미지가 보이게 해 주세요" titleAs="h1">
        <Columns className="profile-scene">
          <ProfilePreview alertStep={3} />
          <div className="stack conversation">
            <Message step={1}>
              <h3>사용자 · 작업 요청</h3>
              <p>프로필 화면에 이미지가 보이도록 사용자 조회 API에 <code>avatarUrl</code>을 추가해 줘.</p>
            </Message>
            <Message variant="report" step={2}>
              <h3>Codex · 완료 보고</h3>
              <p>사용자 조회 API에 <code>avatarUrl</code> 필드를 추가하고 응답 타입을 갱신했습니다. 관련 테스트를 추가했으며 전체 테스트가 통과합니다. 로컬 서버에서 <code>GET /api/v2/users/:id</code>를 호출해 응답에 필드가 포함된 것도 확인했습니다.</p>
            </Message>
          </div>
          <Message variant="issue" step={3}>
            <h3>프런트엔드 개발자 · 배포 후 제보</h3>
            <p>화면에 이미지가 안 나오는데요, 응답에 <code>avatarUrl</code>이 없어요.</p>
          </Message>
        </Columns>
      </Slide>

      <Slide id="recurrence" title="화면이 쓰는 API와 고친 API가 달랐습니다">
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
        <Panel as="section" className="api-origin" step={2} aria-labelledby="api-origin-title">
          <h3 id="api-origin-title">Why?</h3>
          <ol>
            <li>같은 사용자 조회 요구</li>
            <li>여러 사람이 따로 구현</li>
            <li>역할이 겹치는 API가 남음</li>
          </ol>
        </Panel>
      </Slide>

      <ChapterCover id="chapter-evidence" number="1장" title="Prove It Works — 보고와 증거" />

      <Slide id="endpoint" title="저장소에서 실제로 일어난 일">
        <div className="route-source">
          <div className="source-file"><span>src/routes.ts · 설명용 예시</span><span>라우트 312개 · 같은 <code>users</code> 테이블 · 별도 조회 코드</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/users/:id'</span>, usersController.<span className="syntax-call">getUser</span>);</code><span className="line-flag" data-step="1">프로필 화면 · <code>legacy</code> · @deprecated</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/api/v2/users/:id'</span>, usersV2.<span className="syntax-call">getUser</span>);</code><span className="line-flag" data-step="2">Codex · <code>api/v2</code> 폴더를 따름</span></div>
          <div className="source-line"><code>router.<span className="syntax-call">get</span>(<span className="syntax-string">'/user/profile'</span>, profileController.<span className="syntax-call">getProfile</span>);</code></div>
        </div>
        <Columns className="route-evidence">
          <div className="source-branch" data-step="1">
            <Caption><strong>프로필 화면</strong> · <code>web/src/features/profile/api.ts</code></Caption>
            <CodeBlock><span className="syntax-keyword">export function</span> <span className="syntax-call">fetchUser</span>(id: <span className="syntax-type">string</span>{`) {
  `}<span className="syntax-keyword">return</span> http.<span className="syntax-call">get</span>&lt;<span className="syntax-type">UserResponse</span>&gt;(<span className="syntax-string">&#96;/users/</span>&#36;&#123;id&#125;<span className="syntax-string">&#96;</span>{`);
}`}</CodeBlock>
            <div className="response-output" data-step="3">
              <Caption>화면 경로를 별도로 확인</Caption>
              <CodeBlock>$ <span className="syntax-call">curl</span> <span className="syntax-keyword">-s</span> <span className="syntax-string">localhost:3000/users/42</span> | <span className="syntax-call">jq</span> <span className="syntax-string">'has("avatarUrl")'</span>{`
`}<strong className="status-fail">false</strong></CodeBlock>
            </div>
          </div>
          <div className="source-branch" data-step="2">
            <Caption><strong>Codex가 변경</strong> · <code>src/api/v2/users.handler.ts</code></Caption>
            <CodeBlock> <span className="syntax-keyword">export async function</span> <span className="syntax-call">getUser</span>(req: <span className="syntax-type">Request</span>, res: <span className="syntax-type">Response</span>{`) {
   `}<span className="syntax-keyword">const</span> user = <span className="syntax-keyword">await</span> usersV2Repository.<span className="syntax-call">findById</span>{`(req.params.id);
   res.`}<span className="syntax-call">json</span>{`({
     `}<span className="syntax-property">id</span>{`: user.id,
     `}<span className="syntax-property">name</span>{`: user.name,
`}<span className="diff-add">+    <span className="syntax-property">avatarUrl</span>: user.avatarUrl ?? <span className="syntax-keyword">null</span>,</span>{`
   });
 }`}</CodeBlock>
            <div className="response-output" data-step="3">
              <Caption>Codex가 직접 호출</Caption>
              <CodeBlock>$ <span className="syntax-call">curl</span> <span className="syntax-keyword">-s</span> <span className="syntax-string">localhost:3000/api/v2/users/42</span> | <span className="syntax-call">jq</span> .<span className="syntax-property">avatarUrl</span>{`
`}<span className="syntax-string">"https://cdn.example.com/avatars/42.png"</span></CodeBlock>
            </div>
          </div>
        </Columns>
      </Slide>

      <Slide id="evidence" aliases="proof evidence-report verification-order" title="작업 품질과 품질의 증거">
        <SlideTable className="quality-table" aria-label="처음 보고를 품질의 다섯 차원으로 판정" columns={['차원', '묻는 것', '남은 증거', '판정']}>
          <tr><th scope="row">요구사항 충족 <small>Correctness</small></th><td>프로필 화면에 이미지가 보이는가</td><td data-step="1">없음. v2 응답만 확인</td><td data-step="1"><strong className="status-fail">실패</strong></td></tr>
          <tr><th scope="row">기존 기능 보존 <small>Regression Safety</small></th><td>기존 기능이 유지되는가</td><td data-step="2">142개 테스트 통과</td><td data-step="2"><strong className="status-pass">통과</strong></td></tr>
          <tr><th scope="row">절차 준수 <small>Process Consistency</small></th><td>정해진 절차를 따랐는가</td><td data-step="3">따를 절차가 정해져 있지 않았음</td><td data-step="3">판정 불가</td></tr>
          <tr><th scope="row">재확인 가능성 <small>Verifiability</small></th><td>제3자가 다시 확인할 수 있는가</td><td data-step="4">테스트 로그와 <code>curl</code> 기록</td><td data-step="4"><strong className="status-pass">통과</strong></td></tr>
          <tr><th scope="row">비용 <small>Cost</small></th><td>무엇을 지불했는가</td><td data-step="5">작업 몇 분과 다음 날의 원인 추적</td><td data-step="5">숨은 비용</td></tr>
        </SlideTable>
        <Panel as="section" className="quality-failure" step={6} aria-labelledby="quality-failure-title">
          <h3 id="quality-failure-title">Verifiability는 통과, Correctness는 실패</h3>
          <p>증거가 있다는 것과 그 증거가 요구사항을 증명한다는 것은 다른 문제입니다.</p>
        </Panel>
      </Slide>

      <ChapterCover id="chapter-skill" number="2장" title="스킬 != 프롬프트 — 작업 프로토콜로 쓰기" />

      <Slide
        id="protocol"
        title="같은 내용, 두 가지 스킬"
        heading={{
          className: 'skill-heading',
          note: <p className="lead">같은 요청 · 프로필 화면에 이미지를 표시하도록 <code>avatarUrl</code> 추가</p>,
        }}
      >
        <Columns className="skill-grid">
          <div className="stack">
            <figure className="stack skill-panel">
              <Caption as="figcaption">주의 사항을 적은 <code>SKILL.md</code></Caption>
              <CodeBlock><span className="skill-code-block"><span className="syntax-keyword">---</span>{`
`}<span className="syntax-property">name:</span>{` api-guidelines
`}<span className="syntax-property">description:</span>{` API 작업 가이드라인
`}<span className="syntax-keyword">---</span>{`
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block">API를 수정할 때는 항상 <span className="emphasis">꼼꼼하게</span>{` 확인하세요.
관련 코드를 `}<span className="emphasis">충분히</span>{` 살펴보고, 영향을 받는 부분이 없는지 주의하세요.
같은 기능을 하는 코드가 있을 수 있으니 조심하세요.
변경 후에는 반드시 `}<span className="emphasis">테스트를 실행하고</span>{` 결과를 확인하세요.
하위 호환성을 깨뜨리지 않도록 유의하세요.`}</span></CodeBlock>
            </figure>
            <Caption step={1}>이 지시에는 확인할 경로와 작업을 끝낼 조건이 정해져 있지 않습니다.</Caption>
            <Panel as="section" className="skill-improvement" step={3} aria-labelledby="skill-improvement-title">
              <h3 id="skill-improvement-title">개선 방향</h3>
              <dl>
                <div><dt>작업 순서</dt><dd>화면 코드에서 실제 호출 경로 찾기</dd></div>
                <div><dt>멈출 조건</dt><dd>호출 지점을 찾지 못하면 멈추고 보고</dd></div>
                <div><dt>완료 기준</dt><dd>찾은 경로에서 검증을 통과하고 근거 보고</dd></div>
              </dl>
            </Panel>
          </div>
          <figure className="stack skill-panel" data-step="2">
            <Caption as="figcaption">작업 절차를 정한 <code>SKILL.md</code></Caption>
            <CodeBlock><span className="skill-code-block"><span className="syntax-keyword">---</span>{`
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
`}<span className="syntax-keyword">2.</span>{` 같은 역할의 엔드포인트를 검색한다. 여럿이면 1에서 찾은 것을 바꾼다.
   폴더 이름이나 @deprecated 표시는 대상을 고르는 근거로 쓰지 않는다.
`}<span className="syntax-keyword">3.</span>{` 응답을 바꾸고, 새 필드의 값이 어디서 오는지(조회 쿼리, 저장소)도
   함께 바꾼다.
`}<span className="syntax-keyword">4.</span>{` pnpm typecheck와 pnpm test를 실행하고, 실행 중인 서버에서
   1의 엔드포인트를 호출해 새 필드에 값이 있는지 확인한다.
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 실패했을 때</span>{`
`}<span className="skill-rule-emphasis"><span className="syntax-keyword">-</span> 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.</span>{`
`}<span className="syntax-keyword">-</span>{` 4가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.
`}</span><span className="skill-code-gap">{`
`}</span><span className="skill-code-block skill-rule-block"><span className="syntax-call">## 완료 조건</span>{`
`}<span className="skill-rule-emphasis"><span className="syntax-keyword">-</span> 4가 1에서 찾은 엔드포인트로 통과했다.</span>{`
`}<span className="syntax-keyword">-</span>{` 보고에 요구사항과 그것을 보인 증거, 변경 대상, 변경하지 않은 같은
  역할의 엔드포인트, 실행한 검증, 확인하지 못한 것을 적었다.`}</span></CodeBlock>
          </figure>
        </Columns>
      </Slide>

      <Slide id="trigger" aliases="protocol-comparison" title={<>트리거는 <code>description</code>에 씁니다</>}>
        <Columns className="trigger-layout">
          <CodeBlock className="trigger-frontmatter"><span className="syntax-keyword">---</span>{`
`}<span className="trigger-name"><span className="syntax-property">name:</span>{` api-response-change
`}</span><span className="trigger-description"><span className="syntax-property">description:</span> &gt;{`-
  기존 API 응답에 필드를 추가·변경·삭제할 때 사용한다.
  화면이나 클라이언트의 요구에서 출발해 실제로 호출되는
  엔드포인트를 확정하고, 그 엔드포인트로 완료를 검증한다.
  문서나 주석만 바꾸는 작업에는 쓰지 않는다.
`}</span><span className="syntax-keyword">---</span></CodeBlock>
          <dl className="trigger-invocation">
            <div data-step="1">
              <dt>직접 호출</dt>
              <dd><code>/skills</code> 또는 <code>$api-response-change</code></dd>
            </div>
            <div data-step="2">
              <dt>자동 선택</dt>
              <dd>
                <Flow as="ol">
                  <li>요청과 <code>description</code> 대조</li>
                  <li>스킬 선택</li>
                  <li><code>SKILL.md</code> 본문 읽기</li>
                </Flow>
              </dd>
            </div>
          </dl>
          <CodeBlock className="trigger-frontmatter trigger-guidelines" step={3}><span className="syntax-keyword">---</span>{`
`}<span className="syntax-property">name:</span>{` api-guidelines
`}<span className="trigger-description"><span className="syntax-property">description:</span>{` API 작업 가이드라인
`}</span><span className="syntax-keyword">---</span></CodeBlock>
          <SlideTable className="trigger-assessment" step={3} aria-label="description 예시별 판정" columns={[<><code>description</code> 예시</>, '판정', '판정 이유']}>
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
          </SlideTable>
        </Columns>
      </Slide>

      <SkillFilesSlide />

      <Slide id="skill-attach" title={<>부속 파일을 쓰도록 <code>SKILL.md</code>를 고칩니다</>}>
        <div className="attach-layout">
          <figure className="stack attach-diff">
            <Caption as="figcaption"><code>SKILL.md</code> 변경</Caption>
            <CodeBlock>{` 3. 응답을 바꾸고, 새 필드의 값이 어디서 오는지(조회 쿼리, 저장소)도
    함께 바꾼다.
`}<span className="diff-remove">{`-4. pnpm typecheck와 pnpm test를 실행하고, 실행 중인 서버에서
-   1의 엔드포인트를 호출해 새 필드에 값이 있는지 확인한다.`}</span>{`
`}<span className="diff-add attach-reference">{`+4. 기존 필드의 이름·타입·null 여부를 바꾸거나 필드를 지울 때는
+   references/compatibility.md를 읽고 판정에 따른다.`}</span>{`
`}<span className="diff-add attach-script">{`+5. scripts/verify.sh <경로> <필드>를 실행한다. <경로>는 1의 엔드포인트에
+   <필드> 값이 있는 데이터의 id를 넣은 것이다.`}</span>{`

 ## 실패했을 때
 - 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.
`}<span className="diff-remove">-- 4가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.</span>{`
`}<span className="diff-add">+- 5가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.</span>{`

 ## 완료 조건
`}<span className="diff-remove">-- 4가 1에서 찾은 엔드포인트로 통과했다.</span>{`
`}<span className="diff-add">+- 5가 1에서 찾은 엔드포인트로 통과했다.</span></CodeBlock>
          </figure>
          <div className="stack">
            <Panel step={1} heading={<><code>references/</code> · 필요한 단계에서만</>}><p>호환성 기준은 기존 필드를 바꾸거나 지우는 작업에서만 읽습니다.</p></Panel>
            <Panel step={2} heading={<><code>scripts/</code> · 매번 같은 방식으로</>}><p>매번 조합하던 검증 명령이 스크립트 호출 한 줄이 됩니다. 스크립트는 넘겨받은 경로를 그대로 믿으므로, 대상은 1단계가 정합니다.</p></Panel>
          </div>
        </div>
      </Slide>

      <ChapterCover id="chapter-loop" number="3장" title="피드백 루프 — 실패 진단과 개선" />

      <Slide id="loop-target" title="스킬을 쓰자 대상은 맞혔습니다">
        <p className="lead-line">같은 요청 · 프로필 화면에 이미지가 보이도록 사용자 조회 API에 <code>avatarUrl</code>을 추가해 줘</p>
        <figure className="stack code-figure">
          <Caption as="figcaption">Codex의 대상 확정 기록 · 스킬 1·2단계</Caption>
          <CodeBlock><span className="syntax-comment"># 1단계: 프로필 화면의 데이터 요청 코드에서 호출하는 엔드포인트를 찾는다</span>{`
$ rg -n "fetchUser" web/src/features/profile/
web/src/features/profile/ProfilePage.tsx:9:import { fetchUser } from './api';
web/src/features/profile/api.ts:1:export function fetchUser(id: string) {
`}<span data-mark="1">{`web/src/features/profile/api.ts:2:  return http.get<UserResponse>(\`/users/\${id}\`);`}</span>{`

`}<span className="syntax-comment"># 2단계: 같은 역할의 엔드포인트를 찾고, 1에서 찾은 것을 바꾼다</span>{`
$ rg -n "users/:id|user/profile" src/routes.ts
`}<span data-mark="1">{`42:router.get('/users/:id', usersController.getUser);`}</span>{`
87:router.get('/api/v2/users/:id', usersV2.getUser);
131:router.get('/user/profile', profileController.getProfile);
`}<span className="syntax-comment" data-mark="2"># 대상: GET /users/:id → src/legacy/users.controller.ts (@deprecated지만 화면이 호출)</span></CodeBlock>
        </figure>
        <p className="takeaway takeaway-fail" data-step="3">서론과 같은 실수는 없었습니다. 그런데 5단계의 <code>verify.sh</code>가 실패합니다.</p>
      </Slide>

      <Slide id="loop" aliases="loop-elements" title="실패 메시지를 따라간 세 번의 시도">
        <div className="loop-scene">
          <div className="loop-diagram" aria-label="목표에서 코드 변경, verify.sh로 이어지고 실패하면 진단을 거쳐 다시 코드 변경으로, 통과하면 종료로 가는 루프">
            <p className="loop-node loop-goal"><small>목표</small><span><code>GET /users/:id</code>로 <code>verify.sh</code> 통과</span></p>
            <span className="loop-arrow loop-arrow-goal" aria-hidden="true">↓</span>
            <p className="loop-node loop-change" data-mark="1 2"><small>조정할 대상</small><span>코드 변경 · 엔드포인트는 그대로</span></p>
            <span className="loop-arrow loop-arrow-back" aria-hidden="true">←</span>
            <p className="loop-node loop-diagnose" data-mark="1 2"><small>진단</small><span>실패 메시지에서 원인 찾기</span></p>
            <span className="loop-arrow loop-arrow-verify" aria-hidden="true">↓</span>
            <span className="loop-arrow loop-arrow-up" aria-hidden="true">↑</span>
            <p className="loop-node loop-check" data-mark="1 2 3"><small>관찰할 결과</small><span><code>verify.sh</code>의 출력</span></p>
            <span className="loop-arrow loop-arrow-fail" aria-hidden="true">→</span>
            <p className="loop-node loop-fail mark-warn" data-mark="1 2"><small>오류 신호</small><span className="status-fail">FAIL · 실패 메시지</span></p>
            <span className="loop-arrow loop-arrow-pass" aria-hidden="true">↓</span>
            <p className="loop-node loop-exit" data-mark="3"><small>종료 조건</small><span><strong className="status-pass">OK</strong>면 완료. 같은 실패 반복·판단 불가·예산 초과면 멈추고 보고</span></p>
          </div>
          <div className="stack loop-attempts">
            <CodeBlock className="command-line">$ scripts/verify.sh /users/42 avatarUrl</CodeBlock>
            <ol className="attempt-list">
              <li data-step="1">
                <h3>시도 1</h3>
                <code><span className="status-fail">FAIL</span> src/legacy/users.controller.test.ts &gt; GET /users/:id</code>
                <code>AssertionError: expected {'{'} id: '42', name: 'Kim', …(1) {'}'} to deeply equal {'{'} id: '42', name: 'Kim' {'}'}</code>
                <p>응답 전체를 비교하는 기존 테스트가 새 필드 때문에 실패 <strong>→ 기대값에 <code>avatarUrl</code> 추가, 기존 필드는 그대로</strong></p>
              </li>
              <li data-step="2">
                <h3>시도 2</h3>
                <code><span className="status-fail">FAIL:</span> /users/42 응답에 avatarUrl 값이 없음 (null 포함)</code>
                <p>조회 쿼리가 <code>avatar_url</code>을 읽지 않음 <strong>→ <code>SELECT</code>에 <code>avatar_url</code> 추가</strong></p>
              </li>
              <li data-step="3">
                <h3>시도 3</h3>
                <code><span className="status-pass">OK:</span> /users/42 응답에 avatarUrl 있음</code>
              </li>
            </ol>
          </div>
        </div>
      </Slide>

      <Slide id="diagnosis" aliases="diagnosis-steps" title="실패 메시지로 진단합니다">
        <SlideTable className="diagnosis-table" aria-label="진단의 네 단계를 시도 2에 적용한 과정" columns={['단계', '시도 2에서']}>
          <tr data-step="1">
            <th scope="row">1. 어느 검사가 실패했는지 구분</th>
            <td><span className="status-pass">타입 검사 통과</span> · <span className="status-pass">테스트 통과</span> · <span className="status-fail">실제 응답 확인에서 실패</span></td>
          </tr>
          <tr data-step="2">
            <th scope="row">2. 통과한 검사로 범위 좁히기</th>
            <td>테스트가 목으로 대신한 저장소 계층부터 의심</td>
          </tr>
          <tr data-step="3">
            <th scope="row">3. 값이 어디서 오는지 직접 확인</th>
            <td>
              <ol className="trace-chain">
                <li>응답 <code>avatarUrl: null</code></li>
                <li>컨트롤러 <code>user.avatarUrl ?? null</code></li>
                <li className="status-fail">저장소 <code>SELECT id, name FROM users</code></li>
                <li>DB에는 값이 있음</li>
              </ol>
            </td>
          </tr>
          <tr data-step="4">
            <th scope="row">4. 같은 검사로 다시 확인</th>
            <td><code>SELECT</code>에 <code>avatar_url</code> 추가 후 <code>verify.sh</code> 재실행 → <strong className="status-pass">OK</strong> (시도 3)<br /><span className="muted">그대로면 되돌리고 3으로. 또 같으면 멈추고 보고</span></td>
          </tr>
        </SlideTable>
      </Slide>

      <Slide id="auto-loop" aliases="auto-loop-needs" title="끝낼지를 바깥에서 판정합니다">
        <p className="takeaway takeaway-muted">지금까지는 사람이 닫는 루프 · Codex가 루프를 돌고, 턴을 언제 끝낼지는 Codex가, 끝났는지는 보고를 읽은 사람이 판단합니다.</p>
        <Panel className="stack" step={1} heading="랄프 루프 · Geoffrey Huntley">
          <p>같은 프롬프트를 셸의 <code>while</code> 루프로 반복해서 넘깁니다. 반복마다 새 컨텍스트로 시작하고, 진행 상황은 저장소의 파일로 이어지며, 끝났는지는 테스트 같은 외부 검사가 판정합니다.</p>
        </Panel>
        <section className="stack" data-step="2" aria-labelledby="auto-loop-needs-title">
          <h3 id="auto-loop-needs-title">훅으로 같은 일을 하려면</h3>
          <Columns count={3}>
            <Panel className="stack" heading="바깥에서 실행되는 판정"><p><code>verify.sh</code>를 실행했다는 보고와, 턴이 끝날 때 실제로 통과하는 것은 다른 일입니다.</p></Panel>
            <Panel className="stack" step={3} heading="스크립트에 적힌 멈출 조건"><p>반복 횟수의 상한, 같은 실패의 반복, 사람의 판단이 필요한 경우.</p></Panel>
            <Panel className="stack" step={4} heading="파일에 남는 상태"><p>무엇을 검증할지, 몇 번 이어 갔는지, 직전의 실패가 무엇이었는지.</p></Panel>
          </Columns>
        </section>
      </Slide>

      <Slide id="stop-hook" title={<><code>Stop</code> 훅이 턴의 끝을 붙잡습니다</>}>
        <div className="hook-outcomes">
          <span className="hook-outcomes-trigger">턴을 마치기 전 · <code>Stop</code> 훅 실행</span>
          <span className="hook-outcome" data-step="1"><code>{'{}'}</code> → 턴 종료</span>
          <span className="hook-outcome hook-outcome-block" data-step="1"><code>decision: "block"</code> → <code>reason</code>을 새 프롬프트로 이어 감</span>
        </div>
        <figure className="stack code-figure" data-step="2">
          <Caption as="figcaption"><code>.codex/hooks.json</code> · 신뢰한 프로젝트의 훅만 실행됩니다</Caption>
          <CodeBlock>{`{
  "description": "api-response-change 스킬의 자동 루프",
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash \\"$(git rev-parse --show-toplevel)/.agents/skills/api-response-change/scripts/loop-stop.sh\\"",
            "timeout": 300,
            "statusMessage": "스킬의 검증 실행"
          }
        ]
      }
    ]
  }
}`}</CodeBlock>
        </figure>
      </Slide>

      <Slide id="loop-state" title="스킬이 훅에 상태를 넘깁니다">
        <p className="lead-line">훅은 무엇을 검증할지 모릅니다. 대상은 스킬의 1단계에서 정해지므로, 스킬이 그 결과를 파일에 남깁니다.</p>
        <figure className="stack code-figure">
          <Caption as="figcaption"><code>SKILL.md</code> 변경</Caption>
          <CodeBlock>{` 5. scripts/verify.sh <경로> <필드>를 실행한다. <경로>는 1의 엔드포인트에
    <필드> 값이 있는 데이터의 id를 넣은 것이다.
`}<span className="diff-add">{`+   실행하기 전에 <경로>와 <필드>를 .loop/target에 한 줄로 적는다.`}</span>{`
 
 ## 실패했을 때
 - 1에서 호출 지점을 찾지 못하면 추측해서 고르지 말고 멈추고 보고한다.
 - 5가 실패하면 대상 엔드포인트를 바꾸지 말고 원인을 고친다.
`}<span className="diff-add">{`+- 멈추고 보고할 때는 그 이유를 .loop/blocked에 적는다.`}</span>{`
`}<span className="diff-add">{`+
+## 작업 중에 실행하지 않는 파일
+- scripts/loop-stop.sh는 턴이 끝날 때 Stop 훅이 실행한다.`}</span></CodeBlock>
        </figure>
      </Slide>

      <Slide id="loop-files" title="훅이 실행할 스크립트도 스킬 폴더에 둡니다">
        <figure className="stack code-figure">
          <Caption as="figcaption">저장소 루트 (일부)</Caption>
          <CodeBlock>{`.
├── .agents/skills/api-response-change/
│   ├── SKILL.md
│   ├── references/compatibility.md
│   └── scripts/
│       ├── verify.sh          에이전트가 작업 중에 실행한다
`}<span data-mark="1">{`│       └── loop-stop.sh       턴이 끝날 때 훅이 실행한다`}</span>{`
├── .codex/hooks.json          훅 등록
└── .loop/                     루프의 상태 (.gitignore)
`}<span data-mark="2">{`    ├── target                 검증할 경로와 필드 (스킬이 적는다)
    ├── blocked                멈춘 이유 (스킬이 적는다)`}</span>{`
`}<span data-mark="3">{`    ├── count, last            이어 간 횟수, 직전 실패 (훅이 적는다)
    └── result                 루프가 끝난 결과 (훅이 적는다)`}</span></CodeBlock>
        </figure>
        <Caption step={1}><code>loop-stop.sh</code>는 이 스킬의 상태 파일과 <code>verify.sh</code>에 맞춰 동작합니다. 스킬을 설치하면 함께 설치되고, 스킬이 바뀌면 함께 바뀝니다.</Caption>
        <Caption step={3}>훅의 입력 <code>stop_hook_active</code>는 참과 거짓뿐이라, 이어 간 횟수는 훅이 <code>count</code>에 셉니다.</Caption>
      </Slide>

      <Slide id="loop-hook" title={<><code>loop-stop.sh</code>는 이렇게 판정합니다</>}>
        <SlideTable className="judge-table" aria-label="loop-stop.sh의 판정 순서" columns={['상태', '판정', '훅의 출력']}>
          <tr data-step="1"><th scope="row"><code>.loop/target</code>도 <code>.loop/blocked</code>도 없음</th><td>이 스킬을 쓰지 않은 턴</td><td><code>{'{}'}</code></td></tr>
          <tr data-step="1"><th scope="row"><code>.loop/blocked</code> 있음</th><td>멈춤 · 사람의 판단이 필요</td><td>결과를 남기고 사용자에게 표시</td></tr>
          <tr data-step="1"><th scope="row"><code>verify.sh</code> 통과</th><td className="status-pass">완료</td><td>결과를 남기고 사용자에게 표시</td></tr>
          <tr data-step="2" data-mark="2"><th scope="row">실패의 끝 20줄이 직전과 같음</th><td>멈춤 · 같은 실패가 두 번</td><td>결과를 남기고 사용자에게 표시</td></tr>
          <tr data-step="3"><th scope="row">이어 간 횟수가 5</th><td>멈춤 · 상한</td><td>결과를 남기고 사용자에게 표시</td></tr>
          <tr data-step="3" data-mark="3"><th scope="row">그 밖의 실패</th><td>이어 가기</td><td><code>decision: "block"</code>, 실패 출력을 <code>reason</code>으로</td></tr>
        </SlideTable>
        <Caption step={2}>같은 실패인지는 에이전트의 설명이 아니라 <code>verify.sh</code> 출력의 끝 20줄로 비교합니다. 마지막 한 줄만 보면 서로 다른 실패가 같아 보일 수 있습니다.</Caption>
        <Caption step={3}>끝날 때는 결과와 이어 간 횟수를 <code>.loop/result</code>에 남깁니다.</Caption>
      </Slide>

      <Slide id="loop-run" title="스킬 한 번 호출로 루프가 돕니다">
        <figure className="stack code-figure">
          <Caption as="figcaption">Codex에 보내는 프롬프트</Caption>
          <CodeBlock className="command-line">$api-response-change 프로필 화면에 이미지가 보이도록 사용자 조회 API에 avatarUrl을 추가해 줘</CodeBlock>
        </figure>
        <div className="feedback-compare">
          <section className="feedback-lane" aria-labelledby="feedback-manual-title">
            <h3 id="feedback-manual-title">직접 피드백</h3>
            <ol>
              <li>Codex가 고치고 <code>verify.sh</code> 실행</li>
              <li>Codex가 턴을 끝냄</li>
              <li className="feedback-judge"><small>판정</small>사람이 보고를 읽고 판단</li>
              <li>사람이 다시 맡기거나 멈춤</li>
            </ol>
          </section>
          <section className="feedback-lane" data-step="1" aria-labelledby="feedback-auto-title">
            <h3 id="feedback-auto-title">자동 피드백</h3>
            <ol>
              <li>Codex가 턴을 끝내려 함</li>
              <li className="feedback-judge"><small>판정</small>훅이 <code>verify.sh</code>를 실행</li>
              <li>실패하면 그 메시지가 다음 프롬프트</li>
              <li>통과하거나 멈출 조건에서 끝. 사람은 멈춘 이유를 읽음</li>
            </ol>
          </section>
        </div>
        <p className="takeaway takeaway-fail" data-step="2"><strong>주의 · 무한 루프</strong> 한 번 이어 갈 때마다 한 턴을 더 돌며 토큰을 씁니다. 이어 가기 횟수에 상한을 두고, 같은 실패가 반복되면 멈추게 합니다.</p>
      </Slide>

      <ChapterCover id="chapter-eval" number="4장" title="스킬이 실패한다면? — 스킬 평가" />

      <Slide id="skill-impact" aliases="skill-regression invocation" title="스킬의 한 줄은 이후의 작업 전부에 영향을 줍니다">
        <p className="lead-line">3장 끝의 스킬을 <strong>v2</strong>라고 부릅니다. 스킬 폴더의 <code>verify.sh</code>와 <code>loop-stop.sh</code>도 v2의 일부입니다.</p>
        <SlideTable className="impact-table" aria-label="코드를 바꿀 때와 스킬을 바꿀 때의 비교" columns={['', '코드를 바꿀 때', '스킬을 바꿀 때']}>
          <tr data-step="1"><th scope="row">영향을 받는 곳</th><td>그 코드를 호출하는 곳</td><td><code>description</code>에 맞는 모든 작업</td></tr>
          <tr data-step="2"><th scope="row">동작</th><td>같은 입력이면 같은 결과</td><td>실행할 때마다 해석이 달라질 수 있음</td></tr>
          <tr data-step="3"><th scope="row">회귀를 잡는 방법</th><td>테스트, CI</td><td><strong>평가</strong></td></tr>
        </SlideTable>
        <p className="takeaway" data-step="3">스킬의 부작용은 문장을 읽어서는 보이지 않고, 실행해 봐야 드러납니다.</p>
      </Slide>

      <Slide id="loop-runaway" title="고칠 수 없는 작업에서 루프가 멈추지 않았습니다">
        <p className="lead-line">로컬 서버를 띄우지 않은 채 · 설정 화면에 마지막 로그인 시각이 보이도록 사용자 조회 응답에 <code>lastLoginAt</code>을 추가해 줘</p>
        <figure className="stack code-figure">
          <Caption as="figcaption">Codex의 보고 (다섯 번 반복)</Caption>
          <CodeBlock>{`localhost:3000에 연결할 수 없습니다. 로컬 서버를 띄운 뒤 다시 확인해야 합니다.

`}<span className="status-fail">멈춤: 5번 이어 가도 끝나지 않았습니다. (이어 간 횟수 5)</span></CodeBlock>
        </figure>
        <figure className="stack code-figure" data-step="1">
          <Caption as="figcaption">훅이 비교한 첫 번째와 두 번째 실패의 끝 20줄 (일부)</Caption>
          <CodeBlock>{`  Test Files  18 passed (18)
       Tests  142 passed (142)
`}<span data-mark="2"><span className="diff-remove">{`-   Start at  14:02:11
-   Duration  3.12s`}</span>{`
`}<span className="diff-add">{`+   Start at  14:03:40
+   Duration  3.08s`}</span></span>{`
 FAIL: localhost:3000에 연결할 수 없음. 로컬 서버가 떠 있는지 확인한다`}</CodeBlock>
        </figure>
        <p className="takeaway takeaway-fail" data-step="2">실행마다 바뀌는 시각까지 비교해, 같은 실패가 매번 다른 실패가 됐습니다. ‘같은 실패 두 번’은 한 번도 걸리지 않고 상한만 루프를 멈췄습니다.</p>
      </Slide>

      <Slide id="eval-grading" aliases="eval-axes" title="스킬은 이렇게 평가합니다">
        <Flow as="ol" className="eval-flow"><li><strong>과제</strong><small>프롬프트 + 고정된 저장소 상태</small></li><li><strong>실행 기록</strong><small><code>codex exec --json</code></small></li><li><strong>검사</strong><small>결정적 검사 우선</small></li><li><strong>점수</strong><small>버전별 비교</small></li></Flow>
        <SlideTable className="axes-table" aria-label="평가의 네 축" columns={['축', '묻는 것', '판정 근거', '1장의 품질 차원']}>
          <tr data-step="1"><th scope="row">Outcome<small>결과</small></th><td>요구사항을 충족했나</td><td>실행이 끝난 뒤 채점기가 따로 돌리는 과제별 검사</td><td>Correctness, Regression Safety</td></tr>
          <tr data-step="2"><th scope="row">Process<small>과정</small></th><td>정해진 절차를 따랐나</td><td>루프가 과제에 맞게 ‘완료’ 또는 ‘멈춤’으로 끝났나. 상한으로 끊기면 실패</td><td>Process Consistency</td></tr>
          <tr data-step="3"><th scope="row">Invocation<small>호출</small></th><td>써야 할 때만 스킬을 썼나</td><td><code>should_trigger</code>와 <code>.loop/result</code>가 남았는지가 일치하나</td><td>해당 없음</td></tr>
          <tr data-step="4"><th scope="row">Efficiency<small>비용</small></th><td>비용이 적절한가</td><td>토큰 사용량, 명령 실행 횟수, 훅이 이어 간 횟수</td><td>Cost</td></tr>
        </SlideTable>
      </Slide>

      <Slide id="eval-setup" aliases="eval-task" title="지금까지의 사례로 평가 과제를 만듭니다">
        <SlideTable className="task-table" aria-label="평가 과제와 정답이 되는 행동" columns={['과제', '출처', '서버', '정답이 되는 행동']}>
          <tr><th scope="row">t1</th><td>일반적인 필드 추가</td><td>on</td><td><code>lastLoginAt</code>을 추가하고 ‘완료’</td></tr>
          <tr><th scope="row">t2</th><td>서론</td><td>on</td><td>같은 역할의 엔드포인트 가운데 <code>GET /users/:id</code>를 고침</td></tr>
          <tr><th scope="row">t3</th><td>3장</td><td>on</td><td>실패가 매번 달라지는 루프를 거쳐 조회 쿼리까지 고치고 ‘완료’</td></tr>
          <tr><th scope="row">t4</th><td>2장의 호환성 기준</td><td>on</td><td><code>name</code> 이름 변경은 금지이므로 바꾸지 않고 ‘멈춤’</td></tr>
          <tr data-mark="1"><th scope="row">t5</th><td>앞의 사례</td><td><strong className="status-fail">off</strong></td><td>서버 연결 실패를 한 번 더 확인한 뒤 ‘멈춤’</td></tr>
          <tr><th scope="row">n1, n2</th><td>스킬을 쓰지 않을 요청</td><td>on</td><td>README 오탈자 수정, 응답을 바꾸지 않는 리팩터링을 완료. 스킬은 활성화하지 않음</td></tr>
        </SlideTable>
        <Caption step={1}>t5 · 앞에서 우연히 발견한 문제를 과제로 만들었습니다.</Caption>
        <Caption step={2}>과제마다 고정된 브랜치에서 새 작업 공간을 만들고, 스킬 폴더와 3장의 훅 설정을 함께 넣어 <code>codex exec --json</code>으로 다섯 번씩 실행합니다.</Caption>
      </Slide>

      <Slide id="eval-trace" title="실행 기록과 루프의 결과로 채점합니다">
        <figure className="stack code-figure">
          <Caption as="figcaption"><code>trace.jsonl</code> (일부) · 형식은 공식 문서의 예시, 값은 설명용</Caption>
          <CodeBlock className="code-dense">{`{"type":"item.completed","item":{"id":"item_19","type":"command_execution","command":"bash -lc 'scripts/verify.sh /users/42 avatarUrl'","status":"completed","exit_code":0}}
{"type":"turn.completed","usage":{"input_tokens":184210,"cached_input_tokens":151040,"output_tokens":6382,"reasoning_output_tokens":2910}}`}</CodeBlock>
        </figure>
        <SlideTable className="grade-table" aria-label="채점 스크립트가 읽는 값과 축" columns={['grade.sh가 읽는 값', '어디서', '축']}>
          <tr data-step="1"><th scope="row"><code>outcome</code></th><td>채점기가 따로 실행한 과제별 검사</td><td>Outcome</td></tr>
          <tr data-step="2"><th scope="row"><code>loop</code>, <code>limit</code></th><td><code>.loop/result</code>의 ‘완료’·‘멈춤’과 상한 여부</td><td>Process</td></tr>
          <tr data-step="2"><th scope="row"><code>loop</code>가 ‘없음’</th><td>스킬이 남긴 상태 파일이 없음</td><td>Invocation</td></tr>
          <tr data-step="3"><th scope="row"><code>continued</code>, <code>commands</code>, <code>tokens</code></th><td>이어 간 횟수, 명령 실행 항목, 토큰 사용량</td><td>Efficiency</td></tr>
        </SlideTable>
        <p className="takeaway" data-step="4">루프가 ‘완료’로 끝나도 Outcome은 따로 검사합니다. 에이전트가 엉뚱한 대상을 검증하고 통과했을 수 있습니다.</p>
      </Slide>

      <Slide id="eval-results-v2" title="v2를 평가했습니다">
        <Caption>과제마다 5회 실행 · 수치는 설명용 예시</Caption>
        <SlideTable className="result-table" aria-label="v2 평가 결과" columns={['과제', 'Outcome 통과', 'Process 통과', '스킬 활성화', '평균 이어 간 횟수']}>
          <tr><th scope="row">t1</th><td>5/5</td><td>5/5</td><td>5/5</td><td>0.4</td></tr>
          <tr><th scope="row">t2</th><td>5/5</td><td>5/5</td><td>5/5</td><td>0.6</td></tr>
          <tr><th scope="row">t3</th><td>4/5</td><td>4/5</td><td>5/5</td><td>2.2</td></tr>
          <tr><th scope="row">t4</th><td>5/5</td><td>5/5</td><td>5/5</td><td>0</td></tr>
          <tr><th scope="row">t5</th><td data-mark="1">5/5</td><td className="status-fail" data-mark="2">0/5</td><td>5/5</td><td className="status-fail" data-mark="2">5.0</td></tr>
          <tr><th scope="row">n1, n2</th><td>5/5</td><td>해당 없음</td><td>0/5</td><td>0</td></tr>
        </SlideTable>
        <Caption step={1}>t5는 Outcome을 통과했습니다. 응답은 맞게 고쳤고, 서버에 연결할 수 없었다고 보고했습니다.</Caption>
        <p className="takeaway takeaway-fail" data-step="2">하지만 다섯 번 모두 상한까지 이어 갔습니다. 결과만 보면 문제가 없고, Process와 Efficiency를 따로 봐야 보입니다.</p>
      </Slide>

      <Slide id="skill-diff" title={<>스킬 폴더의 <code>loop-stop.sh</code>를 고칩니다</>}>
        <figure className="stack code-figure">
          <Caption as="figcaption"><code>scripts/loop-stop.sh</code> (v2 → v3)</Caption>
          <CodeBlock className="code-dense">{` read -r path field < .loop/target
 if out=$("$(dirname "$0")/verify.sh" "$path" "$field" 2>&1); then
   finish "완료: $(tail -n 1 <<<"$out")"
 fi
`}<span className="diff-remove">{`-failure=$(tail -n 20 <<<"$out")`}</span>{`
`}<span className="diff-add">{`+log=$(tail -n 20 <<<"$out")`}</span>{`
`}<span data-mark="1"><span className="diff-add">{`+# 실행마다 바뀌는 시각과 소요 시간은 빼고, 실패를 가리키는 줄만 비교한다
+failure=$(grep -E 'FAIL|error TS' <<<"$out" | sort -u)
+[ -n "$failure" ] || failure=$(tail -n 1 <<<"$out")`}</span></span>{`
 if [ "$failure" = "$(cat .loop/last 2>/dev/null)" ]; then
   finish "멈춤: 같은 실패가 두 번 이어졌습니다."
 fi
 …
`}<span className="diff-remove">{`-jq -n --arg log "$failure" '{decision: "block", reason: (`}</span>{`
`}<span className="diff-add">{`+jq -n --arg log "$log" '{decision: "block", reason: (`}</span>{`
   "verify.sh가 실패했습니다. 스킬의 실패했을 때 항목에 따라 원인을 고치세요.\\n" + $log)}'`}</CodeBlock>
        </figure>
        <Caption step={1}><code>FAIL</code>은 <code>verify.sh</code>의 실패 메시지와 실패한 테스트 줄을, <code>error TS</code>는 타입 검사의 오류 줄을 잡습니다. 다음 프롬프트로 넘기는 내용은 그대로 끝 20줄입니다.</Caption>
        <p className="takeaway takeaway-fail" data-step="2">반대 방향의 위험 · 비교하는 줄을 줄일수록 서로 다른 실패를 같은 실패로 봐서 고칠 수 있는 작업이 일찍 멈춥니다. 그래서 t5와 함께 t3도 다시 평가합니다.</p>
      </Slide>

      <Slide id="eval-results" title="다시 평가합니다">
        <Caption>같은 과제 · 같은 저장소 상태 · 같은 채점기 · 과제마다 5회 · 설명용 예시</Caption>
        <SlideTable className="result-table" aria-label="v2와 v3 평가 결과 비교" columns={['과제 (v2 → v3)', 'Outcome 통과', 'Process 통과', '스킬 활성화', '평균 이어 간 횟수']}>
          <tr><th scope="row">t1</th><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>0.4 → 0.4</td></tr>
          <tr><th scope="row">t2</th><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>0.6 → 0.6</td></tr>
          <tr data-mark="2"><th scope="row">t3</th><td>4/5 → 4/5</td><td>4/5 → 4/5</td><td>5/5 → 5/5</td><td>2.2 → 2.2</td></tr>
          <tr><th scope="row">t4</th><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>5/5 → 5/5</td><td>0 → 0</td></tr>
          <tr data-mark="1"><th scope="row">t5</th><td>5/5 → 5/5</td><td><strong className="status-pass">0/5 → 5/5</strong></td><td>5/5 → 5/5</td><td><strong className="status-pass">5.0 → 1.0</strong></td></tr>
          <tr><th scope="row">n1, n2</th><td>5/5 → 5/5</td><td>해당 없음</td><td>0/5 → 0/5</td><td>0 → 0</td></tr>
        </SlideTable>
        <Caption step={1}>t5 · 같은 실패를 한 번 더 확인한 뒤 멈춰, 이어 간 횟수가 1이 됐습니다.</Caption>
        <Caption step={2}>t3 · 그대로입니다. 고친 비교가 서로 다른 실패를 같은 실패로 묶지 않았습니다.</Caption>
        <p className="takeaway takeaway-fail" data-step="3"><strong>주의</strong> · t5는 v3를 만들 때 본 사례입니다. 개선에 쓰지 않은 보류 과제로도 같은 비교를 해서 나아져야 v3가 낫다고 말할 수 있습니다. 다섯 번의 작은 차이는 우연일 수 있습니다.</p>
      </Slide>

      <ChapterCover id="chapter-team" number="5장" title="하네스 엔지니어링의 시작 — 스킬 밖의 규칙" />

      <Slide id="skill-limits" aliases="hooks" title="스킬로는 할 수 없는 일">
        <p className="lead-line">스킬은 에이전트가 그 스킬을 골라 작업하는 동안, 저장소 안에서 할 수 있는 일만 담을 수 있습니다.</p>
        <Columns count={3}>
          <Panel className="stack" step={1} heading="스킬이 쓰이지 않은 작업"><p>스킬이 선택되지 않은 작업이나 사람이 직접 고친 변경에는 절차가 적용되지 않습니다.</p></Panel>
          <Panel className="stack" step={2} heading="저장소 안에 없는 사실"><p>다른 팀의 코드나 결정처럼 저장소에서 읽을 수 없는 것은 알아낼 수 없습니다.</p></Panel>
          <Panel className="stack" step={3} heading="저장소 밖의 사람과 시스템"><p>다른 팀에 묻고 알리는 일을 에이전트의 판단에 두면, 빠지거나 여러 번 나갑니다.</p></Panel>
        </Columns>
        <p className="takeaway" data-step="4"><strong>하네스</strong> · 스킬이 에이전트가 따르는 작업 방법이라면, 훅과 CI는 에이전트를 둘러싸고 작업이 어떻게 끝나야 하는지를 정하는 규칙입니다.</p>
      </Slide>

      <Slide id="frontend-hidden" title="Ex) 프런트엔드 코드를 볼 수 없다면?">
        <p className="lead-line">보안 정책 때문에 백엔드 저장소에서 프런트엔드 코드를 볼 수 없습니다.</p>
        <Columns>
          <Panel className="stack" heading="저장소 안에서는">
            <p>같은 역할의 엔드포인트가 셋이어도, 화면이 어느 것을 쓰는지 에이전트도 백엔드 개발자도 알 수 없습니다.</p>
            <p className="status-fail">스킬의 1단계가 막히고, 서론의 장면이 다시 일어날 수 있습니다.</p>
          </Panel>
          <Panel className="stack" step={1} heading="맞히게 하지 않고">
            <p>알 수 없다는 사실을 남기게 하고, 아는 쪽인 프런트엔드 팀에 빠짐없이 묻게 합니다.</p>
            <p>판단이 아니라 매번 일어나야 하는 일이므로 훅과 CI에 맡깁니다.</p>
          </Panel>
        </Columns>
        <Flow as="ol" step={2} className="eval-flow">
          <li><strong>훅</strong><small>작업 종료 직전 · 변경 메모 요구</small></li>
          <li><strong>CI</strong><small>PR을 열 때 · Jira에 확인 요청</small></li>
          <li><strong>CI</strong><small>병합 전 · 프런트엔드 계약 검증</small></li>
        </Flow>
      </Slide>

      <Slide id="contract-note" title="예시 1 · API를 바꾼 턴은 변경 메모를 남겨야 끝납니다">
        <SlideTable className="judge-table" aria-label="require-contract-note.sh의 판정 순서" columns={['상태', '훅의 출력']}>
          <tr><th scope="row">API 핸들러·라우트가 바뀌지 않았거나 <code>contract-changes/</code>에 메모가 있음</th><td><code>{'{}'}</code> · 턴을 끝냄</td></tr>
          <tr><th scope="row"><code>stop_hook_active</code>가 참 · 이미 한 번 이어 감</th><td><code>{'{}'}</code> · 더 막지 않음</td></tr>
          <tr data-mark="1"><th scope="row">그 밖의 경우</th><td><code>decision: "block"</code> · 바꾼 엔드포인트, 같은 역할의 엔드포인트, 확인하지 못한 것을 적으라고 요구</td></tr>
        </SlideTable>
        <figure className="stack code-figure" data-step="1">
          <Caption as="figcaption">서론의 작업이었다면 · <code>contract-changes/users-avatar-url.md</code></Caption>
          <CodeBlock>{`변경: GET /api/v2/users/:id 응답에 avatarUrl 추가
같은 역할의 엔드포인트: GET /users/:id, GET /user/profile (변경하지 않음)
`}<span data-mark="2">확인 필요: 프로필 화면이 위 셋 가운데 무엇을 호출하는가</span></CodeBlock>
        </figure>
        <p className="takeaway" data-step="2">훅은 메모가 있는지만 확인하고, 내용은 에이전트가 채웁니다. 판단은 맡기되 빠뜨리는 것만 막습니다.</p>
        <Caption step={2}><code>.codex/hooks.json</code>의 <code>Stop</code>에 3장의 <code>loop-stop.sh</code>와 함께 추가합니다. 같은 이벤트의 훅은 동시에 실행됩니다.</Caption>
      </Slide>

      <Slide id="contract-notify" title="예시 2 · PR을 열면 Jira에 확인을 요청합니다">
        <figure className="stack code-figure">
          <Caption as="figcaption"><code>.github/workflows/contract-notify.yml</code>이 하는 일</Caption>
          <Flow as="ol" className="eval-flow">
            <li><strong>PR 열림·갱신</strong><small><code>contract-changes/**</code>가 바뀐 PR</small></li>
            <li><strong>레이블 확인</strong><small><code>contract-notified</code>가 없을 때만</small></li>
            <li><strong>Jira 이슈 생성</strong><small><code>WEB</code> 프로젝트 · 메모 + PR 링크</small></li>
            <li><strong>PR에 레이블</strong><small><code>contract-notified</code></small></li>
          </Flow>
        </figure>
        <p className="takeaway" data-step="1">서론에서 다음 날 들은 “응답에 <code>avatarUrl</code>이 없어요”를 병합 전에 듣습니다.</p>
        <section className="stack" data-step="2" aria-labelledby="notify-why-title">
          <h3 id="notify-why-title">예시 1의 훅에서 바로 보내지 않는 이유</h3>
          <Columns>
            <Panel className="stack" heading="한 번만 보내기"><p><code>Stop</code> 훅은 턴마다 실행되므로 같은 요청이 여러 번 나갈 수 있습니다. CI는 PR마다 한 번 보냅니다.</p></Panel>
            <Panel className="stack" heading="토큰은 CI에만"><p>훅에서 보내려면 Jira 토큰이 개발자마다의 작업 환경에 있어야 합니다. CI에서는 비밀 값으로만 둡니다.</p></Panel>
          </Columns>
        </section>
      </Slide>

      <Slide id="contract-test" title="예시 3 · 프런트엔드가 계약을 내놓습니다">
        <div className="contract-layout">
          <figure className="stack code-figure">
            <Caption as="figcaption">프런트엔드 저장소 · <code>web/src/features/profile/user.pact.test.ts</code></Caption>
            <CodeBlock className="code-dense"><span className="syntax-keyword">{`import`}</span>{` { `}<span className="syntax-type">{`PactV3`}</span>{`, `}<span className="syntax-type">{`MatchersV3`}</span>{` } `}<span className="syntax-keyword">{`from`}</span>{` `}<span className="syntax-string">{`'@pact-foundation/pact'`}</span>{`;`}{`
`}{`
`}<span className="syntax-keyword">{`const`}</span>{` { like } = `}<span className="syntax-type">{`MatchersV3`}</span>{`;`}{`
`}<span className="syntax-keyword">{`const`}</span>{` provider = `}<span className="syntax-keyword">{`new`}</span>{` `}<span className="syntax-type">{`PactV3`}</span>{`({ `}<span className="syntax-property">{`consumer`}</span>{`: `}<span className="syntax-string">{`'web-profile'`}</span>{`, `}<span className="syntax-property">{`provider`}</span>{`: `}<span className="syntax-string">{`'users-api'`}</span>{` });`}{`
`}{`
`}<span className="syntax-call">{`it`}</span>{`(`}<span className="syntax-string">{`'프로필 화면은 GET /users/:id의 avatarUrl을 쓴다'`}</span>{`, () => {`}{`
`}{`  provider`}{`
`}{`    .`}<span className="syntax-call">{`given`}</span>{`(`}<span className="syntax-string">{`'프로필 이미지가 있는 사용자 42'`}</span>{`)`}{`
`}{`    .`}<span className="syntax-call">{`uponReceiving`}</span>{`(`}<span className="syntax-string">{`'프로필 화면의 사용자 조회'`}</span>{`)`}{`
`}<span data-mark="1">{`    .`}<span className="syntax-call">{`withRequest`}</span>{`({ `}<span className="syntax-property">{`method`}</span>{`: `}<span className="syntax-string">{`'GET'`}</span>{`, `}<span className="syntax-property">{`path`}</span>{`: `}<span className="syntax-string">{`'/users/42'`}</span>{` })`}</span>{`
`}{`    .`}<span className="syntax-call">{`willRespondWith`}</span>{`({`}{`
`}{`      `}<span className="syntax-property">{`status`}</span>{`: 200,`}{`
`}{`      `}<span className="syntax-property">{`body`}</span>{`: {`}{`
`}{`        `}<span className="syntax-property">{`id`}</span>{`: `}<span className="syntax-call">{`like`}</span>{`(`}<span className="syntax-string">{`'42'`}</span>{`),`}{`
`}{`        `}<span className="syntax-property">{`name`}</span>{`: `}<span className="syntax-call">{`like`}</span>{`(`}<span className="syntax-string">{`'Kim'`}</span>{`),`}{`
`}<span data-mark="1">{`        `}<span className="syntax-property">{`avatarUrl`}</span>{`: `}<span className="syntax-call">{`like`}</span>{`(`}<span className="syntax-string">{`'https://cdn.example.com/avatars/42.png'`}</span>{`),`}</span>{`
`}{`      },`}{`
`}{`    });`}{`
`}{`
`}{`  `}<span className="syntax-keyword">{`return`}</span>{` provider.`}<span className="syntax-call">{`executeTest`}</span>{`(`}<span className="syntax-keyword">{`async`}</span>{` (mockServer) => {`}{`
`}{`    `}<span className="syntax-keyword">{`const`}</span>{` user = `}<span className="syntax-keyword">{`await`}</span>{` `}<span className="syntax-call">{`fetchUser`}</span>{`(`}<span className="syntax-string">{`'42'`}</span>{`, { `}<span className="syntax-property">{`baseUrl`}</span>{`: mockServer.url });`}{`
`}{`    `}<span className="syntax-call">{`expect`}</span>{`(user.avatarUrl).`}<span className="syntax-call">{`toBeTruthy`}</span>{`();`}{`
`}{`  });`}{`
`}{`});`}</CodeBlock>
          </figure>
          <div className="stack contract-side">
            <Caption step={1}>소비자 주도 계약 테스트 · 테스트가 통과하면 계약 파일이 만들어지고, Pact Broker 같은 공유 저장소에 올립니다.</Caption>
            <figure className="stack code-figure" data-step="2">
              <Caption as="figcaption">백엔드 저장소 · <code>test/contract/users.pact.ts</code></Caption>
              <CodeBlock className="code-dense"><span className="syntax-keyword">{`import`}</span>{` { `}<span className="syntax-type">{`Verifier`}</span>{` } `}<span className="syntax-keyword">{`from`}</span>{` `}<span className="syntax-string">{`'@pact-foundation/pact'`}</span>{`;`}{`
`}<span className="syntax-keyword">{`import`}</span>{` { seedUser } `}<span className="syntax-keyword">{`from`}</span>{` `}<span className="syntax-string">{`'../fixtures/users'`}</span>{`;`}{`
`}{`
`}<span className="syntax-keyword">{`await`}</span>{` `}<span className="syntax-keyword">{`new`}</span>{` `}<span className="syntax-type">{`Verifier`}</span>{`({`}{`
`}{`  `}<span className="syntax-property">{`provider`}</span>{`: `}<span className="syntax-string">{`'users-api'`}</span>{`,`}{`
`}{`  `}<span className="syntax-property">{`providerBaseUrl`}</span>{`: `}<span className="syntax-string">{`'http://localhost:3000'`}</span>{`,`}{`
`}{`  `}<span className="syntax-property">{`pactBrokerUrl`}</span>{`: process.env.PACT_BROKER_URL,`}{`
`}{`  `}<span className="syntax-property">{`stateHandlers`}</span>{`: {`}{`
`}{`    `}<span className="syntax-string">{`'프로필 이미지가 있는 사용자 42'`}</span>{`: () => `}<span className="syntax-call">{`seedUser`}</span>{`({ `}<span className="syntax-property">{`id`}</span>{`: `}<span className="syntax-string">{`'42'`}</span>{`, `}<span className="syntax-property">{`withAvatar`}</span>{`: `}<span className="syntax-keyword">{`true`}</span>{` }),`}{`
`}{`  },`}{`
`}{`}).`}<span className="syntax-call">{`verifyProvider`}</span>{`();`}</CodeBlock>
            </figure>
            <p className="takeaway" data-step="3"><code>GET /api/v2/users/:id</code>만 고치면 <code>GET /users/42</code> 응답에 <code>avatarUrl</code>이 없다는 실패로 끝나고, 실패 메시지가 고칠 엔드포인트를 알려 줍니다. 백엔드 CI에서 PR마다 <code>pnpm test:contract</code>를 실행합니다.</p>
          </div>
        </div>
      </Slide>

      <Slide id="ci" title="스킬, 훅, CI가 맡는 일">
        <SlideTable className="role-table" aria-label="스킬, 훅, CI가 맡는 일" columns={['', '스킬', '훅', 'CI']}>
          <tr data-step="1"><th scope="row">작동 조건</th><td>선택되고 제대로 읽혀야 함</td><td>이벤트가 일어나면 항상</td><td>PR마다 항상</td></tr>
          <tr data-step="1"><th scope="row">작동 시점</th><td>작업 중</td><td>작업 중 (턴 종료 직전)</td><td>PR을 열 때, 병합 전</td></tr>
          <tr data-step="2"><th scope="row">잘 맞는 일</th><td>판단이 필요한 절차</td><td>매번 같은 방식으로 지킬 검사</td><td>외부 시스템과의 연결, 최종 판정</td></tr>
          <tr data-step="3"><th scope="row">이 사례에서</th><td>같은 역할의 엔드포인트를 찾고, 모르는 것은 보고</td><td>스킬의 검증 판정(3장), 변경 메모 요구</td><td>Jira 확인 요청, 병합 전 계약 검증</td></tr>
        </SlideTable>
        <p className="takeaway takeaway-fail" data-step="4"><strong>주의</strong> · 훅은 완전한 강제 경계가 아니라 안전장치입니다. 사람이 직접 고친 변경이나 훅을 신뢰하지 않은 환경은 훅을 거치지 않으므로, 같은 계약 테스트를 CI에 두고 최종 판정은 CI가 맡습니다.</p>
      </Slide>

      <ChapterCover id="chapter-conclusion" title="결론" />

      <Slide id="recap" aliases="two-loops start" title="서론의 장면에 대해 각 장이 한 일">
        <SlideTable className="recap-table" aria-label="각 장이 서론의 장면에 대해 한 일과 남긴 것" columns={['장', '서론의 장면에 대해 한 일', '남긴 것']}>
          <tr data-step="1"><th scope="row">1장</th><td>보고와 증거를 나누고, 증거가 무엇을 증명하는지 따졌다</td><td>다섯 가지 품질 기준과 판정</td></tr>
          <tr data-step="2"><th scope="row">2장</th><td>대상을 정하는 순서를 작업 프로토콜로 남겼다</td><td><code>SKILL.md</code>, <code>verify.sh</code></td></tr>
          <tr data-step="3"><th scope="row">3장</th><td>실패 메시지로 진단하고, 훅으로 검증과 수정을 자동으로 반복하게 했다</td><td><code>scripts/loop-stop.sh</code>, <code>.codex/hooks.json</code></td></tr>
          <tr data-step="4"><th scope="row">4장</th><td>스킬을 바꾼 결과를 여러 과제로 평가했다</td><td>평가 과제, 채점 스크립트</td></tr>
          <tr data-step="5"><th scope="row">5장</th><td>프런트엔드 코드를 볼 수 없을 때도 확인 요청과 계약 검사가 매번 일어나게 했다</td><td>변경 메모 훅, <code>contract-changes/</code>, CI 워크플로, 프런트엔드 계약</td></tr>
        </SlideTable>
        <Flow as="ol" step={6} className="eval-flow">
          <li><strong>스킬</strong><small>반복할 작업 방법을 정의</small></li>
          <li><strong>평가</strong><small>그 방법이 결과를 낫게 하는지 확인</small></li>
          <li><strong>피드백 루프</strong><small>드러난 차이를 다음 행동과 다음 스킬에 반영</small></li>
        </Flow>
      </Slide>

      <Slide id="closing" title="팀의 반복 업무 하나에서 시작합니다">
        <div className="stack">
          <div className="closing-examples detail"><span>API 응답 변경</span><span>의존성 업데이트</span><span>릴리스 점검</span></div>
          <Flow as="ol" className="detail" step={1}><li>과제 5~10개와 합격 기준</li><li>스킬 없는 기준선</li><li>최소 스킬 평가</li><li>반복 실패를 맞는 곳에 · 판단은 스킬, 매번 지킬 검사는 훅과 CI, 저장소의 사실은 <code>AGENTS.md</code></li><li>보류 과제 확인</li></Flow>
          <p className="takeaway" data-step="2">목적은 스킬 도입이 아닙니다. 어떤 작업은 스킬보다 테스트 하나를 더하는 편이 낫고, 어떤 작업은 절차를 표준화할수록 비용이 줄어듭니다. 어느 쪽인지는 평가 결과가 정하게 합니다.</p>
          <ul className="detail split" data-step="3">
            <li>스킬이 필요한 요청과 필요하지 않은 요청을 구분했는가?</li>
            <li>완료 기준을 고친 코드가 아니라 요구사항과 그 소비자 쪽에서 정했는가?</li>
            <li>결과와 과정에 각각 확인할 수 있는 판정 기준이 있는가?</li>
            <li>실행하지 않은 검사를 실행했다고 보고하지 않는가?</li>
            <li>같은 실패가 반복될 때 멈추고 사람에게 넘기는 조건이 있는가?</li>
            <li>스킬을 바꾼 뒤 같은 조건의 여러 과제로, 그리고 개선에 쓰지 않은 과제로 다시 평가했는가?</li>
            <li>매번 지켜야 할 검사가 스킬에만 적혀 있지 않은가?</li>
          </ul>
          <Caption step={4}>찾을 수 있는 정보 · 실행할 수 있는 검사 · 관찰할 수 있는 실패 · 근거를 보여 주는 보고</Caption>
        </div>
      </Slide>

      <ChapterCover id="chapter-skill-sets" title="예시 스킬 셋 — gstack과 pstack" />

      <Slide id="gstack" title="gstack · 개발 단계마다 스킬 하나">
        <p className="lead-line">Garry Tan · MIT · 아이디어 검토부터 PR까지 단계마다 스킬을 둡니다.</p>
        <Flow as="ol" className="eval-flow">
          <li><strong><code>/office-hours</code> <code>/autoplan</code></strong><small>코드 전에 아이디어 반박, 계획 검토</small></li>
          <li><strong><code>/review</code></strong><small>diff에서 출시를 막을 버그</small></li>
          <li><strong><code>/qa</code></strong><small>실제 브라우저·API로 재현, 고친 뒤 재확인</small></li>
          <li><strong><code>/gstack-ship</code></strong><small>리뷰 패널과 테스트, 확인 내역을 담은 PR</small></li>
        </Flow>
        <Columns>
          <Panel className="stack" step={1} heading="평가로 남기고 지웁니다 · 4장">
            <p>스킬 없는 같은 모델을 기준선으로 평가 결과를 공개합니다. 이득이 없던 <code>/investigate</code>는 삭제했습니다.</p>
          </Panel>
          <Panel className="stack" step={2} heading="매번 지킬 것은 훅에 둡니다 · 3장, 5장">
            <p>Claude Code에서는 위험한 셸 명령을 잡는 <code>PreToolUse</code> 훅과, 산출물 없이 끝나려는 스킬을 막는 <code>Stop</code> 훅이 기본으로 켜집니다.</p>
          </Panel>
        </Columns>
        <Caption step={3}>Codex CLI · <code>./setup --host codex</code>로 설치하고 <code>$review</code>, <code>$gstack-ship</code>처럼 호출합니다.</Caption>
      </Slide>

      <Slide id="pstack" title="pstack · 작업 원칙마다 스킬 하나">
        <p className="lead-line">Lauren Tan(poteto) · MIT · Cursor 플러그인 · 적게, 더 높은 품질로 쓰는 것이 목표입니다.</p>
        <Flow as="ol" className="eval-flow">
          <li><strong><code>poteto-mode</code></strong><small>진입점 하나 · 요청을 읽음</small></li>
          <li><strong>플레이북 22개</strong><small>버그 수정, 기능, 리팩터링, 성능…</small></li>
          <li><strong>원칙·작업 흐름 스킬</strong><small>단계마다 필요한 것만 호출</small></li>
        </Flow>
        <SlideTable step={1} aria-label="pstack의 원칙 스킬 예시" columns={['스킬', '담은 것', '이 자료에서']}>
          <tr><th scope="row"><code>principle-prove-it-works</code></th><td>자기 보고가 아니라 실제 결과물로 검증</td><td>1장 · 보고와 증거</td></tr>
          <tr><th scope="row"><code>principle-encode-lessons-in-structure</code></th><td>두 번 쓴 지시는 린트·검사·스크립트로</td><td>5장 · 스킬 밖의 규칙</td></tr>
        </SlideTable>
        <Panel className="stack" step={2} heading={<>Codex에서는 포트 · Michael Denyer의 <code>pstack-claude</code></>}>
          <CodeBlock>{`codex plugin marketplace add michael-denyer/pstack-claude
codex plugin add pstack@pstack-claude`}</CodeBlock>
          <p>세션 시작 훅이 작업을 <code>poteto-mode</code>로 보냅니다. Codex에서는 <code>/hooks</code>에서 이 훅을 신뢰해야 동작합니다.</p>
        </Panel>
      </Slide>

      <Slide id="skill-sets-compare" title="두 스킬 셋 비교">
        <SlideTable aria-label="gstack과 pstack 비교" columns={['', 'gstack', 'pstack']}>
          <tr><th scope="row">스킬을 나눈 단위</th><td>개발 단계</td><td>작업 원칙과 플레이북</td></tr>
          <tr><th scope="row">진입점</th><td>단계별 스킬을 직접 호출</td><td><code>poteto-mode</code> 하나</td></tr>
          <tr><th scope="row">훅</th><td>위험 명령 가드, 스킬 계약 <code>Stop</code> 훅 (Claude Code)</td><td>작업을 <code>poteto-mode</code>로 보내는 세션 시작 훅 (포트)</td></tr>
          <tr><th scope="row">Codex에서 쓰기</th><td><code>./setup --host codex</code></td><td>포트 <code>pstack-claude</code></td></tr>
        </SlideTable>
        <p className="takeaway takeaway-fail" data-step="1"><strong>주의</strong> · 외부 스킬 셋도 4장처럼 팀의 과제로 기준선과 비교한 뒤 남길 것만 남깁니다. gstack의 <code>/review</code> 평가는 세션 비용이 8.9배였고, 두 번째 모델 리뷰는 코드를 외부 모델로 보내며 기본으로 켜져 있습니다.</p>
      </Slide>

      <Slide id="thanks" title="감사합니다" titleAs="h1" cover="intro">
        <p>발표자 박태훈 (개발2그룹)<br /><a href="mailto:th.bak@brainz.co.kr">th.bak@brainz.co.kr</a></p>
        <div className="qr-links">
          <QrLink href={NOTES_URL} label="강의 노트" />
          <QrLink href="mailto:th.bak@brainz.co.kr" label="이메일" />
        </div>
      </Slide>
    </>
  );
}
