import './presentation.css';

const stage = document.getElementById('slides');
const controls = document.getElementById('presentation-controls');
const chapterLabel = document.getElementById('current-chapter');
const slideNumber = document.getElementById('slide-number');
const slideStatus = document.getElementById('slide-status');
const fullscreenStatus = document.getElementById('fullscreen-status');
const progress = document.getElementById('progress');
const fullscreen = document.getElementById('fullscreen');
const previous = document.getElementById('previous');
const next = document.getElementById('next');
const contents = document.getElementById('contents');
const contentsButton = document.getElementById('contents-button');
const chapterList = document.getElementById('chapter-list');

if (
  stage && controls && chapterLabel && slideNumber && slideStatus && fullscreenStatus && chapterList && progress &&
  fullscreen instanceof HTMLButtonElement &&
  previous instanceof HTMLButtonElement && next instanceof HTMLButtonElement &&
  contents instanceof HTMLDialogElement && contentsButton instanceof HTMLButtonElement
) {
  const slides = Array.from(stage.querySelectorAll('section'));
  const slideChapters = new Map<HTMLElement, { title: string; button: HTMLButtonElement }>();
  let chapter: { title: string; button: HTMLButtonElement } | undefined;
  let currentIndex = 0;
  let fullscreenMessageTimeout: number | undefined;

  for (const [index, slide] of slides.entries()) {
    if (slide.dataset.chapter) {
      const button = document.createElement('button');
      const page = document.createElement('span');
      button.type = 'button';
      button.textContent = slide.dataset.chapter;
      page.textContent = String(index + 1);
      page.setAttribute('aria-hidden', 'true');
      button.append(page);
      button.addEventListener('click', () => {
        contents.close();
        showSlide(index);
      });
      chapterList.append(button);
      chapter = { title: slide.dataset.chapter, button };
    }
    if (chapter) slideChapters.set(slide, chapter);
  }

  const showSlide = (index: number, updateHash = true) => {
    const slide = slides[index];
    if (!slide) return;

    if (index !== currentIndex) stage.dataset.direction = index < currentIndex ? 'backward' : 'forward';
    currentIndex = index;
    for (const item of slides) item.hidden = item !== slide;
    document.body.dataset.theme = slide.dataset.theme ?? 'paper';
    stage.scrollTop = 0;

    const count = `${index + 1} / ${slides.length}`;
    const heading = slide.querySelector('h1') ?? slide.querySelector('h2');
    const title = (heading?.innerText ?? heading?.textContent ?? '').replace(/\s+/g, ' ').trim();
    slideNumber.textContent = count;
    slideStatus.textContent = `${count} · ${title}`;
    progress.style.setProperty('--slide-progress', String((index + 1) / slides.length));
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;

    const currentChapter = slideChapters.get(slide);
    chapterLabel.textContent = currentChapter?.title ?? '';
    for (const button of chapterList.children) {
      if (button === currentChapter?.button) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    if (updateHash) window.history.replaceState(null, '', `#${slide.id}`);
  };

  const followHash = () => {
    const id = window.location.hash.slice(1);
    const index = slides.findIndex((slide) => slide.id === id || slide.dataset.aliases?.split(' ').includes(id));
    showSlide(Math.max(0, index), Boolean(id) && slides[index]?.id !== id);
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
        showSlide(currentIndex + 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        showSlide(currentIndex - 1);
        break;
      case ' ':
        if (event.target instanceof Element && event.target.closest('button, a')) return;
        showSlide(currentIndex + 1);
        break;
      case 'Home':
        showSlide(0);
        break;
      case 'End':
        showSlide(slides.length - 1);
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

    previous.addEventListener('click', () => showSlide(currentIndex - 1));
    next.addEventListener('click', () => showSlide(currentIndex + 1));
    fullscreen.addEventListener('click', () => { void toggleFullscreen(); });
    contentsButton.addEventListener('click', () => contents.showModal());
    stage.addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      if (window.getSelection()?.isCollapsed === false) return;
      showSlide(currentIndex + 1);
    });
    document.addEventListener('contextmenu', (event) => {
      if (event.button !== 2 && !(event.button === 0 && event.ctrlKey)) return;
      event.preventDefault();
      if (!contents.open) showSlide(currentIndex - 1);
    });
    document.addEventListener('keydown', handleKey);
    document.addEventListener('fullscreenchange', syncFullscreen);
    window.addEventListener('hashchange', followHash);
  }
}
