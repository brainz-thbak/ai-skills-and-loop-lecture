import { hydrateRoot } from 'react-dom/client';
import { Presentation } from './presentation-app.tsx';
import './presentation.css';

const root = document.getElementById('root');
if (root) hydrateRoot(root, <Presentation />);
