import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { Marked, type Tokens } from 'marked';
import type { Plugin } from 'vite';
import { buildLectureMarkdown, type SourceChapter } from './lecture-markdown.ts';

// 페이지마다 지정한 원고 폴더의 *.md 를 파일 이름 순서대로 읽어 그 HTML의 자리표시자를 채운다.
//   <!-- lecture:toc -->      목차 링크 (데스크톱·모바일 목차 양쪽)
//   <!-- lecture:sections --> 각 장의 <section class="doc-section">
//
// md 파일 머리말:
//   id     h2 의 id 이자 목차 앵커 (필수)
//   title  h2 제목 (필수)
//   num    장 번호. 있으면 h2 위 번호와 목차 번호로 쓴다
//   toc    목차·머리말에 쓸 짧은 이름. 없으면 title
//
// 본문 문법 확장:
//   [@06]                참고 문헌 #ref-06 으로 가는 인용 링크
//   ```lang 라벨          코드 패널 머리 라벨. 라벨이 없으면 lang 에 맞는 기본 이름
//   ```diff              +/- 로 시작하는 줄을 추가·삭제 줄로 칠한다
//   GFM 표               .table-wrap 으로 감싸 페이지 나눔에서 행 단위로 쪼갠다
//   ~                    취소선으로 해석하지 않고 글자 그대로 보인다
//   <div class="page-break"></div>   그 자리에서 다음 A4 시트로 넘긴다
//   > [!주의] …          주의 상자(.callout--caution)로 그린다. 표시가 없는 인용은 일반 인용으로 둔다

type Chapter = { id: string; title: string; num?: string; toc?: string; html: string };

const CODE_LABELS: Record<string, string> = {
  bash: 'Shell',
  sh: 'Shell',
  ts: 'TypeScript',
  js: 'JavaScript',
  json: 'JSON',
  md: 'Markdown',
  yaml: 'YAML',
  text: 'Text',
  tsx: 'TSX',
  diff: 'Diff',
};

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// diff 는 줄마다 블록 span 으로 감싸 추가(+)·삭제(-) 줄에 배경을 칠한다.
// 줄바꿈 문자를 넣지 않으므로 복사 버튼은 innerText 로 줄을 복원한다.
function renderDiff(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const kind = line.startsWith('+') ? 'add' : line.startsWith('-') ? 'del' : 'ctx';
      return `<span class="diff-line diff-${kind}">${escapeHtml(line) || ' '}</span>`;
    })
    .join('');
}

const marked = new Marked({
  gfm: true,
  extensions: [
    {
      name: 'cite',
      level: 'inline',
      start: (src: string) => src.indexOf('[@'),
      tokenizer(src: string) {
        const m = /^\[@(\d+)\]/.exec(src);
        if (m) return { type: 'cite', raw: m[0], id: m[1] };
        return undefined;
      },
      renderer: (token) => `<a class="cite" href="#ref-${token.id}">[${token.id}]</a>`,
    },
  ],
  renderer: {
    // 본문에 취소선은 쓰지 않는다. "2~3장 … 4~5장" 같은 범위 표기가 취소선으로 바뀌지 않도록 물결표를 그대로 둔다.
    del({ raw, tokens }: Tokens.Del) {
      const tilde = /^~+/.exec(raw)?.[0] ?? '~';
      return `${tilde}${this.parser.parseInline(tokens)}${tilde}`;
    },
    blockquote({ tokens }: Tokens.Blockquote) {
      const inner = this.parser.parse(tokens);
      const caution = /^<p>\[!주의\]\s*/.exec(inner);
      if (!caution) return `<blockquote>\n${inner}</blockquote>\n`;
      return (
        `<aside class="callout callout--caution"><span class="callout-label">주의</span>\n` +
        `<p>${inner.slice(caution[0].length)}</aside>\n`
      );
    },
    code({ text, lang }: Tokens.Code) {
      const [language = 'text', ...rest] = (lang ?? '').trim().split(/\s+/);
      const label = rest.join(' ') || CODE_LABELS[language] || language;
      const body = language === 'diff' ? renderDiff(text) : `${escapeHtml(text)}\n`;
      return (
        `<div class="code-panel"><div class="code-header"><span>${escapeHtml(label)}</span>` +
        `<button aria-label="코드 복사" class="copy-code" type="button">복사</button></div>` +
        `<pre class="code-block"><code class="language-${escapeHtml(language)}">${body}</code></pre></div>\n`
      );
    },
  },
  hooks: {
    // 인라인 HTML(<p class="keep-with-next"> 등) 안의 [@NN] 은 마크다운 파서를 거치지 않으므로 여기서 링크로 바꾼다.
    postprocess: (html: string) =>
      html
        .replace(/<table>/g, '<div class="table-wrap"><table>')
        .replace(/<\/table>/g, '</table></div>')
        .replace(/\[@(\d+)\]/g, '<a class="cite" href="#ref-$1">[$1]</a>'),
  },
});

