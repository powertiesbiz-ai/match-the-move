#!/usr/bin/env node
/**
 * match-the-move.test.mjs — the test plan, run against the app's
 * real lib code (src/lib), staged and bundled with esbuild,
 * executed under node. Prints PASS/FAIL per assertion and exits
 * non-zero on any failure.
 *
 * Coverage:
 *  - Bank integrity: 60 scenarios (Stage 1: 24, Stage 2: 20,
 *    Stage 3: 16) with the tier spread; every scenario well-formed;
 *    every non-trap correct option is exactly the canonical name of
 *    the scenario's move; Stage 1 covers all Six Moves (ads only
 *    as the gate-met call, once); Stage 2 carries a valid second move that is
 *    never the first; Stage 3 has exactly 8 traps whose correct
 *    option is the trap option and whose move is null, and 8
 *    genuine scenarios whose correct option is a real move; NO em
 *    dash or en dash anywhere in the copy; correct answers
 *    distributed across option positions.
 *  - Round selection: deterministic for the same (date, plays,
 *    recent) inputs; the round always matches the day's tier; stage
 *    unlock boundaries at plays 7/8 and 14/15; recent scenarios are
 *    avoided while the shelf allows.
 *  - No consecutive repeats: a simulated daily player across the
 *    whole span from launch (2026-11-28) through the end of 2027,
 *    plus a fresh player across all of 2027, never sees the same
 *    scenario on two consecutive days.
 *  - Tier schedule: deterministic, near the 30/45/25 mix across a
 *    year, never three Hard days in a row.
 *  - Move record: answers count against the scenario's move; traps
 *    never touch the record; the weakest-move read needs a sample.
 *  - Streak + lockout: a completed round counts the day WHATEVER
 *    the score; unlock = later of next day's start and play + 12h;
 *    availability flips at the moment; migration; countdown.
 *  - Storage: the shared hub key is written in the hub's shape on
 *    every save; a round in progress round-trips through storage.
 *  - Share text: the exact published format.
 *  - Explore button: a proper button at the game's end states only,
 *    never a link at the top or in the middle (source-pinned).
 *
 * Usage: node tests/match-the-move.test.mjs   (from the app root)
 */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const staging = join(here, ".staging");
const esbuildBin = join(root, "node_modules", ".bin", "esbuild");

rmSync(staging, { recursive: true, force: true });
mkdirSync(join(staging, "lib"), { recursive: true });
for (const f of ["prng.ts", "dates.ts", "tiers.ts", "bank.ts", "game.ts", "streak.ts", "share.ts", "storage.ts"]) {
  cpSync(join(root, "src", "lib", f), join(staging, "lib", f));
}

