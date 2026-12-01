// 강의 원고(content/*.md)를 사이트 없이 읽을 수 있는 일반 마크다운으로 바꾼다.
// 결과는 lecture/ 아래에 장마다 한 파일, 목차 index.md 로 나간다. AI 가이드(public/*.md)는 이 파일들을 상대 경로로 참조한다.
//
// 바꾸는 것:
//   머리말               제목·장 번호를 담은 머리말과 # 제목, 이전·목차·다음 링크
//   ### / ####           ## / ### 로 한 단계 올린다 (# 는 장 제목)
//   [@NN]                [NN] 으로 두고, 장 끝에 그 장이 인용한 참고 문헌 목록을 붙인다
//   > [!주의]            > **주의**
//   HTML 그림(<div role="img">)  aria-label 을 설명으로, 그림 안 글을 목록으로
//   인라인 HTML          배지·code·strong·em 을 마크다운으로, 나머지 태그는 벗긴다
// 코드 블록 안은 건드리지 않는다.

export type SourceChapter = { file: string; meta: Record<string, string>; body: string };
export type LectureFile = { fileName: string; source: string };

type Reference = { id: string; text: string };

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decodeEntities = (s: string): string => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e] ?? _);

// 인라인 HTML 조각을 마크다운 인라인으로 바꾼다.
function inlineHtml(html: string): string {
  return decodeEntities(
    html
      .replace(/<span class="badge codex">([^<]*)<\/span>/g, ' ($1)')
      .replace(/<span class="(?:badge|flag) [^"]*">([^<]*)<\/span>/g, '**$1**')
      .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([^<]*)<\/a>/g, (_, href: string, text: string) =>
        text === href ? href : `[${text}](${href})`,
      )
      .replace(/<code>([^<]*)<\/code>/g, '`$1`')
      .replace(/<\/?strong>/g, '**')
      .replace(/<\/?em>/g, '*')
      .replace(/<br\s*\/?>/g, ' ')
      .replace(/<small>/g, ' — ')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\s+/g, ' ')
    .replace(/\*\*\s*\*\*/g, '')
    .trim();
}

// 그림 블록: aria-label 을 설명 문장으로, 안쪽 블록 요소마다 한 줄씩 목록으로 쓴다. 화살표만 있는 줄은 버린다.
function figure(block: string): string {
  const label = /aria-label="([^"]*)"/.exec(block)?.[1];
  const lines = block
    .replace(/^<div[^>]*>/, '')
    .replace(/<\/div>\s*$/, '')
    .replace(/<span class="(?:path-label|tier-when|diagram-kicker|flag [^"]*)">([^<]*)<\/span>/g, '$1: ')
    .replace(/<span class="path-arrow">[^<]*<\/span>/g, ' → ')
    .replace(/<div class="path-chain">([\s\S]*?)<\/div>/g, '$1 ')
    .split(/<\/?(?:div|p)[^>]*>/)
    .map(inlineHtml)
    .filter((l) => l && !/^[→↓]$/.test(l));
  const head = label ? `*그림: ${decodeEntities(label)}*\n\n` : '';
  return `${head}${lines.map((l) => `- ${l}`).join('\n')}`;
}

// 코드 블록 밖의 한 덩어리(빈 줄로 나뉜 단락)를 바꾼다.
function convertBlock(block: string): string {
  if (/^<div class="page-break"><\/div>$/.test(block)) return '';
  if (/^<footer\b/.test(block)) return '';
  if (/^<div [^>]*role="img"/.test(block)) return figure(block);
  const h = /^<h(\d) id="[^"]*">([\s\S]*)<\/h\1>$/.exec(block);
  if (h?.[1] && h[2]) return `${'#'.repeat(Number(h[1]) - 1)} ${inlineHtml(h[2])}`;
  if (/^<p\b/.test(block)) return inlineHtml(block);
  return block
    .split('\n')
    .map((line) => {
      const heading = /^(#{3,6}) (.*)$/.exec(line);
      if (heading?.[1]) return `${heading[1].slice(1)} ${heading[2]}`;
      const caution = /^> \[!주의\]\s*(.*)$/.exec(line);
      if (caution) return caution[1] ? `> **주의** ${caution[1]}` : '> **주의**';
      return line.replace(/<[a-z][^>]*>[\s\S]*?<\/[a-z]+>/g, (m) => (/^<(?:span|code|strong|em|a)\b/.test(m) ? inlineHtml(m) : m));
    })
    .join('\n');
}

