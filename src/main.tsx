import { hydrateRoot } from 'react-dom/client';
import { Notes } from './notes-app.tsx';
import './style.css';

const root = document.getElementById('root');
const article = root?.querySelector<HTMLElement>('#sheets');
if (root && article) {
  const chapters = Array.from(article.querySelectorAll<HTMLElement>('section[data-toc]')).flatMap((section) => {
    const heading = section.querySelector('h2[id]');
    if (!heading) return [];
    return [{
      id: heading.id,
      number: heading.querySelector('.chapter-index')?.textContent ?? '',
      label: section.dataset.toc ?? '',
    }];
  });
  hydrateRoot(root, <Notes summary={document.body.dataset.notes === 'summary'} sourceHtml={article.innerHTML} chapters={chapters} />);
}
