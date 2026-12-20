import './ui/styles.css';
import './ui/screens/home';
import './ui/screens/game';
import './ui/screens/end';
import './ui/screens/results';
import './ui/screens/gallery';
import './ui/screens/collection';
import './ui/screens/rules';
import './ui/screens/campaign';
import { handleHash } from './ui/screens/challenge';
import { nav } from './ui/nav';
import { applyCosmetics } from './ui/theme';

applyCosmetics();
if (!handleHash()) nav.home();
window.addEventListener('hashchange', () => handleHash());

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is best-effort */ });
  });
}