function convertBody(body: string): string {
  const out: string[] = [];
  const parts = body.split(/^(```[^\n]*\n[\s\S]*?^```)$/m);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      out.push(part);
      return;
    }
    for (const block of part.split(/\n{2,}/)) {
      const trimmed = block.trim();
      if (!trimmed) continue;
      const converted = convertBlock(trimmed);
      if (converted) out.push(converted);
    }
  });
  return out.join('\n\n');
}

function parseReferences(body: string): Map<string, Reference> {
  const refs = new Map<string, Reference>();
  for (const m of body.matchAll(/<p class="reference-entry" id="ref-(\d+)">([\s\S]*?)<\/p>/g)) {
    const [, id, inner] = m;
    if (!id || !inner) continue;
    refs.set(id, { id, text: inlineHtml(inner.replace(/<a class="cite"[^>]*>[^<]*<\/a>\s*/, '')) });
  }
  return refs;
}

const chapterLabel = (meta: Record<string, string>): string =>
  meta.num ? `${Number(meta.num)}장` : meta.id === 'overview' ? '서론' : (meta.toc ?? meta.title ?? '');

const navTitle = (meta: Record<string, string>): string =>
  meta.num ? `${chapterLabel(meta)} · ${meta.title}` : chapterLabel(meta);

// 서론은 '서론 · 들어가기 전에', 제목이 이미 '결론.' 으로 시작하는 결론은 제목 그대로 쓴다.
const indexTitle = (meta: Record<string, string>): string => {
  const title = meta.title ?? '';
  if (meta.num) return navTitle(meta);
  const label = chapterLabel(meta);
  return title.startsWith(label) ? title : `${label} · ${title}`;
};

export function buildLectureMarkdown(sources: SourceChapter[], lectureTitle: string): LectureFile[] {
  const refSource = sources.find((s) => s.meta.id === 'references');
  const refs = refSource ? parseReferences(refSource.body) : new Map<string, Reference>();
  const chapters = sources.filter((s) => s.meta.id !== 'references');

  const files: LectureFile[] = chapters.map((c, i) => {
    const prev = chapters[i - 1];
    const next = chapters[i + 1];
    const nav = [
      prev ? `[← ${navTitle(prev.meta)}](./${prev.file})` : '',
      '[목차](./index.md)',
      next ? `[${navTitle(next.meta)} →](./${next.file})` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const cited = [...new Set([...c.body.matchAll(/\[@(\d+)\]/g)].map((m) => m[1] ?? ''))].sort();
    const body = convertBody(c.body).replace(/\[@(\d+)\]/g, '[$1]');
    const refList = cited.length
      ? `\n\n## 참고 문헌\n\n${cited.map((id) => `- [${id}] ${refs.get(id)?.text ?? '(목록에 없음)'}`).join('\n')}`
      : '';
    const title = c.meta.num ? `${chapterLabel(c.meta)}. ${c.meta.title}` : (c.meta.title ?? '');
    const front = [
      '---',
      `title: ${JSON.stringify(c.meta.title)}`,
      ...(c.meta.num ? [`chapter: ${Number(c.meta.num)}`] : []),
      `lecture: ${JSON.stringify(lectureTitle)}`,
      '---',
    ].join('\n');

    return {
      fileName: c.file,
      source: `${front}\n\n# ${title}\n\n${nav}\n\n${body}${refList}\n\n---\n\n${nav}\n`,
    };
  });

  const index = [
    '---',
    `title: ${JSON.stringify(lectureTitle)}`,
    '---',
    '',
    `# ${lectureTitle}`,
    '',
    '장마다 한 파일이다. 각 장은 앞 장의 사례를 이어받으므로 순서대로 읽는다. 인용 번호 [NN]의 출처는 각 파일 끝의 참고 문헌에 있다.',
    '',
    ...chapters.map((c) => `- [${indexTitle(c.meta)}](./${c.file})`),
    '',
  ].join('\n');

  return [...files, { fileName: 'index.md', source: index }];
}
