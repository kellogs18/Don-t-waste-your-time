import { beforeEach, describe, expect, it } from 'vitest';
import { botPlay } from '../src/engine/bots';
import { CONFIG } from '../src/engine/config';
import { newGame, place, type GameState } from '../src/engine/game';
import { recordFromGame, validateMatch, withValidation } from '../src/engine/match';
import { scoreGrid, totalScore } from '../src/engine/scoring';
import { configFor, sanitizeLoadout, VARIANTS } from '../src/engine/variants';
import { add, canAfford, ECONOMY, RESOURCES, sanitizeWallet, spend, type Wallet } from '../src/meta/economy';
import { applyTrophies, daysLeftInSeason, leagueIndex, LEAGUES, outcomeOf, seasonEnd, seasonOf, seasonReset, seasonStart, trophyDelta } from '../src/meta/leagues';
import { finishMatch, newRanked, rollSeason, sanitizeRanked, startMatch } from '../src/meta/ranked';
import { BOT_TIERS, makeRival } from '../src/meta/rivals';
import {
  build, BUILDINGS_V, canBuild, canUpgrade, costFor, DISTRICTS, harvest, historyLimit, LOT_COUNT, newVillage, sanitizeVillage, upgrade, type Progress,
} from '../src/meta/village';
import { CARD_UNLOCKS, craftCost, earnedCards, EMPTY_CARDS, grantCards, sanitizeCards, setLoadout } from '../src/meta/cards';
import { claim, getCards, getRanked, getVillage, getWallet, onGameFinished, setRanked, setWallet, beginRanked, doCraft, setVillage } from '../src/meta/state';
import { memoryBackend, setBackend } from '../src/storage/store';
import { getDailyResults, recordFinished } from '../src/storage/persist';
import { dailySeed } from '../src/engine/daily';
import { weekOf, weeklySeed } from '../src/meta/weekly';
import { g } from './helpers';

const TODAY = '2027-01-05';
const AT = TODAY + 'T10:00:00.000Z';
const finish = (s: GameState) => { while (s.moves.length < 25) s = place(s, 0, s.grid.indexOf(null)); return s; };
const rich: Wallet = { coins: 1e6, timber: 1e6, stone: 1e6, community: 1e6 };
const P = (o: Partial<Progress> = {}): Progress => ({ battles: 0, chaptersDone: [], peakLeague: 0, ...o });

describe('card variants (casual only)', () => {
  it('base config is untouched by an empty loadout', () => {
    expect(configFor({})).toBe(CONFIG);
    expect(configFor(undefined)).toBe(CONFIG);
  });
  it('applies a linear variant rule to its own category only', () => {
    const cfg = configFor({ house: 'cottage' });
    // Cottage: 1 + 2 per Park − 3 per Factory. House r1c2: Park left, Factory right → 1 + 2 − 3 = 0.
    const grid = g('PHX.. ..... ..... ..... .....');
    expect(scoreGrid(grid, cfg).cells[1]).toBe(0);
    expect(scoreGrid(grid).cells[1]).toBe(1); // base: 1 + 2 − 2
    expect(scoreGrid(grid, cfg).cells[0]).toBe(scoreGrid(grid).cells[0]); // park unchanged
  });
  it('supports row, column, distinct and capped rules', () => {
    expect(scoreGrid(g('F.... F.... F.... ..... .....'), configFor({ farm: 'orchard' })).byType.farm).toBe(12);
    expect(scoreGrid(g('M.HFP ..... ..... ..... .....'), configFor({ market: 'trading-post' })).cells[0]).toBe(6);
    expect(scoreGrid(g('HPH.. .H... ..... ..... .....'), configFor({ park: 'flower-garden' })).cells[1]).toBe(4); // 3 houses × 2, max 4
    expect(scoreGrid(g('.H... HMF.. .X... ..... .....'), configFor({ market: 'general-store' })).cells[6]).toBe(6); // 3 + 3 types
  });
  it('Well variants: linear (no doubling) and restricted tripling', () => {
    const grid = g('HW... P.... ..... ..... .....');
    const fountain = scoreGrid(grid, configFor({ well: 'fountain' }));
    expect(fountain.cells[1]).toBe(2); // 1 + 1 neighbour
    expect(fountain.doubled.size).toBe(0);
    // Water Tower ignores the House, triples the Farm.
    const t = g('FF... HW... .F... ..... .....');
    const tower = scoreGrid(t, configFor({ well: 'water-tower' }));
    expect(tower.doubled.get(6)).toBe(1);
    expect(tower.cells[6]).toBe(2 * tower.cells[1]);
  });
  it('drops mismatched or unknown cards from a loadout', () => {
    expect(sanitizeLoadout({ house: 'mill', farm: 'orchard', park: 'nope' })).toEqual({ farm: 'orchard' });
    expect(configFor({ house: 'mill' } as never)).toBe(CONFIG);
  });
  it('only free play keeps a loadout; ranked, daily, challenge and story games use base rules', () => {
    expect(newGame('x', { mode: 'free', loadout: { house: 'cottage' } }).loadout).toEqual({ house: 'cottage' });
    for (const mode of ['ranked', 'daily', 'challenge', 'campaign'] as const) expect(newGame('x', { mode, loadout: { house: 'cottage' } }).loadout).toBeUndefined();
  });
  it('every variant has a name, effect text and an unlock source', () => {
    expect(VARIANTS).toHaveLength(18);
    for (const v of VARIANTS) {
      expect(v.rule.name.length).toBeGreaterThan(3);
      expect(v.rule.text.length).toBeGreaterThan(10);
      expect(CARD_UNLOCKS[v.id]).toBeDefined();
    }
    for (const b of ['house', 'farm', 'park', 'factory', 'market', 'well']) expect(VARIANTS.filter((v) => v.base === b)).toHaveLength(3);
  });
});