function parseFrontmatter(file: string, raw: string): { meta: Record<string, string>; body: string } {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(raw);
  if (!m?.[1]) throw new Error(`${file}: 머리말(---)이 없습니다`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv?.[1]) meta[kv[1]] = (kv[2] ?? '').replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: raw.slice(m[0].length) };
}

function loadSources(dir: string): SourceChapter[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const { meta, body } = parseFrontmatter(file, readFileSync(join(dir, file), 'utf8'));
      if (!meta.id || !meta.title) throw new Error(`${file}: id 와 title 이 필요합니다`);
      return { file, meta, body };
    });
}

function loadChapters(dir: string): Chapter[] {
  return loadSources(dir).map(({ meta, body }) => ({
    id: meta.id ?? '',
    title: meta.title ?? '',
    num: meta.num,
    toc: meta.toc,
    html: marked.parse(body) as string,
  }));
}

const tocLabel = (c: Chapter): string => c.toc ?? c.title;

function renderToc(chapters: Chapter[]): string {
  return chapters
    .map(
      (c) =>
        `<a data-target="${c.id}" href="#${c.id}"><span class="toc-num">${c.num ?? ''}</span>${escapeHtml(tocLabel(c))}</a>`,
    )
    .join('');
}

function renderSections(chapters: Chapter[]): string {
  return chapters
    .map((c) => {
      const running = c.num ? `${c.num} · ${tocLabel(c)}` : tocLabel(c);
      const index = c.num ? `<span class="chapter-index">${c.num}</span> ` : '';
      return (
        `<section class="doc-section" data-running="${escapeHtml(running)}">\n` +
        `<h2 class="chapter-title" id="${c.id}">${index}${escapeHtml(c.title)}</h2>\n` +
        `${c.html}</section>`
      );
    })
    .join('\n');
}

// 원고 폴더를 장별 일반 마크다운으로 내보내는 설정. 결과는 사이트의 <out>/<원고 파일 이름> 에 놓인다.
export type MarkdownExport = { dir: string; out: string; title: string };

// pages: HTML 파일 이름 → 그 페이지의 원고 폴더. 목록에 없는 HTML은 그대로 둔다.
export function lectureContent(
  pages: Record<string, string> = { 'index.html': 'content' },
  markdown?: MarkdownExport,
): Plugin {
  let root = process.cwd();
  const dirs = (): string[] => Object.values(pages).map((d) => resolve(root, d));
  const markdownFiles = () =>
    markdown ? buildLectureMarkdown(loadSources(resolve(root, markdown.dir)), markdown.title) : [];
  return {
    name: 'lecture-content',
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      for (const f of markdownFiles()) {
        this.emitFile({ type: 'asset', fileName: `${markdown?.out}/${f.fileName}`, source: f.source });
      }
    },
    configureServer(server) {
      if (markdown) {
        server.middlewares.use(`/${markdown.out}/`, (req, res, next) => {
          const name = decodeURIComponent((req.url ?? '').split('?')[0] ?? '').replace(/^\//, '');
          const file = markdownFiles().find((f) => f.fileName === name);
          if (!file) return next();
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          res.end(file.source);
        });
      }
      for (const dir of dirs()) server.watcher.add(dir);
      const reload = (file: string) => {
        if (dirs().some((dir) => file.startsWith(dir))) server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', reload);
      server.watcher.on('add', reload);
      server.watcher.on('unlink', reload);
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const contentDir = pages[basename(ctx.filename)];
        if (!contentDir) return html;
        const chapters = loadChapters(resolve(root, contentDir));
        const toc = renderToc(chapters);
        return html
          .replaceAll('<!-- lecture:toc -->', () => toc)
          .replace('<!-- lecture:sections -->', () => renderSections(chapters));
      },
    },
  };
}