const driver = `
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addDays, startOfDayMs } from "./lib/dates";
import { SCENARIOS, MOVES, MOVE_NAME, TRAP_OPTION } from "./lib/bank";
import { tierForDate } from "./lib/tiers";
import {
  selectRound, stagePlan, unlockedStages,
  emptyMoveStats, applyAnswer, weakestMoveRead,
  STAGE2_UNLOCK_PLAYS, STAGE3_UNLOCK_PLAYS,
} from "./lib/game";
import {
  emptyStreakState, recordPlay, isPlayedToday, streakForDisplay,
  computeUnlockAt, isLockedOut, playAvailability, formatCountdown,
  normalizeStreakState,
} from "./lib/streak";
import { buildShareText } from "./lib/share";
import {
  loadProgress, saveProgress, emptyProgress, SHARED_STREAK_KEY,
} from "./lib/storage";

let passed = 0;
const failures = [];
function check(name, fn) {
  try { fn(); passed++; console.log("PASS", name); }
  catch (err) { failures.push(name); console.log("FAIL", name, String(err)); }
}

const MOVE_IDS = MOVES.map((m) => m.id);
const MOVE_NAMES = MOVES.map((m) => m.name);

// ── Bank integrity ────────────────────────────────────────────────────
check("bank: 60 scenarios — Stage 1: 24, Stage 2: 20, Stage 3: 16", () => {
  assert.equal(SCENARIOS.length, 60);
  assert.equal(SCENARIOS.filter((s) => s.stage === 1).length, 24);
  assert.equal(SCENARIOS.filter((s) => s.stage === 2).length, 20);
  assert.equal(SCENARIOS.filter((s) => s.stage === 3).length, 16);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, 60, "ids unique");
});

check("bank: tier spread within each stage", () => {
  const want = {
    1: { easy: 8, standard: 10, hard: 6 },
    2: { easy: 6, standard: 9, hard: 5 },
    3: { easy: 5, standard: 7, hard: 4 },
  };
  for (const stage of [1, 2, 3]) {
    for (const tier of ["easy", "standard", "hard"]) {
      const n = SCENARIOS.filter((s) => s.stage === stage && s.tier === tier).length;
      assert.equal(n, want[stage][tier], "stage " + stage + " " + tier + " = " + n);
    }
  }
});

check("bank: the Six Moves are the course's six, in course order", () => {
  assert.deepEqual(MOVES.map((m) => m.name), [
    "Call Every Past Customer",
    "Team Up With Referral Partners",
    "Be Where the Asking Happens",
    "Answer With Demonstration",
    "Ads, When the First Four Moves Are Working",
    "Collections, Handled With Integrity",
  ]);
  assert.deepEqual(MOVES.map((m) => m.n), [1, 2, 3, 4, 5, 6]);
  for (const m of MOVES) assert.ok(m.line.trim().length > 20, m.id + " line");
});

check("bank: every scenario is well-formed", () => {
  for (const s of SCENARIOS) {
    assert.equal(s.options.length, 3, s.id + " options");
    assert.ok(s.correct === 0 || s.correct === 1 || s.correct === 2, s.id + " correct");
    assert.ok(s.feedback.trim().length > 20, s.id + " feedback");
    assert.ok(s.setup.trim().length > 40, s.id + " setup");
    assert.ok(s.title.trim().length > 0, s.id + " title");
    assert.ok(s.question.trim().length > 0, s.id + " question");
    for (const o of s.options) {
      assert.ok(o === TRAP_OPTION || MOVE_NAMES.includes(o),
        s.id + " option is not a move name or the trap option: " + o);
    }
    assert.equal(new Set(s.options).size, 3, s.id + " options distinct");
  }
});

check("bank: Stage 1 covers all Six Moves (ads only as the gate-met call)", () => {
  const want = {
    "past-customers": 4, partners: 5, asking: 5,
    demonstration: 5, ads: 1, collections: 4,
  };
  for (const id of MOVE_IDS) {
    const n = SCENARIOS.filter((s) => s.stage === 1 && s.move === id).length;
    assert.equal(n, want[id], id + " stage 1 count = " + n);
  }
  for (const s of SCENARIOS.filter((s) => s.stage === 1)) {
    assert.ok(s.move !== null, s.id + " stage 1 has a move");
    assert.equal(s.options[s.correct], MOVE_NAME[s.move], s.id + " correct option is its move");
    assert.ok(!s.options.includes(TRAP_OPTION), s.id + " stage 1 has no trap option");
  }
});

check("bank: Stage 2 sequencing is well-formed (first move + a different second)", () => {
  for (const s of SCENARIOS.filter((s) => s.stage === 2)) {
    assert.ok(s.move !== null && MOVE_IDS.includes(s.move), s.id + " first move");
    assert.equal(s.options[s.correct], MOVE_NAME[s.move], s.id + " correct option is the first move");
    assert.ok(s.secondMove && MOVE_IDS.includes(s.secondMove), s.id + " second move valid");
    assert.notEqual(s.secondMove, s.move, s.id + " second move differs from first");
    assert.ok(!s.options.includes(TRAP_OPTION), s.id + " stage 2 has no trap option");
  }
});

check("bank: Stage 3 has exactly 8 traps and 8 genuine calls", () => {
  const s3 = SCENARIOS.filter((s) => s.stage === 3);
  const traps = s3.filter((s) => s.move === null);
  const genuine = s3.filter((s) => s.move !== null);
  assert.equal(traps.length, 8, "traps = " + traps.length);
  assert.equal(genuine.length, 8, "genuine = " + genuine.length);
  for (const s of traps) {
    assert.equal(s.options[s.correct], TRAP_OPTION, s.id + " trap correct option");
    assert.ok(s.realProblem && s.realProblem.trim().length > 10, s.id + " real problem named");
    // The trap's other two options are real moves: the misdiagnosis
    // must be tempting, so both distractors are plausible move calls.
    for (const o of s.options) {
      if (o !== TRAP_OPTION) assert.ok(MOVE_NAMES.includes(o), s.id + " distractor " + o);
    }
  }
  for (const s of genuine) {
    assert.equal(s.options[s.correct], MOVE_NAME[s.move], s.id + " genuine correct option is its move");
    assert.equal(s.realProblem, undefined, s.id + " genuine scenario carries no realProblem");
  }
});

check("bank: no em dash or en dash anywhere in the copy", () => {
  const bad = /[\\u2014\\u2013]/;
  const texts = [
    TRAP_OPTION,
    ...MOVES.flatMap((m) => [m.name, m.line]),
    ...SCENARIOS.flatMap((s) => [s.title, s.setup, s.question, s.feedback, ...s.options, s.realProblem ?? ""]),
  ];
  for (const t of texts) assert.ok(!bad.test(t), "dash in: " + t);
});

check("bank: correct answers are distributed across option positions", () => {
  const pos = [0, 0, 0];
  for (const s of SCENARIOS) pos[s.correct]++;
  for (let i = 0; i < 3; i++) {
    assert.ok(pos[i] >= 12, "position " + i + " has only " + pos[i] + " correct answers");
  }
});

// ── Tier schedule ─────────────────────────────────────────────────────
const start = "2026-01-01";
const yearKeys = [];
for (let i = 0; i < 365; i++) yearKeys.push(addDays(start, i));

// Rounds are dealt from the launch date forward: every bank v1
// scenario carries availableFrom 2026-11-28, so pre-launch dates
// have no shelf to deal from.
const dealStart = "2026-11-28";
const dealKeys = [];
for (let i = 0; i < 400; i++) dealKeys.push(addDays(dealStart, i));

check("schedule: deterministic, near 30/45/25 across a year, never 3 Hard in a row", () => {
  const counts = { easy: 0, standard: 0, hard: 0 };
  let run = 0;
  for (const key of yearKeys) {
    const t = tierForDate(key);
    counts[t]++;
    run = t === "hard" ? run + 1 : 0;
    assert.ok(run <= 2, "three Hard days ending at " + key);
    assert.equal(tierForDate(key), t, key + " not deterministic");
  }
  assert.ok(counts.easy >= 95 && counts.easy <= 125, "easy=" + counts.easy);
  assert.ok(counts.standard >= 150 && counts.standard <= 180, "standard=" + counts.standard);
  assert.ok(counts.hard >= 75 && counts.hard <= 105, "hard=" + counts.hard);
});

// ── Round selection ───────────────────────────────────────────────────
check("round: deterministic for the same inputs", () => {
  for (const [date, plays] of [["2026-11-28", 0], ["2026-11-28", 9], ["2026-12-03", 20], ["2027-01-15", 3]]) {
    const a = selectRound(date, plays, []).map((s) => s.id);
    const b = selectRound(date, plays, []).map((s) => s.id);
    assert.deepEqual(a, b, date + " plays " + plays);
    assert.equal(a.length, 3);
    assert.equal(new Set(a).size, 3, "round scenarios are distinct");
  }
});

check("round: every scenario matches the day's tier", () => {
  for (const key of dealKeys) {
    for (const plays of [0, 9, 20]) {
      const round = selectRound(key, plays, []);
      for (const s of round) {
        assert.equal(s.tier, tierForDate(key), key + " plays " + plays + " drew " + s.id);
      }
    }
  }
});

check("round: stage unlock boundaries (plays 7 vs 8, 14 vs 15)", () => {
  assert.equal(STAGE2_UNLOCK_PLAYS, 7);
  assert.equal(STAGE3_UNLOCK_PLAYS, 14);
  assert.deepEqual(unlockedStages(0), [1]);
  assert.deepEqual(unlockedStages(6), [1]);
  assert.deepEqual(unlockedStages(7), [1, 2]);
  assert.deepEqual(unlockedStages(13), [1, 2]);
  assert.deepEqual(unlockedStages(14), [1, 2, 3]);
  for (const key of dealKeys.slice(0, 60)) {
    assert.ok(selectRound(key, 6, []).every((s) => s.stage === 1), key + " play 7");
  }
  for (const key of dealKeys.slice(0, 60)) {
    const stages = selectRound(key, 7, []).map((s) => s.stage);
    assert.ok(stages.includes(2), key + " play 8 has a Stage 2");
    assert.ok(!stages.includes(3), key + " play 8 has no Stage 3");
  }
  for (const key of dealKeys.slice(0, 60)) {
    const stages = selectRound(key, 14, []).map((s) => s.stage).sort();
    assert.deepEqual(stages, [1, 2, 3], key + " play 15");
  }
  const plan = stagePlan(7, () => 0.25);
  assert.deepEqual([...plan].sort(), [1, 1, 2]);
});

check("round: recent scenarios are avoided while the shelf allows", () => {
  const key = "2026-11-28";
  const first = selectRound(key, 0, []).map((s) => s.id);
  const second = selectRound(key, 1, first).map((s) => s.id);
  for (const id of second) {
    assert.ok(!first.includes(id), "repeated " + id + " on the next play");
  }
});

// ── No consecutive repeats: the two-year scan ─────────────────────────
// A daily player, playing every day, threading playsCompleted and
// the recent-history window exactly the way App.tsx does. No
// scenario may appear on two consecutive days, in either scan.
function simulateDailyPlayer(fromKey, days) {
  let plays = 0;
  let recent = [];
  let prevIds = null;
  for (let i = 0; i < days; i++) {
    const key = addDays(fromKey, i);
    const round = selectRound(key, plays, recent);
    const ids = round.map((s) => s.id);
    assert.equal(new Set(ids).size, 3, key + " round has a duplicate");
    if (prevIds) {
      for (const id of ids) {
        assert.ok(!prevIds.includes(id), key + " repeats " + id + " from the day before");
      }
    }
    recent = [...ids, ...recent].slice(0, 24);
    plays += 1;
    prevIds = ids;
  }
  return plays;
}

check("scan: launch through end of 2027 — no scenario on consecutive days", () => {
  const days = 400; // 2026-11-28 .. 2027-12-31
  const plays = simulateDailyPlayer("2026-11-28", days);
  assert.equal(plays, days);
});

check("scan: a fresh player across all of 2027 — no scenario on consecutive days", () => {
  const plays = simulateDailyPlayer("2027-01-01", 365);
  assert.equal(plays, 365);
});

// ── Availability (source / availableFrom) ─────────────────────────────
check("bank: every scenario carries source and availableFrom; v1 values are uniform", () => {
  for (const s of SCENARIOS) {
    assert.ok(typeof s.source === "string" && s.source.length > 0, s.id + " source");
    assert.ok(/^\\d{4}-\\d{2}-\\d{2}$/.test(s.availableFrom), s.id + " availableFrom " + s.availableFrom);
    assert.equal(s.source, "bank v1", s.id + " v1 source");
    assert.equal(s.availableFrom, "2026-11-28", s.id + " v1 availableFrom is the launch date");
  }
});

check("availability: v1 bank keeps its stage/tier counts under the filter at launch dates", () => {
  for (const date of ["2026-11-28", "2026-12-25", "2027-06-01", "2027-11-28"]) {
    const live = SCENARIOS.filter((s) => s.availableFrom <= date);
    assert.equal(live.length, 60, date + " total");
    assert.equal(live.filter((s) => s.stage === 1).length, 24, date + " stage 1");
    assert.equal(live.filter((s) => s.stage === 2).length, 20, date + " stage 2");
    assert.equal(live.filter((s) => s.stage === 3).length, 16, date + " stage 3");
  }
});

check("availability: a future-dated scenario is never dealt, and deals once its date arrives", () => {
  const shelf = SCENARIOS.filter((s) => s.stage === 1 && s.tier === "standard")
    .slice(0, 4).map((s) => ({ ...s, availableFrom: "2026-01-01" }));
  const future = { ...shelf[3], id: "s1-future", availableFrom: "2027-03-01" };
  const bank = [shelf[0], shelf[1], shelf[2], future];
  const standardDays = (from, to) => {
    const out = [];
    for (let k = from; ; k = addDays(k, 1)) {
      if (tierForDate(k) === "standard") out.push(k);
      if (k === to) break;
    }
    return out;
  };
  const before = standardDays("2026-11-28", "2027-02-27");
  assert.ok(before.length >= 20, "sample of standard days before: " + before.length);
  for (const key of before) {
    const round = selectRound(key, 0, [], bank);
    assert.equal(round.length, 3, key + " round size");
    assert.ok(!round.some((s) => s.id === "s1-future"), key + " dealt a future scenario");
  }
  const after = standardDays("2027-03-01", "2027-06-30");
  const seen = new Set();
  for (const key of after) {
    for (const s of selectRound(key, 0, [], bank)) seen.add(s.id);
  }
  assert.ok(seen.has("s1-future"), "the scenario never dealt after its date arrived");
});

check("availability: the real bank deals cleanly from launch day onward", () => {
  for (const key of dealKeys.slice(0, 90)) {
    for (const plays of [0, 7, 14]) {
      const round = selectRound(key, plays, []);
      assert.equal(round.length, 3, key + " plays " + plays);
      for (const s of round) {
        assert.ok(s.availableFrom <= key, key + " dealt " + s.id + " before " + s.availableFrom);
      }
    }
  }
});

// ── Move record ───────────────────────────────────────────────────────
check("moves: answers count against the scenario's move; right answers count right", () => {
  const s1 = SCENARIOS.find((s) => s.id === "s1-e01"); // past-customers
  let st = emptyMoveStats();
  st = applyAnswer(st, s1, s1.correct);
  assert.deepEqual(st["past-customers"], { seen: 1, right: 1 });
  st = applyAnswer(st, s1, (s1.correct + 1) % 3);
  assert.deepEqual(st["past-customers"], { seen: 2, right: 1 });
  assert.equal(st.partners.seen, 0, "other moves untouched");
  // Stage 2 counts against the move that had to come first.
  const s2 = SCENARIOS.find((s) => s.stage === 2);
  const before = st[s2.move].seen;
  st = applyAnswer(st, s2, s2.correct);
  assert.equal(st[s2.move].seen, before + 1);
});

check("moves: trap answers never touch the record", () => {
  const trap = SCENARIOS.find((s) => s.stage === 3 && s.move === null);
  let st = emptyMoveStats();
  st = applyAnswer(st, trap, trap.correct);
  st = applyAnswer(st, trap, 0);
  for (const id of MOVE_IDS) assert.equal(st[id].seen, 0, id + " moved by a trap");
});

check("moves: the weakest-move read needs a sample of three", () => {
  assert.equal(weakestMoveRead(emptyMoveStats()), null);
  let st = emptyMoveStats();
  const ask = SCENARIOS.find((s) => s.stage === 1 && s.move === "asking");
  st = applyAnswer(st, ask, (ask.correct + 1) % 3);
  st = applyAnswer(st, ask, (ask.correct + 1) % 3);
  assert.equal(weakestMoveRead(st), null, "two samples is not a read");
  st = applyAnswer(st, ask, (ask.correct + 1) % 3);
  const read = weakestMoveRead(st);
  assert.ok(read && read.includes("Be Where the Asking Happens"), read);
  assert.ok(read && read.includes("0 of 3"), read);
});

// ── Streak + lockout ──────────────────────────────────────────────────
const D = "2026-11-28";
const at = (dayOffset, h, m = 0) =>
  new Date(2026, 10, 28 + dayOffset, h, m, 0).getTime();

check("streak: a completed round counts the day whatever the score", () => {
  for (const score of [0, 1, 2, 3]) {
    const s = recordPlay(emptyStreakState(), D, score);
    assert.equal(s.currentStreak, 1, "score " + score);
    assert.equal(s.lastScore, score);
    assert.ok(isPlayedToday(s, D));
  }
});

check("streak: next-day play extends; a missed day breaks; best is kept", () => {
  let s = recordPlay(emptyStreakState(), D, 2);
  s = recordPlay(s, addDays(D, 1), 3);
  assert.equal(s.currentStreak, 2);
  s = recordPlay(s, addDays(D, 3), 1); // skipped D+2
  assert.equal(s.currentStreak, 1);
  assert.equal(s.bestStreak, 2);
  assert.equal(streakForDisplay(s, addDays(D, 3)), 1);
  assert.equal(streakForDisplay(s, addDays(D, 5)), 0);
});

check("lockout: play at 07:00 unlocks at the next day's start", () => {
  assert.equal(computeUnlockAt(D, at(0, 7)), at(1, 0));
  assert.equal(computeUnlockAt(D, at(0, 7)), startOfDayMs(addDays(D, 1)));
});

check("lockout: play at 14:00 unlocks 12 hours later, at 02:00", () => {
  assert.equal(computeUnlockAt(D, at(0, 14)), at(1, 2));
});

check("lockout: play at 23:30 unlocks at 11:30 the next day", () => {
  assert.equal(computeUnlockAt(D, at(0, 23, 30)), at(1, 11, 30));
});

check("lockout: availability flips at the unlock moment; replay never extends it", () => {
  const s = recordPlay(emptyStreakState(), D, 2, at(0, 14));
  assert.equal(s.nextUnlockAt, at(1, 2));
  assert.ok(isLockedOut(s, at(1, 1, 59)));
  assert.ok(!isLockedOut(s, at(1, 2)));
  assert.equal(playAvailability(s, D, at(0, 15)), "played");
  assert.equal(playAvailability(s, addDays(D, 1), at(1, 1)), "locked");
  assert.equal(playAvailability(s, addDays(D, 1), at(1, 2)), "open");
  const s2 = recordPlay(s, D, 3, at(0, 18));
  assert.equal(s2.nextUnlockAt, at(1, 2), "same-day replay does not push the unlock out");
  assert.equal(s2.lastScore, 2, "the day's first record stands");
});

check("lockout: migration of a pre-rule saved state", () => {
  const s = normalizeStreakState({
    lastPlayedDate: D, currentStreak: 2, bestStreak: 3,
    playedDate: D, lastScore: 2,
  });
  assert.equal(s.nextUnlockAt, startOfDayMs(addDays(D, 1)));
  assert.deepEqual(normalizeStreakState({}), emptyStreakState());
  assert.equal(formatCountdown(7 * 3600_000 + 42 * 60_000 + 10_000), "7:42:10");
  assert.equal(formatCountdown(-1), "0:00:00");
});

// ── Storage: shared hub key + mid-round persistence ───────────────────
check("storage: every save writes the hub shape under the shared key; a round in progress round-trips", () => {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, v); },
    removeItem: (k) => { mem.delete(k); },
  };
  try {
    assert.equal(SHARED_STREAK_KEY, "powerties-games:streak:match-the-move");
    const p = emptyProgress();
    p.streak = recordPlay(p.streak, D, 2, at(0, 14));
    p.playsCompleted = 1;
    p.inProgress = {
      dateKey: D,
      scenarioIds: ["s1-e01", "s1-e02", "s1-e03"],
      answers: [0],
      step: 1,
      revealed: false,
    };
    saveProgress(p);
    assert.deepEqual(JSON.parse(mem.get(SHARED_STREAK_KEY)),
      { current: 1, best: 1, lastPlayed: D });
    const loaded = loadProgress();
    assert.equal(loaded.playsCompleted, 1);
    assert.equal(loaded.streak.currentStreak, 1);
    assert.deepEqual(loaded.inProgress, p.inProgress);
    assert.deepEqual(loaded.moveStats, p.moveStats);
  } finally {
    delete globalThis.localStorage;
  }
});

// ── Share text ────────────────────────────────────────────────────────
check("share: exact format, tier word included", () => {
  const text = buildShareText({ dateKey: "2026-11-28", score: 3, streak: 2, tier: "hard" });
  assert.equal(
    text,
    "Match the Move · Nov 28 (Hard) — 3 for 3 · Streak: 2\\n" +
      "Play today's round: https://match-the-move.vercel.app",
  );
  const easy = buildShareText({ dateKey: "2026-11-29", score: 1, streak: 1, tier: "easy" });
  assert.ok(easy.startsWith("Match the Move · Nov 29 (Easy) — 1 for 3 · Streak: 1"));
});

// ── Explore button placement (Keith's rule for all hub games) ────────
check("explore button: button-styled, end states only, no hub link up top or mid-game", () => {
  const app = readFileSync(new URL("../../src/App.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Explore the other PowerTies apps"), "button label present");
  assert.ok(/className="mm-btn mm-explore-btn"/.test(app), "label sits on a button-styled element");
  assert.ok(app.includes('href={HUB_URL}'), "button points at the apps hub");
  assert.equal(app.split("<ExploreButton />").length - 1, 3, "three end-state render sites");
  const header = app.slice(app.indexOf("<header"), app.indexOf("</header>"));
  assert.ok(!header.includes("ExploreButton"), "no explore affordance in the header");
  const card = app.slice(app.indexOf("function ScenarioCard"), app.indexOf("function Results"));
  assert.ok(!card.includes("ExploreButton"), "no explore affordance during play");
  const results = app.slice(app.indexOf("function Results"));
  assert.ok(results.indexOf("mm-doors") >= 0, "doors section present in results");
  assert.ok(
    results.indexOf("<ExploreButton />") > results.indexOf("mm-doors"),
    "explore button comes after the doors, at the very end of the results screen");
  assert.ok(results.includes("More Leads, the course"), "More Leads door kept");
});

check("explore button: stylesheet styles it as a button", () => {
  const css = readFileSync(new URL("../../src/game.css", import.meta.url), "utf8");
  assert.ok(css.includes(".mm-explore-btn"), "explore button style present");
});

console.log("\\n" + passed + " passed, " + failures.length + " failed");
if (failures.length) process.exit(1);
`;

writeFileSync(join(staging, "driver.ts"), driver);
execFileSync(
  esbuildBin,
  [
    join(staging, "driver.ts"),
    "--bundle",
    "--platform=node",
    "--format=esm",
    `--outfile=${join(staging, "driver.mjs")}`,
  ],
  { stdio: "inherit" },
);
execFileSync(process.execPath, [join(staging, "driver.mjs")], {
  stdio: "inherit",
});