describe('match records and validation', () => {
  const played = botPlay('ranked:test', BOT_TIERS[3].skill, 'k');
  const rec = recordFromGame(played, { matchId: 'm-1', playerId: 'p-1' }, AT);
  it('records the required fields and validates by full replay', () => {
    expect(rec).toMatchObject({ matchId: 'm-1', playerId: 'p-1', deckSeed: 'ranked:test', scenarioVersion: 1, boardSize: 5, completedAt: AT });
    expect(rec.placements).toHaveLength(25);
    const v = validateMatch(rec);
    expect(v.ok && v.score).toBe(totalScore(played.grid));
    expect(withValidation(rec, 'server').validation).toEqual({ status: 'valid', by: 'server' });
  });
  it('rejects tampered records', () => {
    const bad = (patch: object) => validateMatch({ ...rec, ...patch });
    expect(bad({ finalScore: rec.finalScore + 1 }).ok).toBe(false);
    expect(bad({ deckSeed: 'ranked:other' }).ok).toBe(false);
    expect(bad({ scenarioVersion: 99 }).ok).toBe(false);
    expect(bad({ placements: rec.placements.slice(0, 24) }).ok).toBe(false);
    const swapped = rec.placements.map((p, i) => (i === 3 ? { ...p, type: p.type === 'house' ? 'farm' : 'house' } : p));
    expect(bad({ placements: swapped })).toMatchObject({ ok: false });
    const dup = rec.placements.map((p, i) => (i === 5 ? { ...p, cell: rec.placements[0].cell } : p));
    expect(bad({ placements: dup })).toMatchObject({ ok: false, reason: expect.stringContaining('not free') });
    expect(validateMatch(null).ok).toBe(false);
  });
});

describe('bots and rivals', () => {
  it('are deterministic and never see the deck order', () => {
    const a = botPlay('ranked:s', BOT_TIERS[5].skill, 'm');
    const b = botPlay('ranked:s', BOT_TIERS[5].skill, 'm');
    expect(a.grid).toEqual(b.grid);
    expect(makeRival('k', 300)).toEqual(makeRival('k', 300));
  });
  it('get stronger with each league tier', () => {
    const mean = (tier: number) => { let s = 0; for (let i = 0; i < 40; i++) s += totalScore(botPlay('cal:' + i, BOT_TIERS[tier].skill, 'x' + i).grid); return s / 40; };
    const m = [0, 2, 4, 6].map(mean);
    for (let i = 1; i < m.length; i++) expect(m[i]).toBeGreaterThan(m[i - 1]);
  });
  it('rivals are clearly computer players matched to your league', () => {
    const r = makeRival('x', LEAGUES[4].floor + 10);
    expect(r.tier).toBe(4);
    expect(Math.abs(r.trophies - (LEAGUES[4].floor + 10))).toBeLessThanOrEqual(60);
    expect(BOT_TIERS).toHaveLength(LEAGUES.length);
  });
});

