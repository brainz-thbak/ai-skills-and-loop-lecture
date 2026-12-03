import type { ReactNode } from 'react';
import { Panel, Slide } from './slide-ui.tsx';

type SkillFile = {
  path: string;
  step: 1 | 2 | 3 | 4;
  heading: string;
  description: ReactNode;
  example?: string;
  optional?: boolean;
  codexOnly?: boolean;
};

const skillFiles: readonly SkillFile[] = [
  {
    path: 'SKILL.md',
    step: 1,
    heading: '작업 절차',
    description: '선택된 스킬의 작업 순서·완료 조건·부속 파일 사용 시점을 읽습니다.',
  },
  {
    path: 'scripts/',
    example: 'verify.sh',
    step: 2,
    heading: '반복 검증',
    description: '타입 검사, 단위 테스트, 실제 응답 확인을 같은 순서로 실행합니다.',
  },
  {
    path: 'references/',
    example: 'compatibility.md',
    step: 3,
    heading: '필요할 때 읽는 기준',
    description: <>기존 필드의 이름·타입·<code>null</code> 허용 여부를 바꿀 때 호환성 기준을 확인합니다.</>,
  },
  {
    path: 'assets/',
    step: 4,
    heading: '결과물 양식',
    description: '완료 보고 양식을 재사용합니다.',
    optional: true,
  },
  {
    path: 'agents/',
    example: 'openai.yaml',
    step: 4,
    heading: '스킬 설정',
    description: <><code>openai.yaml</code>에 표시 이름, 호출 정책, MCP 도구를 지정합니다.</>,
    optional: true,
    codexOnly: true,
  },
];

export function SkillFilesSlide() {
  const gridRowEnd = skillFiles.length + 2;

  return (
    <Slide id="skill-files" aliases="skill-boundaries" title="스킬 폴더에 둘 것">
      <div className="skill-files-layout">
        <section className="skill-tree" aria-label="api-response-change 스킬의 파일 트리" style={{ gridRowEnd }}>
          <p className="skill-tree-root"><code><span>.agents/skills/</span>api-response-change/</code></p>
          <ul className="skill-tree-entries">
            {skillFiles.map((file) => (
              <li key={file.path} className="skill-tree-entry" data-file-step={file.step}>
                <div className="skill-tree-file">
                  <span aria-hidden="true" className="skill-tree-branch" />
                  <code>{file.path}</code>
                  {file.optional && <span className="skill-tree-optional">선택</span>}
                  {file.example && (
                    <ul className="skill-tree-example"><li><code>{file.example}</code></li></ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
        <div className="skill-file-notes" style={{ gridRowEnd }}>
          {skillFiles.map((file) => (
            <Panel key={file.path} as="section" className="skill-file-note" step={file.step}>
              <header className="skill-note-heading">
                <h3>{file.heading}</h3>
                <div className="skill-note-meta">
                  <code>{file.path}</code>
                  {file.codexOnly && <span className="skill-codex-badge">Codex 전용</span>}
                </div>
              </header>
              <p>{file.description}</p>
            </Panel>
          ))}
        </div>
      </div>
    </Slide>
  );
}
