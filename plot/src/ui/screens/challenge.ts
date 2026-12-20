import { randomSeed } from '../../engine/rng';
import { challengeFromHash, challengeUrl, LIMITS, makeChallenge, type ChallengePayload } from '../../social/challenge';
import { getSettings, setSettings } from '../../storage/persist';
import { h, toast } from '../dom';
import { modal } from '../modal';
import { icon } from '../icons';
import { nav, show } from '../nav';
import { siteUrl } from './end';

/** Home → "Challenge a friend". */
function challengeFriend() {
  let close = () => {};
  close = modal('Challenge a friend', h('div', { class: 'stack' },
    h('p', {}, 'Send a friend a map: they get exactly the same 27 cards you do.'),
    h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); nav.startFree(); toast('When you finish, tap “Challenge a friend” to send your score'); } },
      'Build it first, then send my score'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => { close(); sendChallenge(randomSeed()); } }, 'Just send a fresh map'),
    h('p', { class: 'muted small' }, 'No accounts, no server: the map travels inside the link itself.')));
}

/** Compose + share a challenge link for a seed (optionally with the sender's score). */
function sendChallenge(seed: string, score?: number) {
  const settings = getSettings();
  const nameIn = h('input', { type: 'text', maxlength: LIMITS.name, value: settings.displayName ?? '', placeholder: 'e.g. Sam', autocomplete: 'nickname' }) as HTMLInputElement;
  const msgIn = h('input', { type: 'text', maxlength: LIMITS.msg, placeholder: 'e.g. Can you beat my little town?' }) as HTMLInputElement;
  const withScore = h('input', { type: 'checkbox', checked: score != null }) as HTMLInputElement;

  const build = () => {
    setSettings({ ...getSettings(), displayName: nameIn.value.trim().slice(0, LIMITS.name) });
    const p = makeChallenge(seed, { name: nameIn.value, msg: msgIn.value, score: withScore.checked ? score : undefined });
    const url = challengeUrl(siteUrl(), p);
    const who = p.name ? `${p.name} challenges you` : 'You’ve been challenged';
    const text = `${who} to Plot!${p.score != null ? ` My town scored ${p.score} — can you beat it?` : ''}${p.msg ? `\n“${p.msg}”` : ''}`;
    return { url, text };
  };

  modal('Send a challenge', h('div', { class: 'stack' },
    h('label', { class: 'field' }, h('span', {}, 'Your name (optional)'), nameIn),
    h('label', { class: 'field' }, h('span', {}, 'A short message (optional)'), msgIn),
    score != null ? h('label', { class: 'toggle' }, withScore, ` Include my score (${score})`) : null,
    h('div', { class: 'row' },
      'share' in navigator ? h('button', { class: 'btn primary', type: 'button', onclick: async () => {
        const { url, text } = build();
        try { await navigator.share({ text, url }); } catch { /* cancelled */ }
      } }, 'Share link') : null,
      h('button', { class: 'btn' + ('share' in navigator ? ' ghost' : ' primary'), type: 'button', onclick: async () => {
        const { url, text } = build();
        try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Challenge link copied'); }
        catch { modal('Copy this link', h('textarea', { class: 'share-text', readonly: true, rows: 5 }, `${text}\n${url}`)); }
      } }, 'Copy link')),
    h('p', { class: 'muted small' }, 'Scores in links are self-reported. Without a server, Plot can’t verify them — it’s all in good fun.')));
}

/** Someone opened a #challenge= link. */
function challengeIntro(p: ChallengePayload) {
  const who = p.name ?? 'A friend';
  show(h('section', { class: 'screen challenge-intro' },
    h('header', { class: 'bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to menu', onclick: () => nav.home() }, '←'),
      h('div', { class: 'title-block' }, h('span', { class: 'mini-brand' }, 'PLOT'), h('h1', { class: 'title' }, 'Friend challenge')),
      h('span', { class: 'icon-btn spacer' })),
    h('div', { class: 'panel center' },
      icon('community', 48, 'big-icon'),
      h('h2', {}, `${who} sent you a map`),
      p.msg ? h('blockquote', {}, `“${p.msg}”`) : null,
      p.score != null ? h('p', {}, `Their town scored `, h('strong', {}, p.score), ' pts ', h('span', { class: 'muted small' }, '(self-reported)')) : null,
      h('p', { class: 'muted' }, 'Same 27 cards, same rules. This is a friendly game — it won’t affect your daily results or streak.'),
      h('button', { class: 'btn primary big', type: 'button', onclick: () => nav.startChallenge(p) }, 'Build on this map'))), 'challenge');
}

/** Read a challenge from the URL hash, then clear it so a reload doesn't re-trigger it. */
export function handleHash(): boolean {
  const r = challengeFromHash(location.hash);
  if (!r) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (r.ok) { challengeIntro(r.payload); return true; }
  nav.home();
  modal('Hmm, that link didn’t work', h('div', {},
    h('p', {}, r.reason === 'version'
      ? 'This challenge was made with a different version of Plot’s rules, so the map wouldn’t be the same. Ask your friend to send a new link.'
      : 'This challenge link looks incomplete or damaged. Ask your friend to send it again.')));
  return true;
}

Object.assign(nav, { challengeFriend, sendChallenge, challengeIntro });