describe('leagues, trophies and seasons', () => {
  it('maps trophies to seven leagues', () => {
    expect(LEAGUES.map((l) => l.name)).toEqual(['Wood', 'Stone', 'Bronze', 'Silver', 'Gold', 'Crystal', 'Master']);
    expect(leagueIndex(0)).toBe(0);
    expect(leagueIndex(199)).toBe(0);
    expect(leagueIndex(200)).toBe(1);
    expect(leagueIndex(99999)).toBe(6);
  });
  it('wins pay more than losses cost; upsets pay more', () => {
    expect(trophyDelta(500, 500, 'win')).toBe(30);
    expect(trophyDelta(500, 500, 'loss')).toBe(-20);
    expect(trophyDelta(500, 700, 'win')).toBe(38);
    expect(trophyDelta(500, 300, 'loss')).toBe(-28);
    expect(trophyDelta(500, 500, 'draw')).toBe(5);
    expect(outcomeOf(80, 80)).toBe('draw');
  });
  it('never drops you below a league floor you reached this season', () => {
    expect(applyTrophies(460, -20, LEAGUES[2].floor)).toBe(450);
    expect(applyTrophies(5, -20, 0)).toBe(0);
  });
  it('seasons are four weeks long, UTC', () => {
    expect(seasonOf('2026-12-20')).toBe(1);
    expect(seasonOf('2027-01-16')).toBe(1);
    expect(seasonOf('2027-01-17')).toBe(2);
    expect(seasonStart(2)).toBe('2027-01-17');
    expect(seasonEnd(1)).toBe('2027-01-16');
    expect(daysLeftInSeason('2027-01-16')).toBe(1);
  });
  it('soft reset only trims above Silver and keeps peaks', () => {
    expect(seasonReset(600)).toBe(600);
    expect(seasonReset(LEAGUES[3].floor + 400)).toBe(LEAGUES[3].floor + 200);
    let r = { ...newRanked('2027-01-10', 'p-1'), trophies: 1700, peakLeague: 5, seasonPeakLeague: 5, floorLeague: 5, peakTrophies: 1700 };
    const { state, ended } = rollSeason(r, '2027-01-20');
    expect(ended).toEqual([{ season: 1, peakLeague: 5 }]);
    expect(state.trophies).toBe(seasonReset(1700));
    expect(state.peakLeague).toBe(5);
    expect(state.peakTrophies).toBe(1700);
    expect(state.floorLeague).toBe(leagueIndex(state.trophies));
    expect(rollSeason(state, '2027-01-21').ended).toEqual([]);
    r = state;
  });
});

describe('ranked matches', () => {
  it('resolves a duel, updates trophies and keeps a validated record', () => {
    let st = startMatch(newRanked(TODAY, 'p-1'), TODAY);
    const p = st.pending!;
    const s = finish(newGame(p.seed, { mode: 'ranked', matchId: p.matchId }));
    const { state, summary } = finishMatch(st, s, AT);
    expect(summary.record.validation.status).toBe('valid');
    expect(summary.rivalRecord.validation.status).toBe('valid');
    expect(summary.myScore).toBe(totalScore(s.grid));
    expect(summary.trophiesAfter - summary.trophiesBefore).toBe(summary.delta);
    expect(state.pending).toBeNull();
    expect(state.wins + state.losses + state.draws).toBe(1);
    expect(state.history[0].matchId).toBe(p.matchId);
    // Same seed, same rival → same rival board (deterministic, server-reproducible).
    expect(botPlay(p.seed, p.rival.skill, p.matchId).grid).toEqual(summary.rivalGrid);
    st = state;
  });
  it('refuses a game that is not the pending match', () => {
    const st = startMatch(newRanked(TODAY, 'p-1'), TODAY);
    expect(() => finishMatch(st, finish(newGame('ranked:other', { mode: 'ranked', matchId: st.pending!.matchId })), AT)).toThrow();
  });
  it('sanitizes stored ladder state', () => {
    const r = sanitizeRanked({ trophies: -5, peakLeague: 99, playerId: '<script>', history: 'x' }, TODAY, () => 'p-new');
    expect(r).toMatchObject({ trophies: 0, peakLeague: 6, playerId: 'p-new', history: [] });
  });
});

