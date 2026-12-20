// Generates CHAPTERS.md and CHARACTER_GUIDE.md from the shipped story content,
// so the docs can't drift from the game. Run: npm run story:docs
import { writeFileSync } from 'node:fs';
import { BUILDINGS } from '../src/engine/buildings';
import { CAMPAIGN_TAGLINE, CAMPAIGN_TITLE, CHAPTERS, CHARACTERS, FINALE, FRAGMENTS, LEVEL_NAMES } from '../src/story/content';
import { chapterObjectives, LEVEL_AT } from '../src/story/engine';
import { IDENTITY_NAME } from '../src/story/identity';
import { playedCards, solve } from '../src/story/solver';
import type { Line, Objective, Trigger } from '../src/story/types';

const name = (id: keyof typeof CHARACTERS) => CHARACTERS[id].name;
const first = (id: keyof typeof CHARACTERS) => name(id).split(' ')[0];
const q = (l: Line) => `**${first(l.who)}:** ${l.text}` + Object.entries(l.byLevel ?? {}).map(([lv, t]) => `\n  - *(at ${LEVEL_NAMES[Number(lv)]} or closer)* ${t}`).join('');
const pleases = (o: Objective) => Object.entries(o.pleases ?? {}).map(([k, n]) => `${first(k as keyof typeof CHARACTERS)} +${n}`).join(', ');
const trig = (t: Trigger) => (t.on === 'turn' ? `after building ${t.n}` : t.on === 'objective' ? `when “${t.id}” is met` : 'when the pattern appears');

function objective(o: Objective, depth = 0): string {
  const pad = '  '.repeat(depth);
  let s = `${pad}- **${o.label}** \`${o.id}\`` + (o.hint ? ` (${o.hint})` : '') + (o.pleases ? ` · pleases ${pleases(o)}` : '');
  if (o.doneLine) s += `\n${pad}  - On completion: ${q(o.doneLine)}`;
  if (o.spec.kind === 'allOf' || o.spec.kind === 'anyOf') {
    s += `\n${pad}  - ${o.spec.kind === 'allOf' ? 'All of' : 'Any one of'}:\n` + o.spec.parts.map((p) => objective(p, depth + 2)).join('\n');
  }
  return s;
}

