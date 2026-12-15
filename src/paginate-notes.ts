const SHEET_PX = (210 * 96) / 25.4;
const MIN_LINES = 2;
const MIN_CODE_LINES = 3;

function overflows(body: HTMLElement): boolean {
  const last = body.lastElementChild;
  if (!last) return false;
  return last.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom + 0.5;
}

function newSheet(sheets: HTMLElement, section: HTMLElement, title: string): HTMLElement {
  const sheet = document.createElement('section');
  sheet.className = 'sheet';
  if (section.classList.contains('doc-section--cover')) sheet.classList.add('sheet--cover');

  const head = document.createElement('header');
  head.className = 'sheet-head';
  for (const text of [title, section.dataset.running ?? '']) {
    const span = document.createElement('span');
    span.textContent = text;
    head.append(span);
  }

  const body = document.createElement('div');
  body.className = 'sheet-body';

  const foot = document.createElement('footer');
  foot.className = 'sheet-foot';
  const no = document.createElement('span');
  no.className = 'sheet-no';
  foot.append(no);

  sheet.append(head, body, foot);
  sheets.append(sheet);
  return body;
}

const keepWithNext = (el: Element): boolean =>
  /^H[2-4]$/.test(el.tagName) || el.classList.contains('keep-with-next');

// 쪼갤 수 없으면 블록을 원래대로 되돌리고 null 을 돌려준다.
function splitParagraph(p: HTMLElement, body: HTMLElement): HTMLElement | null {
  const rest = p.cloneNode(false) as HTMLElement;
  rest.removeAttribute('id');
  while (overflows(body) && p.lastChild) rest.prepend(p.lastChild);

  const first = rest.firstChild;
  if (first instanceof Text) {
    const tokens = first.data.split(/(?<=\s)/);
    const probe = document.createTextNode('');
    p.append(probe);
    let lo = 0;
    let hi = tokens.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      probe.data = tokens.slice(0, mid).join('');
      if (overflows(body)) hi = mid - 1;
      else lo = mid;
    }
    probe.data = tokens.slice(0, lo).join('');
    first.data = tokens.slice(lo).join('');
    if (!probe.data) probe.remove();
    if (!first.data) first.remove();
  }

  const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 24;
  const lines = p.textContent?.trim() ? Math.round(p.getBoundingClientRect().height / lineHeight) : 0;
  if (lines < MIN_LINES || !rest.textContent?.trim()) {
    p.append(...rest.childNodes);
    p.normalize();
    return null;
  }
  return rest;
}

function splitList(list: HTMLUListElement | HTMLOListElement, body: HTMLElement): HTMLElement | null {
  const rest = list.cloneNode(false) as HTMLUListElement | HTMLOListElement;
  rest.removeAttribute('id');
  while (overflows(body) && list.children.length > 1 && list.lastElementChild) {
    rest.prepend(list.lastElementChild);
  }
  if (overflows(body) || !rest.children.length) {
    list.append(...rest.children);
    return null;
  }
  if (list instanceof HTMLOListElement && rest instanceof HTMLOListElement) {
    rest.start = (list.start || 1) + list.children.length;
  }
  return rest;
}

function splitTable(wrap: HTMLElement, body: HTMLElement): HTMLElement | null {
  const tbody = wrap.querySelector('tbody');
  if (!tbody) return null;
  const rest = wrap.cloneNode(true) as HTMLElement;
  rest.removeAttribute('id');
  const restBody = rest.querySelector('tbody');
  if (!restBody) return null;
  restBody.replaceChildren();
  while (overflows(body) && tbody.rows.length > 2 && tbody.lastElementChild) {
    restBody.prepend(tbody.lastElementChild);
  }
  if (overflows(body) || !restBody.rows.length) {
    tbody.append(...restBody.children);
    return null;
  }
  return rest;
}

