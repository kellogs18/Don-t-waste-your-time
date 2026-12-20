import './ui/styles.css';
import './ui/screens/home';
import './ui/screens/game';
import './ui/screens/end';
import './ui/screens/results';
import './ui/screens/gallery';
import './ui/screens/collection';
import './ui/screens/rules';
import './ui/screens/campaign';
import './ui/screens/ranked';
import './ui/screens/village';
import './ui/screens/cards';
import './ui/screens/community';
import { handleHash } from './ui/screens/challenge';
import { nav } from './ui/nav';
import { applyCosmetics } from './ui/theme';

applyCosmetics();
function route() {
  const m = /^#visit=(.+)$/.exec(location.hash);
  if (m) { nav.visit(m[1]); return true; }
  return handleHash();
}
if (!route()) nav.home();
window.addEventListener('hashchange', () => route());

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is best-effort */ });
  });
}