describe('economy', () => {
  it('never goes negative and refuses unaffordable spends', () => {
    expect(add({ coins: 5, timber: 0, stone: 0, community: 0 }, { coins: -10 }).coins).toBe(0);
    expect(canAfford(ECONOMY.start, { coins: 101 })).toBe(false);
    expect(() => spend(ECONOMY.start, { stone: 11 })).toThrow();
    expect(sanitizeWallet({ coins: 'lots', timber: -3, stone: 7.9, community: Infinity })).toEqual({ coins: 0, timber: 0, stone: 7, community: 0 });
  });
  it('every configured reward and cost is a non-negative whole number', () => {
    const all = [...Object.values(ECONOMY.rewards), ...ECONOMY.seasonByLeague, ECONOMY.craft, ...Object.values(BUILDINGS_V).flatMap((b) => [b.baseCost, b.produce])];
    for (const c of all) for (const r of RESOURCES) if (c[r] != null) expect(Number.isInteger(c[r]) && c[r]! >= 0).toBe(true);
    expect(ECONOMY.rewards.rankedWin.coins!).toBeGreaterThan(ECONOMY.rewards.rankedLoss.coins!);
    for (let i = 1; i < ECONOMY.seasonByLeague.length; i++) expect(ECONOMY.seasonByLeague[i].coins!).toBeGreaterThan(ECONOMY.seasonByLeague[i - 1].coins!);
  });
  it('pacing: a full village takes a few hundred games, the first new building only a few', () => {
    // A player who wins half their ranked games and builds/upgrades the cheapest available thing.
    let v = newVillage();
    let w: Wallet = { ...ECONOMY.start };
    const prog = P({ chaptersDone: ['willowbrook', 'millhaven', 'bellwater', 'marketcross', 'oldstation'], peakLeague: 4 });
    let games = 0, firstBuild = -1;
    const avg = { coins: 27, timber: 8, stone: 4, community: 0 };
    while (games < 3000) {
      games++;
      prog.battles = games;
      w = add(add(w, avg), harvest(v));
      // Spend: try every possible build/upgrade, cheapest coins first.
      const options: { lot: number; id?: keyof typeof BUILDINGS_V; c: number }[] = [];
      v.lots.forEach((l, lot) => {
        if (l.building) { const u = canUpgrade(v, w, lot); if (u.ok) options.push({ lot, c: u.cost.coins ?? 0 }); }
        else for (const id of Object.keys(BUILDINGS_V) as (keyof typeof BUILDINGS_V)[]) { const b = canBuild(v, prog, w, lot, id); if (b.ok) options.push({ lot, id, c: b.cost.coins ?? 0 }); }
      });
      options.sort((a, b) => a.c - b.c);
      const o = options[0];
      if (o) {
        const r = o.id ? build(v, prog, w, o.lot, o.id) : upgrade(v, w, o.lot);
        v = r.village; w = r.wallet;
        if (firstBuild < 0) firstBuild = games;
      }
      const maxed = v.lots.filter((l) => l.building).every((l) => l.level === BUILDINGS_V[l.building!].maxLevel) && v.lots.every((l) => l.building);
      if (maxed) break;
    }
    expect(firstBuild).toBeGreaterThan(0);
    expect(firstBuild).toBeLessThanOrEqual(4);
    expect(games).toBeGreaterThan(150);
    expect(games).toBeLessThan(1500);
  });
});

