import { describe, expect, it } from 'vitest';
import {
  CHAPTERS, CHARACTERS, FINALE, FRAGMENTS, FRAGMENT_ORDER, VALLEY_NAME,
} from '../src/story/content';
import { chapterObjectives, OBJECTIVES, relationshipLevels } from '../src/story/engine';
import type { Line, Objective } from '../src/story/types';
import { DIMENSIONS, IDENTITY_OF } from '../src/story/identity';

/** Every string in a value, recursively (functions are called with sample args). */
function strings(x: unknown, out: string[] = []): string[] {
  if (typeof x === 'string') out.push(x);
  else if (typeof x === 'function') out.push(String((x as (n: number) => string)(3)), String((x as (n: number) => string)(7)));
  else if (Array.isArray(x)) x.forEach((v) => strings(v, out));
  else if (x && typeof x === 'object') Object.values(x).forEach((v) => strings(v, out));
  return out;
}
const lines = (c: (typeof CHAPTERS)[number]): Line[] => {
  const out: Line[] = [...c.intro, ...c.milestones.map((m) => m.line), ...c.reactions.map((m) => m.line)];
  for (const o of OBJECTIVES.values()) if (o.doneLine && o.id.startsWith(c.id.slice(0, 2))) out.push(o.doneLine);
  return out;
};
const allObjectives = (c: (typeof CHAPTERS)[number]): Objective[] => {
  const out: Objective[] = [];
  const add = (o: Objective) => { out.push(o); if (o.spec.kind === 'allOf' || o.spec.kind === 'anyOf') o.spec.parts.forEach(add); };
  chapterObjectives(c).forEach(add);
  return out;
};

