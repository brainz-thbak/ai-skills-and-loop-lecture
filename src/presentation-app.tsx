import { memo, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Slides } from './slides.tsx';

type Position = { index: number; step: number };
type Chapter = { id: string; index: number; title: string; name: string; number: string; cover: boolean };
type Slide = {
  element: HTMLElement;
  heading: HTMLHeadingElement | null;
  reveals: { item: HTMLElement; from: number; until: number }[];
  lastStep: number;
  chapter?: Chapter;
};
type Deck = { slides: Slide[]; chapters: Chapter[] };

const normalizeTitle = (text?: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

function readDeck(stage: HTMLElement): Deck {
  const chapters: Chapter[] = [];
  let chapter: Chapter | undefined;
  const slides = Array.from(stage.querySelectorAll<HTMLElement>(':scope > section.slide'), (element, index) => {
    const heading = element.querySelector<HTMLHeadingElement>('h1, h2');
    if (element.hasAttribute('data-chapter')) {
      const number = normalizeTitle(heading?.querySelector('.chapter-number')?.textContent);
      const name = normalizeTitle(
        heading?.querySelector('.chapter-title')?.textContent ?? (element.dataset.chapter || heading?.textContent),
      );
      chapter = {
        id: element.id,
        index,
        title: number ? `${number} ${name}` : name,
        name,
        number,
        cover: element.classList.contains('chapter-cover'),
      };
      chapters.push(chapter);
    }
    const reveals = Array.from(element.querySelectorAll<HTMLElement>('[data-step], [data-until]'), (item) => ({
      item,
      from: Number(item.dataset.step ?? 0),
      until: Number(item.dataset.until ?? Infinity),
    }));
    const lastStep = Math.max(0, ...reveals.flatMap(({ from, until }) =>
      [from, until].filter((step) => Number.isSafeInteger(step) && step > 0)));
    return { element, heading, reveals, lastStep, chapter };
  });
  return { slides, chapters };
}

const SlideDeck = memo(function SlideDeck({ chapters }: { chapters?: Chapter[] }) {
  return (
    <Slides agenda={chapters?.filter((chapter) => chapter.cover).map((chapter) => (
      <li key={chapter.id}>
        <a href={`#${chapter.id}`}>
          {chapter.number && <span className="agenda-number">{chapter.number}</span>}
          <span className="agenda-name">{chapter.name}</span>
          <span className="agenda-page">{chapter.index + 1}</span>
        </a>
      </li>
    ))} />
  );
});

// 위치는 `?slide=<슬라이드 id>&step=<넘김>` 으로 주소에 남긴다. 목차 링크처럼 `#<id>` 로 들어오면
// 그 슬라이드의 첫 화면으로 간 뒤 같은 형식으로 바꿔 적는다.
function hasUrlPosition() {
  return Boolean(window.location.hash) || new URLSearchParams(window.location.search).has('slide');
}

function positionFromUrl(slides: Slide[]): Position {
  const hashId = window.location.hash.slice(1);
  const params = new URLSearchParams(window.location.search);
  const id = hashId || params.get('slide') || '';
  const index = Math.max(0, slides.findIndex(({ element }) =>
    element.id === id || element.dataset.aliases?.split(/\s+/).includes(id)));
  const step = hashId ? 0 : Number(params.get('step'));
  const lastStep = slides[index]?.lastStep ?? 0;
  return { index, step: Number.isSafeInteger(step) ? Math.min(Math.max(step, 0), lastStep) : 0 };
}

function writePositionToUrl(id: string, step: number) {
  const url = new URL(window.location.href);
  url.hash = '';
  url.searchParams.set('slide', id);
  if (step > 0) url.searchParams.set('step', String(step));
  else url.searchParams.delete('step');
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
}

export function Presentation() {
  const stage = useRef<HTMLElement>(null);
  const contents = useRef<HTMLDialogElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const fullscreenTimeout = useRef<number>(undefined);
  const previousIndex = useRef<number>(0);
  const syncUrl = useRef(false);
  const [deck, setDeck] = useState<Deck>();
  const [position, setPosition] = useState<Position>({ index: 0, step: 0 });
  const [fullscreenEnabled, setFullscreenEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenFailed, setFullscreenFailed] = useState(false);
  const activeSlide = deck?.slides[position.index];
  const chapter = activeSlide?.chapter;
  const count = deck ? `${position.index + 1} / ${deck.slides.length}` : '';
  const stepCount = activeSlide?.lastStep ? `공개 ${position.step} / ${activeSlide.lastStep}` : '';
  const [slideStatus, setSlideStatus] = useState('');

  useLayoutEffect(() => {
    if (!stage.current) return;
    const nextDeck = readDeck(stage.current);
    setFullscreenEnabled(document.fullscreenEnabled);
    setIsFullscreen(Boolean(document.fullscreenElement));
    syncUrl.current = hasUrlPosition();
    setPosition(positionFromUrl(nextDeck.slides));
    setDeck(nextDeck);
  }, []);

  useLayoutEffect(() => {
    if (!deck || !activeSlide || !stage.current) return;
    const { index, step } = position;
    const { element, heading, reveals } = activeSlide;

    if (index !== previousIndex.current) stage.current.scrollTop = 0;
    previousIndex.current = index;
    for (const slide of deck.slides) slide.element.hidden = slide !== activeSlide;
    element.dataset.currentStep = String(step);
    for (const { item, from, until } of reveals) {
      const visible = from <= step && step < until;
      item.dataset.visible = String(visible);
      item.setAttribute('aria-hidden', String(!visible));
      item.inert = !visible;
    }
    const title = normalizeTitle(heading?.innerText);
    setSlideStatus(stepCount ? `${count} · ${title} · ${stepCount}` : `${count} · ${title}`);
    progress.current?.style.setProperty('--slide-progress', String((index + 1) / deck.slides.length));
    if (syncUrl.current) writePositionToUrl(element.id, step);
  }, [activeSlide, count, deck, position, stepCount]);

  function showSlide(index: number, step = 0) {
    if (!deck?.slides[index]) return;
    syncUrl.current = true;
    setPosition({ index, step });
  }

  function move(direction: -1 | 1) {
    if (!deck) return;
    syncUrl.current = true;
    setPosition((current) => {
      const slide = deck.slides[current.index];
      if (!slide) return current;
      const step = current.step + direction;
      if (step >= 0 && step <= slide.lastStep) return { index: current.index, step };
      const index = current.index + direction;
      const target = deck.slides[index];
      return target ? { index, step: direction === 1 ? 0 : target.lastStep } : current;
    });
  }

  async function toggleFullscreen() {
    window.clearTimeout(fullscreenTimeout.current);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setFullscreenFailed(false);
    } catch {
      setFullscreenFailed(true);
      fullscreenTimeout.current = window.setTimeout(() => setFullscreenFailed(false), 5500);
    }
  }

  const followHash = useEffectEvent(() => {
    if (!deck) return;
    syncUrl.current = hasUrlPosition();
    setPosition(positionFromUrl(deck.slides));
  });

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (contents.current?.open || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
    switch (event.key) {
      case 'ArrowRight':
      case 'PageDown':
        move(1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        move(-1);
        break;
      case ' ':
        if (event.target instanceof Element && event.target.closest('button, a')) return;
        move(1);
        break;
      case 'Home':
        showSlide(0);
        break;
      case 'End':
        if (deck) showSlide(deck.slides.length - 1, deck.slides.at(-1)?.lastStep);
        break;
      case 'f':
        if (event.repeat || !document.fullscreenEnabled) return;
        void toggleFullscreen();
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  const handleContextMenu = useEffectEvent((event: globalThis.MouseEvent) => {
    if (event.button !== 2 && !(event.button === 0 && event.ctrlKey)) return;
    event.preventDefault();
    if (!contents.current?.open) move(-1);
  });

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('keydown', handleKey);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('fullscreenchange', syncFullscreen);
    window.addEventListener('hashchange', followHash);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('fullscreenchange', syncFullscreen);
      window.removeEventListener('hashchange', followHash);
      window.clearTimeout(fullscreenTimeout.current);
    };
  }, []);

  function handleStageClick(event: MouseEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    if (window.getSelection()?.isCollapsed === false) return;
    move(1);
  }

  return (
    <div className={deck ? 'presentation-ready' : undefined}>
      <header className="presentation-header">
        <a className="notes-link" href="./">강의 노트</a>
        <span id="current-chapter" className="current-chapter" title={chapter?.title ?? ''}>{chapter?.title}</span>
        <button type="button" id="fullscreen" aria-keyshortcuts="F" hidden={!fullscreenEnabled} onClick={toggleFullscreen}>
          {isFullscreen ? '전체 화면 종료' : '전체 화면'}
        </button>
      </header>
      <main id="slides" ref={stage} onClick={handleStageClick}>
        <SlideDeck chapters={deck?.chapters} />
      </main>
      <footer id="presentation-controls" className="presentation-controls" hidden={!deck}>
        <div id="progress" ref={progress} className="slide-progress" aria-hidden="true" />
        <div className="control-row">
          <button id="contents-button" type="button" aria-haspopup="dialog" onClick={() => contents.current?.showModal()}>목차</button>
          <span className="key-hint">클릭 또는 <kbd>→</kbd> 다음 · 우클릭 또는 <kbd>←</kbd> 이전</span>
          <div className="pagination" aria-label="발표 진행">
            <button id="previous" type="button" aria-keyshortcuts="ArrowLeft PageUp" disabled={position.index === 0 && position.step === 0} onClick={() => move(-1)}>이전</button>
            <div className="slide-counter" aria-hidden="true"><span id="slide-number">{count}</span><span id="slide-step" hidden={!stepCount}>{stepCount}</span></div>
            <button id="next" type="button" aria-keyshortcuts="ArrowRight PageDown" disabled={!deck || (position.index === deck.slides.length - 1 && position.step === activeSlide?.lastStep)} onClick={() => move(1)}>다음</button>
          </div>
        </div>
      </footer>
      <p id="slide-status" className="sr-only" role="status">{slideStatus}</p>
      <p id="fullscreen-status" className="toast" role="status" hidden={!fullscreenFailed}>
        {fullscreenFailed && '전체 화면을 열 수 없습니다. Chrome 메뉴에서 전체 화면을 선택할 수 있습니다.'}
      </p>
      <dialog id="contents" ref={contents} aria-labelledby="contents-title">
        <div className="contents-header">
          <h2 id="contents-title">목차</h2>
          <form method="dialog"><button type="submit">닫기</button></form>
        </div>
        <nav id="chapter-list" aria-label="장 선택">
          {deck?.chapters.map((item) => (
            <button key={item.id} type="button" aria-current={item === chapter ? 'true' : undefined} onClick={() => {
              contents.current?.close();
              showSlide(item.index);
            }}>
              <span>{item.title}</span><span className="chapter-picker-page" aria-hidden="true">{item.index + 1}</span>
            </button>
          ))}
        </nav>
      </dialog>
    </div>
  );
}