describe('village', () => {
  it('starts with a Town Hall, two Houses and a Farm', () => {
    const v = newVillage();
    expect(v.lots.filter((l) => l.building).map((l) => l.building)).toEqual(['townhall', 'house', 'house', 'farm']);
    expect(v.lots).toHaveLength(LOT_COUNT);
    expect(DISTRICTS[0].lots + DISTRICTS.slice(1).reduce((a, d) => a + d.lots, 0)).toBe(LOT_COUNT);
  });
  it('checks requirements: Town Hall level, district, chapter, league, limits, money', () => {
    const v = newVillage();
    expect(canBuild(v, P(), rich, 4, 'market')).toMatchObject({ ok: false, why: ['Town Hall level 2'] });
    expect(canBuild(v, P(), rich, 9, 'park')).toMatchObject({ ok: false, why: expect.arrayContaining(['Riverside isn’t open yet']) });
    expect(canBuild(v, P(), rich, 4, 'festival').ok).toBe(false);
    expect(canBuild(v, P(), rich, 4, 'workshop').ok).toBe(false);
    expect(canBuild(v, P({ battles: 3 }), rich, 4, 'workshop').ok).toBe(true);
    expect(canBuild(v, P(), { ...rich, coins: 0 }, 4, 'park')).toMatchObject({ ok: false, why: ['Not enough resources'] });
    expect(canBuild(v, P(), rich, 1, 'park')).toMatchObject({ ok: false, why: ['This lot is taken'] });
  });
  it('builds, upgrades within the Town Hall cap, and harvests by level', () => {
    let { village: v, wallet: w } = build(newVillage(), P(), rich, 4, 'park');
    expect(rich.coins - w.coins).toBe(costFor('park', 1).coins);
    expect(canUpgrade(v, w, 4)).toMatchObject({ ok: false, why: ['Needs Town Hall level 2'] });
    ({ village: v, wallet: w } = upgrade(v, w, 0));
    ({ village: v, wallet: w } = upgrade(v, w, 4));
    expect(v.lots[4].level).toBe(2);
    expect(harvest(v).community).toBe(2);
    expect(harvest(newVillage())).toEqual({ coins: 4 + 3 + 3 + 2, timber: 1 });
    expect(costFor('park', 2).coins).toBe(Math.round(costFor('park', 1).coins! * 1.8));
  });
  it('library extends history; sanitizer repairs junk', () => {
    expect(historyLimit(newVillage())).toBe(20);
    const junk = sanitizeVillage({ name: 'A\u202eB', lots: [{ building: 'castle', level: 9 }, { building: 'house', level: 99 }] });
    expect(junk.name).toBe('AB');
    expect(junk.lots[0].building).toBe('townhall');
    expect(junk.lots[1].level).toBe(3);
  });
});

describe('cards', () => {
  it('earns cards from chapters and leagues, and crafting gets cheaper with the Workshop', () => {
    expect(earnedCards(EMPTY_CARDS, ['willowbrook'], 0).sort()).toEqual(['cottage', 'flower-garden']);
    expect(earnedCards(EMPTY_CARDS, [], 4).sort()).toEqual(['greenhouse', 'manor', 'mill', 'townhouse']);
    const all = earnedCards(EMPTY_CARDS, ['willowbrook', 'millhaven', 'bellwater', 'ironwood', 'marketcross', 'fernhill', 'oldstation'], 4);
    expect(all).toHaveLength(18);
    expect(craftCost(2).timber!).toBeLessThan(craftCost(1).timber!);
  });
  it('only owned cards can be equipped', () => {
    const st = grantCards(EMPTY_CARDS, ['cottage'], 'chapter', AT);
    expect(setLoadout(st, { house: 'cottage', farm: 'orchard' }).loadout).toEqual({ house: 'cottage' });
    expect(sanitizeCards({ owned: { cottage: { how: 'chapter', at: '' }, fake: { how: 'chapter' } }, loadout: { house: 'cottage' } }).loadout).toEqual({ house: 'cottage' });
  });
});

