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
        'index.html': { dir: 'content', summary: false },
        'summary.html': { dir: 'content-summary', summary: true },
      },
      { dir: 'content', out: 'lecture', title: '스킬과 피드백 루프로 품질 높이기' },
    ),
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
        summary: page('summary.html'),
        presentation: page('presentation.html'),
      },
    },
  },
});
