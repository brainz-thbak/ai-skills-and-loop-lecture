import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { defineConfig } from 'vite';
import { lectureContent } from './plugins/lecture-content.ts';
import { Presentation } from './src/presentation-app.tsx';

const page = (name: string): string => fileURLToPath(new URL(name, import.meta.url));

// GitHub Pages 는 https://<user>.github.io/<repo>/ 하위 경로로 서빙하므로 자산 경로를 상대 경로로 만든다.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    lectureContent(
      {
        'index.html': { dir: 'content' },
      },
      { dir: 'content', out: 'lecture', title: '스킬과 피드백 루프로 품질 높이기' },
    ),
    {
      // 개발 서버는 public/ 의 .md 를 charset 없이 내보내 브라우저가 한글을 깨뜨린다. UTF-8 을 명시해 직접 보낸다.
      name: 'markdown-utf8',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
          const file = join(server.config.publicDir, path);
          if (!path.endsWith('.md') || !file.startsWith(server.config.publicDir) || !existsSync(file)) return next();
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          res.end(readFileSync(file));
        });
      },
    },
    {
      name: 'lecture-presentation',
      transformIndexHtml(html) {
        return html.replace('<!-- lecture:slides -->', () =>
          renderToString(createElement(Presentation)),
        );
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        main: page('index.html'),
        presentation: page('presentation.html'),
      },
    },
  },
});
