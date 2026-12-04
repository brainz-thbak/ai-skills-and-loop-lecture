import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { fitSheets, paginateNotes } from './paginate-notes.ts';

type Chapter = { id: string; number: string; label: string };
type NotesProps = { summary: boolean; sourceHtml: string; chapters: Chapter[] };

const navigation = [
  { href: './', label: '본문' },
  { href: './summary.html', label: '요약 노트' },
  { href: './skill-design-guide.md', label: 'AI 가이드' },
  { href: './presentation.html', label: '발표 모드' },
];

function TableOfContents({ chapters, active }: { chapters: Chapter[]; active?: string }) {
  return chapters.map(({ id, number, label }) => (
    <a key={id} href={`#${id}`} data-target={id} className={active === id ? 'active' : undefined}>
      <span className="toc-num">{number}</span>{label}
    </a>
  ));
}

export function Notes({ summary, sourceHtml, chapters }: NotesProps) {
  const sheets = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(0);
  const [active, setActive] = useState<string>();
  const title = summary ? '스킬과 피드백 루프로 품질 높이기 · 요약' : '스킬과 피드백 루프로 품질 높이기';

  useLayoutEffect(() => {
    const article = sheets.current;
    if (!article) return;
    if (!article.querySelector('#source')) article.innerHTML = sourceHtml;
    const source = article.querySelector<HTMLElement>('#source');
    if (!source) return;

    let disposed = false;
    const updateReading = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      if (progress.current) progress.current.style.width = `${Math.min(100, Math.max(0, (scrollY / maxScroll) * 100))}%`;
      let current = chapters[0]?.id;
      for (const { id } of chapters) {
        const target = document.getElementById(id);
        if (target && target.getBoundingClientRect().top < 145) current = id;
      }
      setActive(current);
    };
    const resize = () => {
      fitSheets(article);
      updateReading();
    };
    void document.fonts.ready.then(() => {
      if (disposed) return;
      setPageCount(paginateNotes(article, source, title));
      fitSheets(article);
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      updateReading();
    });
    window.addEventListener('scroll', updateReading, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      disposed = true;
      window.removeEventListener('scroll', updateReading);
      window.removeEventListener('resize', resize);
    };
  }, [chapters, sourceHtml, title]);

  const copyTimers = useRef(new Map<HTMLButtonElement, number>());
  useEffect(() => {
    const timers = copyTimers.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  async function copyCode(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('.copy-code');
    if (!(button instanceof HTMLButtonElement)) return;
    const panel = button.closest<HTMLElement>('.code-panel');
    if (!panel || !sheets.current) return;
    const group = panel.dataset.codeGroup;
    const panels = group
      ? [...sheets.current.querySelectorAll<HTMLElement>(`.code-panel[data-code-group="${group}"]`)]
      : [panel];
    const code = panels
      .flatMap((part) => [...part.querySelectorAll('.code-line')].map((line) => line.textContent ?? ''))
      .join('\n');
    try {
      await navigator.clipboard.writeText(code);
      if (!button.isConnected) return;
      button.textContent = '복사됨';
      window.clearTimeout(copyTimers.current.get(button));
      copyTimers.current.set(button, window.setTimeout(() => {
        button.textContent = '복사';
        copyTimers.current.delete(button);
      }, 1500));
    } catch {
      button.textContent = '선택하여 복사';
    }
  }

  return (
    <>
      <div aria-hidden="true" className="progress" id="reading-progress" ref={progress} />
      <header className="topbar">
        <div className="topbar-inner">
          <div className="identity">
            <span aria-hidden="true" className="identity-mark" />
            <span className="identity-name">Engineering Notes</span>
            <span className="identity-desc">AI Agent Quality · Codex</span>
          </div>
          <div className="topbar-end">
            <nav aria-label="문서 전환" className="page-switch">
              {navigation.map(({ href, label }, index) => (
                <a key={href} href={href} aria-current={index === (summary ? 1 : 0) ? 'page' : undefined}>{label}</a>
              ))}
            </nav>
            <span aria-live="polite" className="page-count" id="page-count">{pageCount > 0 ? `A4 · ${pageCount}쪽` : ''}</span>
            <button className="print-action" id="print-action" type="button" onClick={() => window.print()}>인쇄 / PDF</button>
          </div>
        </div>
      </header>
      <div id="mobile-toc">
        <details>
          <summary>문서 목차 보기</summary>
          <nav><TableOfContents chapters={chapters} /></nav>
        </details>
      </div>
      <div className="document-grid">
        <aside aria-label="문서 목차" className="aside">
          <span className="aside-label">ON THIS PAGE</span>
          <nav className="toc"><TableOfContents chapters={chapters} active={active} /></nav>
          <div className="aside-bottom">
            <strong>{summary ? '요약 노트' : '이 문서의 초점'}</strong><br />
            {summary
              ? '본문의 각 장을 표와 그림 위주로 한두 쪽에 정리했습니다. 자세한 내용은 장마다 연결된 본문을 보세요.'
              : 'Skill을 만들고, 검증하고, 실제 개선됐는지 측정하기 위한 개발 프로세스'}
          </div>
        </aside>
        <main className="main">
          {/* A4 페이지 나눔은 글꼴이 로드된 뒤 원고의 DOM을 직접 배치한다. */}
          <article
            className="sheets article"
            id="sheets"
            ref={sheets}
            onClick={copyCode}
            dangerouslySetInnerHTML={{ __html: sourceHtml }}
          />
        </main>
      </div>
    </>
  );
}

export function NotesCover({ summary }: { summary: boolean }) {
  return (
    <section className="doc-section doc-section--cover" data-running="">
      <header className="hero">
        <div className="eyebrow">{summary ? 'Summary notes' : 'A practical lecture on agent engineering'}</div>
        <h1><span>스킬과 피드백 루프로</span><span>품질 높이기</span></h1>
        <p className="hero-subtitle">{summary
          ? '요약 노트 · 본문의 핵심을 표와 그림으로 정리했습니다'
          : '작업 방법을 표준화하고, 결과를 검증하며, 개선 효과를 평가하는 개발 방법론'}</p>
      </header>
    </section>
  );
}