// 코드 패널은 줄 단위로 쪼갠다. 쪼개진 조각은 data-code-group 으로 묶여 복사 버튼이 전체를 복사한다.
let codeGroupSeq = 0;
function splitCode(panel: HTMLElement, body: HTMLElement): HTMLElement | null {
  const code = panel.querySelector<HTMLElement>('pre code');
  if (!code) return null;
  const lines = [...code.querySelectorAll<HTMLElement>('.code-line')];
  if (lines.length < MIN_CODE_LINES * 2) return null;
  const render = (ls: HTMLElement[]): string => ls.map((l) => l.outerHTML).join('');

  const original = code.innerHTML;
  let lo = 0;
  let hi = lines.length - MIN_CODE_LINES;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    code.innerHTML = render(lines.slice(0, mid));
    if (overflows(body)) hi = mid - 1;
    else lo = mid;
  }
  if (lo < MIN_CODE_LINES) {
    code.innerHTML = original;
    return null;
  }
  code.innerHTML = render(lines.slice(0, lo));

  const rest = panel.cloneNode(true) as HTMLElement;
  const restCode = rest.querySelector<HTMLElement>('pre code');
  const restLines = lines.slice(lo);
  while (restLines.length > 1 && restLines[0]?.textContent?.trim() === '') restLines.shift();
  if (restCode) restCode.innerHTML = render(restLines);
  panel.dataset.codeGroup ??= String(++codeGroupSeq);
  rest.dataset.codeGroup = panel.dataset.codeGroup;
  rest.classList.add('is-continued');
  return rest;
}

function trySplit(block: HTMLElement, body: HTMLElement): HTMLElement | null {
  if (block instanceof HTMLParagraphElement) return splitParagraph(block, body);
  if (block instanceof HTMLUListElement || block instanceof HTMLOListElement) return splitList(block, body);
  if (block.classList.contains('table-wrap')) return splitTable(block, body);
  if (block.classList.contains('code-panel')) return splitCode(block, body);
  return null;
}

function flagOverflow(body: HTMLElement): void {
  body.closest('.sheet')?.classList.add('sheet--overflow');
}

function paginateSection(section: HTMLElement, addSheet: () => HTMLElement): void {
  let body = addSheet();

  const place = (block: HTMLElement): void => {
    body.append(block);
    if (!overflows(body)) return;

    const rest = trySplit(block, body);
    if (rest) {
      body = addSheet();
      place(rest);
      return;
    }

    // 제목이 시트 맨 아래에 홀로 남지 않도록 함께 넘긴다.
    const carry: Element[] = [block];
    let prev = block.previousElementSibling;
    while (prev && keepWithNext(prev)) {
      carry.unshift(prev);
      prev = prev.previousElementSibling;
    }
    if (!prev) {
      flagOverflow(body);
      return;
    }

    body = addSheet();
    body.append(...carry);
    if (!overflows(body)) return;

    const rest2 = trySplit(block, body);
    if (rest2) {
      body = addSheet();
      place(rest2);
    } else {
      flagOverflow(body);
    }
  };

  for (const block of [...section.children] as HTMLElement[]) {
    // <div class="page-break"></div> 는 표시만 하고 시트에 담지 않는다.
    if (block.classList.contains('page-break')) {
      block.remove();
      if (body.childElementCount > 0) body = addSheet();
      continue;
    }
    place(block);
  }
}

export function fitSheets(sheetsEl: HTMLElement): void {
  const available = sheetsEl.parentElement?.clientWidth ?? SHEET_PX;
  const scale = Math.min(1, available / SHEET_PX);
  // 줄인 크기로 글자를 다시 배치하면 줄바꿈이 쪽 나눔 때와 달라져 시트가 넘친다. 배치는 그대로 두고 그림만 줄인다.
  // transform 은 차지하는 높이를 줄이지 않으므로 줄어든 만큼 아래 여백을 당긴다.
  sheetsEl.style.setProperty('--sheet-scale', scale.toFixed(4));
  sheetsEl.style.setProperty('--sheet-shrink', `${((scale - 1) * sheetsEl.offsetHeight).toFixed(1)}px`);
}

// 글꼴이 준비된 시점에 실제 레이아웃을 재서 원고를 A4 시트로 나눈다.
export function paginateNotes(sheets: HTMLElement, source: HTMLElement, title: string): number {
  for (const section of Array.from(source.children)) {
    if (section instanceof HTMLElement) paginateSection(section, () => newSheet(sheets, section, title));
  }
  source.remove();

  const pages = sheets.querySelectorAll('.sheet-no');
  pages.forEach((page, index) => { page.textContent = `${index + 1} / ${pages.length}`; });
  return pages.length;
}
