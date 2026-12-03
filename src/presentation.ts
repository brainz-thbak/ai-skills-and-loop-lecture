import './presentation.css';

const stage = document.getElementById('slides');
const controls = document.getElementById('presentation-controls');
const chapterLabel = document.getElementById('current-chapter');
const slideNumber = document.getElementById('slide-number');
const slideStep = document.getElementById('slide-step');
const slideStatus = document.getElementById('slide-status');
const fullscreenStatus = document.getElementById('fullscreen-status');
const progress = document.getElementById('progress');
const fullscreen = document.getElementById('fullscreen');
const previous = document.getElementById('previous');
const next = document.getElementById('next');
const contents = document.getElementById('contents');
const contentsButton = document.getElementById('contents-button');
const chapterList = document.getElementById('chapter-list');
const agendaList = document.getElementById('agenda-list');

type Chapter = { title: string; button: HTMLButtonElement };

const normalizeTitle = (text?: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

if (
  stage && controls && chapterLabel && slideNumber && slideStatus && fullscreenStatus && chapterList && progress &&
  fullscreen instanceof HTMLButtonElement &&
  previous instanceof HTMLButtonElement && next instanceof HTMLButtonElement &&
  contents instanceof HTMLDialogElement && contentsButton instanceof HTMLButtonElement
) {
  const slides = Array.from(stage.querySelectorAll<HTMLElement>(':scope > section.slide'), (element) => {
    const reveals = Array.from(element.querySelectorAll<HTMLElement>('[data-step], [data-until]'), (item) => ({
      item,
      from: Number(item.dataset.step ?? 0),
      until: Number(item.dataset.until ?? Infinity),
    }));
    const lastStep = Math.max(0, ...reveals.flatMap(({ from, until }) =>
      [from, until].filter((step) => Number.isSafeInteger(step) && step > 0)));
    const heading = element.querySelector<HTMLHeadingElement>('h1, h2');
    return { element, heading, reveals, lastStep };
  });
  const slideChapters = new Map<HTMLElement, Chapter>();
  let chapter: Chapter | undefined;
  let position = { index: 0, step: 0 };
  let fullscreenMessageTimeout: number | undefined;

  for (const [index, { element: slide, heading }] of slides.entries()) {
    if (slide.hasAttribute('data-chapter')) {
      const chapterNumber = normalizeTitle(heading?.querySelector('.chapter-number')?.textContent);
      const chapterName = normalizeTitle(
        heading?.querySelector('.chapter-title')?.textContent ?? (slide.dataset.chapter || heading?.textContent),
      );
      const title = chapterNumber ? `${chapterNumber} ${chapterName}` : chapterName;
      const startPage = String(index + 1);

      const button = document.createElement('button');
      const label = document.createElement('span');
      const page = document.createElement('span');
      button.type = 'button';
      label.textContent = title;
      page.className = 'chapter-picker-page';
      page.textContent = startPage;
      page.setAttribute('aria-hidden', 'true');
      button.append(label, page);
      button.addEventListener('click', () => {
        contents.close();
        showSlide(index);
      });
      chapterList.append(button);
      chapter = { title, button };

      if (agendaList && slide.classList.contains('chapter-cover')) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const name = document.createElement('span');
        const agendaPage = document.createElement('span');
        link.href = `#${slide.id}`;
        if (chapterNumber) {
          const number = document.createElement('span');
          number.className = 'agenda-number';
          number.textContent = chapterNumber;
          link.append(number);
        }
        name.className = 'agenda-name';
        name.textContent = chapterName;
        agendaPage.className = 'agenda-page';
        agendaPage.textContent = startPage;
        link.append(name, agendaPage);
        item.append(link);
        agendaList.append(item);
      }
    }
    if (chapter) slideChapters.set(slide, chapter);
  }

  const showSlide = (index: number, step = 0, updateHash = true) => {
    const visibleSlide = slides[index];
    if (!visibleSlide) return;

    const { element: slide, heading, reveals, lastStep } = visibleSlide;
    if (index !== position.index) stage.scrollTop = 0;
    position = { index, step };
    for (const { element } of slides) element.hidden = element !== slide;
    slide.dataset.currentStep = String(step);
    for (const { item, from, until } of reveals) {
      const visible = from <= step && step < until;
      item.dataset.visible = String(visible);
      item.setAttribute('aria-hidden', String(!visible));
      item.inert = !visible;
    }

    const count = `${index + 1} / ${slides.length}`;
    const stepCount = lastStep === 0 ? '' : `공개 ${step} / ${lastStep}`;
    const title = normalizeTitle(heading?.innerText);
    slideNumber.textContent = count;
    if (slideStep) {
      slideStep.textContent = stepCount;
      slideStep.hidden = !stepCount;
    }
    slideStatus.textContent = stepCount ? `${count} · ${title} · ${stepCount}` : `${count} · ${title}`;
    progress.style.setProperty('--slide-progress', String((index + 1) / slides.length));
    previous.disabled = index === 0 && step === 0;
    next.disabled = index === slides.length - 1 && step === lastStep;

    const currentChapter = slideChapters.get(slide);
    chapterLabel.textContent = currentChapter?.title ?? '';
    chapterLabel.title = currentChapter?.title ?? '';
    for (const button of chapterList.children) {
      if (button === currentChapter?.button) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    if (updateHash && window.location.hash !== `#${slide.id}`) window.history.replaceState(null, '', `#${slide.id}`);
  };

  const move = (direction: -1 | 1) => {
    const { index, step } = position;
    const slide = slides[index];
    if (!slide) return;

    const targetStep = step + direction;
    if (targetStep >= 0 && targetStep <= slide.lastStep) {
      showSlide(index, targetStep);
      return;
    }

    const targetIndex = index + direction;
    const targetSlide = slides[targetIndex];
    if (targetSlide) showSlide(targetIndex, direction === 1 ? 0 : targetSlide.lastStep);
  };

  const followHash = () => {
    const id = window.location.hash.slice(1);
    const index = slides.findIndex(({ element }) => element.id === id || element.dataset.aliases?.split(/\s+/).includes(id));
    showSlide(Math.max(0, index), 0, Boolean(id) && slides[index]?.element.id !== id);
  };

  const syncFullscreen = () => {
    fullscreen.textContent = document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      fullscreenStatus.hidden = true;
    } catch {
      fullscreenStatus.textContent = '전체 화면을 열 수 없습니다. Chrome 메뉴에서 전체 화면을 선택할 수 있습니다.';
      fullscreenStatus.hidden = false;
      window.clearTimeout(fullscreenMessageTimeout);
      fullscreenMessageTimeout = window.setTimeout(() => { fullscreenStatus.hidden = true; }, 5500);
    }
  };

  const handleKey = (event: KeyboardEvent) => {
    if (contents.open || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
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
        showSlide(slides.length - 1, slides.at(-1)?.lastStep);
        break;
      case 'f':
        if (event.repeat || !document.fullscreenEnabled) return;
        void toggleFullscreen();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  if (slides.length) {
    document.body.classList.add('presentation-ready');
    controls.hidden = false;
    fullscreen.hidden = !document.fullscreenEnabled;
    syncFullscreen();
    followHash();

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    fullscreen.addEventListener('click', () => { void toggleFullscreen(); });
    contentsButton.addEventListener('click', () => contents.showModal());
    stage.addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      if (window.getSelection()?.isCollapsed === false) return;
      move(1);
    });
    document.addEventListener('contextmenu', (event) => {
      if (event.button !== 2 && !(event.button === 0 && event.ctrlKey)) return;
      event.preventDefault();
      if (!contents.open) move(-1);
    });
    document.addEventListener('keydown', handleKey);
    document.addEventListener('fullscreenchange', syncFullscreen);
    window.addEventListener('hashchange', followHash);
  }
}
