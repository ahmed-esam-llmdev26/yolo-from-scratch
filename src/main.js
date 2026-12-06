import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/home.css';
import { initTheme } from './ui/theme.js';
import { renderTopbar } from './ui/shell.js';
import { startRouter } from './router.js';

initTheme();

const app = document.getElementById('app');
const topbar = renderTopbar(app);
const main = document.createElement('main');
main.id = 'main';
main.className = 'view';
app.append(main);

startRouter(main, topbar);