describe('narrative content', () => {
  it('has seven chapters in order, each with one featured character and one fragment', () => {
    expect(CHAPTERS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(CHAPTERS.map((c) => c.town)).toEqual(['Willowbrook', 'Millhaven', 'Bellwater', 'Ironwood', 'Market Cross', 'Fernhill', 'Old Station']);
    expect(CHAPTERS.map((c) => c.featured)).toEqual(['clara', 'amelie', 'noah', 'henri', 'sofia', 'noah', 'elias']);
    expect(CHAPTERS.map((c) => c.fragment)).toEqual(FRAGMENT_ORDER);
    expect(new Set(CHAPTERS.map((c) => c.seed)).size).toBe(7);
  });

  it('gives every chapter its required parts', () => {
    for (const c of CHAPTERS) {
      expect(c.letter.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.letter.at(-1), c.id).toMatch(/Elias/);
      expect(c.background.length).toBeGreaterThan(80);
      expect(c.intro.length).toBeGreaterThanOrEqual(2);
      expect(c.intro.every((l) => l.who === c.featured)).toBe(true);
      expect(c.secondary).toHaveLength(2);
      expect(CHARACTERS[c.request.from]).toBeDefined();
      expect(c.milestones.length).toBeGreaterThanOrEqual(1);
      expect(c.milestones.length).toBeLessThanOrEqual(3);
      expect(c.endings.restored).not.toBe(c.endings.recovering);
      expect(c.endings.postscript).toMatch(/^P\.S\./);
      for (const d of DIMENSIONS) expect(c.endings.identity[IDENTITY_OF[d]], `${c.id} ${d}`).toBeTruthy();
      expect(c.endings.identity.thriving).toBeTruthy();
    }
  });

  it('uses unique objective and event ids, and milestone triggers that exist in the same chapter', () => {
    const ids = CHAPTERS.flatMap((c) => allObjectives(c).map((o) => o.id));
    expect(new Set(ids).size).toBe(ids.length);
    const ev = CHAPTERS.flatMap((c) => [...c.milestones, ...c.reactions].map((e) => e.id));
    expect(new Set(ev).size).toBe(ev.length);
    for (const c of CHAPTERS) {
      const own = new Set(allObjectives(c).map((o) => o.id));
      for (const m of c.milestones) if (m.trigger.on === 'objective') expect(own.has(m.trigger.id), m.id).toBe(true);
      for (const m of c.milestones) if (m.trigger.on === 'turn') expect(m.trigger.n).toBeGreaterThanOrEqual(1);
      for (const m of c.milestones) if (m.trigger.on === 'turn') expect(m.trigger.n).toBeLessThan(25);
    }
  });

  it('only lets known characters speak or be pleased', () => {
    for (const c of CHAPTERS) {
      for (const l of lines(c)) expect(CHARACTERS[l.who], l.text).toBeDefined();
      for (const o of allObjectives(c)) for (const who of Object.keys(o.pleases ?? {})) expect(CHARACTERS[who as keyof typeof CHARACTERS]).toBeDefined();
    }
  });

  it('has no placeholder text anywhere', () => {
    const all = strings({ CHAPTERS, CHARACTERS, FRAGMENTS, FINALE });
    expect(all.length).toBeGreaterThan(300);
    for (const s of all) {
      expect(s.trim(), 'empty string').not.toBe('');
      expect(s).not.toMatch(/\b(TODO|TBD|FIXME|lorem|ipsum|placeholder|XXX)\b/i);
      expect(s).not.toMatch(/\{\{|\$\{/);
    }
  });

  it('gives every character a full profile and a greeting at each relationship level', () => {
    for (const ch of Object.values(CHARACTERS)) {
      for (const k of ['name', 'role', 'illustration', 'personality', 'bio', 'goal'] as const) expect(ch[k].length, `${ch.id}.${k}`).toBeGreaterThan(5);
      expect(ch.favourites.length).toBeGreaterThan(0);
      for (const l of [0, 1, 2, 3, 4] as const) expect(ch.greetings[l]).toBeTruthy();
      expect(FINALE.farewells[ch.id]).toHaveLength(3);
    }
    expect(Object.values(CHARACTERS).filter((c) => c.recurring).map((c) => c.id).sort()).toEqual(['amelie', 'clara', 'elias', 'noah']);
  });

  it('lets every main character reach the closest friendship through story goals alone', () => {
    const lv = relationshipLevels([...OBJECTIVES.keys()], 7);
    for (const id of ['elias', 'clara', 'amelie', 'noah'] as const) expect(lv[id], id).toBe(4);
    for (const id of ['henri', 'sofia'] as const) expect(lv[id], id).toBeGreaterThanOrEqual(3);
    expect(Object.values(relationshipLevels([], 0)).every((l) => l === 0)).toBe(true);
  });
});

describe('the mystery', () => {
  const text = (id: keyof typeof FRAGMENTS) => `${FRAGMENTS[id].text} ${FRAGMENTS[id].clue}`;
  it('foreshadows the valley’s name before revealing it', () => {
    expect(text('photograph')).toContain('HORN VALE');
    expect(text('recipe')).toMatch(/Lanthorn/);
    expect(text('map')).toContain('LANTH');
    expect(text('timetable')).toContain(VALLEY_NAME);
  });
  it('never states the full name in a fragment before the timetable', () => {
    for (const id of FRAGMENT_ORDER.slice(0, -1)) expect(text(id), id).not.toContain(VALLEY_NAME);
  });
  it('only lets Elias guess the name once the lantern clue is found (chapter 5 on)', () => {
    for (const c of CHAPTERS.slice(0, 4)) expect(strings(c).join(' '), c.id).not.toContain(VALLEY_NAME);
    expect(CHAPTERS[4].letter.join(' ')).toContain(VALLEY_NAME);
  });
  it('points to Elias as the porter boy consistently', () => {
    expect(text('ticket')).toContain('E.M.');
    expect(CHARACTERS.elias.name).toBe('Elias Marlow');
    expect(text('timetable')).toContain('E. Marlow');
    expect(text('map')).toMatch(/— E\./);
    // Chapter 4's letter is where Elias admits the initials; no chapter contradicts it.
    expect(CHAPTERS[3].letter.join(' ')).toMatch(/"E\.M\." is me/);
  });
  it('ends with the station reopening and the Festival returning', () => {
    expect(FINALE.train).toMatch(/Festival Special/);
    expect(CHAPTERS[6].endings.restored).toMatch(/lanterns/i);
  });
});