let ch = `# Chapters\n\n*Generated from \`src/story/content\` by \`npm run story:docs\`. Do not edit by hand.*\n\n**${CAMPAIGN_TITLE}**: ${CAMPAIGN_TAGLINE}.\n\n`;
ch += 'Each chapter uses a fixed map (deck seed). The test suite proves every goal in a chapter can be met together on that map, and that each goal on its own can be met on any deck. Story goals never change the score.\n\n';
for (const c of CHAPTERS) {
  const proof = solve(playedCards(c.seed), chapterObjectives(c));
  ch += `## ${c.number}. ${c.town}: ${c.title}\n\n`;
  ch += `Featured: **${name(c.featured)}**, ${CHARACTERS[c.featured].role}. Map seed \`${c.seed}\`. Fragment: *${FRAGMENTS[c.fragment].title}*.\n\n`;
  ch += `### Elias’s letter\n\n${c.letter.map((p) => '> ' + p.replace(/\n/g, '  \n> ')).join('\n>\n')}\n\n`;
  ch += `### The town\n\n${c.background}\n\n### Introduction\n\n${c.intro.map((l) => '- ' + q(l)).join('\n')}\n\n`;
  ch += `### Main mission\n\n${objective(c.mission)}\n\n### Side goals\n\n${c.secondary.map((o) => objective(o)).join('\n')}\n\n`;
  ch += `### Personal request from ${first(c.request.from)}\n\n${objective(c.request)}\n\n`;
  ch += `### Milestones\n\n${c.milestones.map((m) => `- ${trig(m.trigger)}: ${q(m.line)}`).join('\n')}\n\n`;
  ch += `### Neighbourhood reactions\n\n${c.reactions.map((m) => `- ${trig(m.trigger)} (\`${m.trigger.on === 'pattern' ? m.trigger.spec.kind : ''}\`): ${q(m.line)}`).join('\n')}\n\n`;
  ch += `### Ending\n\n- **Restored** (main mission met): ${c.endings.restored}\n- **Recovering** (not yet): ${c.endings.recovering}\n- **Request met:** ${c.endings.request}\n- **Town identity reaction:**\n`;
  ch += Object.entries(c.endings.identity).map(([k, v]) => `  - *${IDENTITY_NAME[k as keyof typeof IDENTITY_NAME]}:* ${v}`).join('\n') + '\n';
  ch += `- **Elias:** ${c.endings.postscript}\n\n`;
  if (proof) {
    ch += `<details><summary>One layout that meets every goal on this map</summary>\n\n\`\`\`\n`;
    for (let r = 0; r < 5; r++) ch += proof.slice(r * 5, r * 5 + 5).map((t) => BUILDINGS[t!].emoji).join(' ') + '\n';
    ch += '```\n\n</details>\n\n';
  }
}
ch += `## Finale: ${FINALE.title}\n\n${FINALE.opening.join('\n\n')}\n\n${FINALE.train}\n\n${FINALE.nameReveal} **Lanthorn Vale**.\n\n${FINALE.closing.join('\n\n')}\n\n`;
ch += `- ${FINALE.restoredNote(7)}\n- ${FINALE.restoredNote(4)}\n\nFarewells (by friendship: up to Acquaintance / Friend–Close friend / Kindred spirit):\n\n`;
ch += Object.entries(FINALE.farewells).map(([k, v]) => `- **${first(k as keyof typeof CHARACTERS)}:** ${v.join(' / ')}`).join('\n') + '\n\n';
ch += '## Fragments\n\n' + Object.values(FRAGMENTS).map((f, i) => `${i + 1}. **${f.title}.** ${f.object} ${f.text} *${f.clue}*`).join('\n') + '\n';
writeFileSync('CHAPTERS.md', ch);

let cg = `# Character guide\n\n*Generated from \`src/story/content/characters.ts\` by \`npm run story:docs\`. Do not edit by hand.*\n\n`;
cg += `Friendship levels: ${LEVEL_NAMES.map((l, i) => `${l} (${LEVEL_AT[i]}+ points)`).join(', ')}. Points come only from story goals (each counts once, however often it’s met), plus one point for Elias per fully restored town. Score never affects friendship.\n\n`;
for (const c of Object.values(CHARACTERS)) {
  const appears = CHAPTERS.filter((x) => x.featured === c.id || [...x.intro, ...x.milestones.map((m) => m.line), ...x.reactions.map((m) => m.line)].some((l) => l.who === c.id)).map((x) => x.town);
  cg += `## ${c.name}\n\n*${c.role}.* ${c.recurring ? 'Main character.' : 'Chapter character.'}\n\n`;
  cg += `- **Illustration:** ${c.illustration} (SVG portrait in \`src/ui/portraits.ts\`)\n- **Personality:** ${c.personality}\n- **Biography:** ${c.bio}\n- **Personal goal:** ${c.goal}\n`;
  cg += `- **Favourite buildings:** ${c.favourites.map((b) => BUILDINGS[b].name).join(', ')}\n- **Appears in:** ${appears.join(', ') || 'letters only'}\n`;
  cg += `- **Greeting by friendship:**\n${([0, 1, 2, 3, 4] as const).map((l) => `  - ${LEVEL_NAMES[l]}: “${c.greetings[l]}”`).join('\n')}\n`;
  cg += `- **At the Festival:** ${FINALE.farewells[c.id].join(' / ')}\n\n`;
}
writeFileSync('CHARACTER_GUIDE.md', cg);
console.log('Wrote CHAPTERS.md and CHARACTER_GUIDE.md');