describe('progression storage and hooks', () => {
  beforeEach(() => setBackend(memoryBackend()));
  it('claims pay out once per key', () => {
    const out: never[] = [];
    expect(claim('k', 'x', { coins: 10 }, AT, out)).toBe(true);
    expect(claim('k', 'x', { coins: 10 }, AT, out)).toBe(false);
    expect(getWallet().coins).toBe(ECONOMY.start.coins + 10);
  });
  it('every finished game harvests the village; the official daily pays once and never touches ranked', () => {
    const s = finish(newGame(dailySeed(TODAY), { mode: 'daily', date: TODAY, official: true }));
    const out = recordFinished(s, scoreGrid(s.grid), TODAY);
    expect(out.meta?.rewards.map((r) => r.label)).toContain('Daily challenge');
    expect(out.meta?.harvest).toEqual(harvest(newVillage()));
    const w = getWallet();
    expect(w.coins).toBe(ECONOMY.start.coins + ECONOMY.rewards.dailyFirst.coins! + harvest(newVillage()).coins!);
    expect(getRanked(TODAY).trophies).toBe(0);
    expect(Object.keys(getDailyResults())).toEqual([TODAY]);
  });
  it('a ranked game resolves the pending duel through the normal finish path', () => {
    const st = beginRanked(TODAY);
    expect(beginRanked(TODAY).pending!.matchId).toBe(st.pending!.matchId); // no rerolling
    const s = finish(newGame(st.pending!.seed, { mode: 'ranked', matchId: st.pending!.matchId }));
    const out = recordFinished(s, scoreGrid(s.grid), TODAY);
    expect(out.meta?.ranked?.record.validation.status).toBe('valid');
    expect(out.dailyResult).toBeNull();
    expect(getRanked(TODAY).pending).toBeNull();
    expect(getRanked(TODAY).history).toHaveLength(1);
  });
  it('weekly challenge pays only at the target, once; casual loadout games skip score achievements', () => {
    const week = weekOf(TODAY);
    const s = finish(newGame(weeklySeed(week), { mode: 'free' }));
    const hit = scoreGrid(s.grid).total >= 90;
    const out = recordFinished(s, scoreGrid(s.grid), TODAY);
    expect(out.meta!.rewards.some((r) => r.label === 'Weekly challenge')).toBe(hit);
    const v = finish(newGame('x', { mode: 'free', loadout: { house: 'cottage' } }));
    const out2 = recordFinished(v, scoreGrid(v.grid, configFor(v.loadout)), TODAY);
    expect(out2.achievements.some((a) => a.id.startsWith('score-'))).toBe(false);
  });
  it('crafting needs a Workshop and resources', () => {
    expect(doCraft('cottage', AT)).toBe(false);
    const v = newVillage();
    v.lots[4] = { district: 'centre', building: 'workshop', level: 1 };
    setVillage(v);
    setWallet(rich);
    expect(doCraft('cottage', AT)).toBe(true);
    expect(getCards().owned.cottage?.how).toBe('craft');
    expect(doCraft('cottage', AT)).toBe(false);
    expect(getVillage().lots[4].building).toBe('workshop');
  });
  it('season rewards are granted once when a new season starts', () => {
    setRanked({ ...newRanked('2027-01-10', 'p-1'), seasonPeakLeague: 3, trophies: 800, peakLeague: 3 });
    const s = finish(newGame('free-x', { mode: 'free' }));
    const out = onGameFinished(s, { battles: 1, chaptersDone: [], chaptersRestored: [], dailyStreak: 0 }, {}, '2027-01-20T10:00:00.000Z');
    expect(out.seasonRewards).toHaveLength(1);
    const again = onGameFinished(s, { battles: 2, chaptersDone: [], chaptersRestored: [], dailyStreak: 0 }, {}, '2027-01-21T10:00:00.000Z');
    expect(again.seasonRewards).toHaveLength(0);
  });
});

describe('variant balance guard', () => {
  it('no single variant moves the greedy benchmark by more than ~11% (40-game sample)', async () => {
    const { bestPlacement } = await import('../src/engine/analysis');
    const { isOver } = await import('../src/engine/game');
    const run = (cfg: typeof CONFIG) => {
      let sum = 0;
      for (let i = 0; i < 40; i++) {
        let s = newGame('guard:' + i);
        while (!isOver(s)) { const b = bestPlacement(s.grid, s.hand, cfg)!; s = place(s, s.hand.indexOf(b.type), b.cell); }
        sum += totalScore(s.grid, cfg);
      }
      return sum / 40;
    };
    const base = run(CONFIG);
    for (const v of VARIANTS) {
      const m = run(configFor({ [v.base]: v.id }));
      expect(Math.abs(m / base - 1), v.id).toBeLessThan(0.11);
    }
  }, 60000);
});
