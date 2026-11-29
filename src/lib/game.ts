/**
 * game.ts — round selection and the per-move record.
 *
 * A round is 3 scenarios, drawn deterministically from the
 * calendar date, the player's completed-play count, and their
 * recent scenario history (all pure inputs: the same inputs always
 * deal the same round, so a round never changes mid-day).
 *
 * Stages unlock by SCORED plays completed (Keith's design):
 *  - plays 0-6 (rounds 1-7): Stage 1 only, "Clean call".
 *  - plays 7-13 (rounds 8-14): Stages 1 and 2 mix.
 *  - plays 14+ (round 15 on): one scenario per stage, all three.
 * Every scenario in a round comes from the day's tier shelf.
 *
 * Availability (Keith, Nov 27, 2026): a scenario is only eligible
 * once its availableFrom date has arrived. Post-derived scenarios
 * carry availableFrom = source post date + 28 days. The filter is
 * fail-closed: a scenario with a missing or future availableFrom
 * is never dealt.
 */
import { hashString, mulberry32, shuffled } from "./prng";
import { MOVES, SCENARIOS, type MoveId, type Scenario } from "./bank";
import { tierForDate } from "./tiers";

/** Stage 2 joins once this many scored plays are complete (round 8). */
export const STAGE2_UNLOCK_PLAYS = 7;
/** Stage 3 joins once this many scored plays are complete (round 15). */
export const STAGE3_UNLOCK_PLAYS = 14;

export const STAGE_NAMES: Record<1 | 2 | 3, string> = {
  1: "Clean call",
  2: "First things first",
  3: "Real problem check",
};

/** Which stages a player with `playsCompleted` scored plays has unlocked. */
export function unlockedStages(playsCompleted: number): (1 | 2 | 3)[] {
  if (playsCompleted >= STAGE3_UNLOCK_PLAYS) return [1, 2, 3];
  if (playsCompleted >= STAGE2_UNLOCK_PLAYS) return [1, 2];
  return [1];
}

/** The stage composition of the next round, in play order. */
export function stagePlan(
  playsCompleted: number,
  rng: () => number,
): (1 | 2 | 3)[] {
  if (playsCompleted >= STAGE3_UNLOCK_PLAYS) return [1, 2, 3];
  if (playsCompleted >= STAGE2_UNLOCK_PLAYS) {
    return rng() < 0.5 ? [1, 1, 2] : [1, 2, 2];
  }
  return [1, 1, 1];
}

/**
 * Deal the round for a date. Pure: same (dateKey, playsCompleted,
 * recentIds) in, same round out. Recent scenarios are excluded
 * while the shelf allows it, so a player does not see the same
 * moment again for weeks.
 */
export function selectRound(
  dateKey: string,
  playsCompleted: number,
  recentIds: readonly string[],
  bank: readonly Scenario[] = SCENARIOS,
): Scenario[] {
  const tier = tierForDate(dateKey);
  const rng = mulberry32(
    hashString(`match-the-move:round:${dateKey}:${playsCompleted}`),
  );
  const plan = stagePlan(playsCompleted, rng);
  const picked: Scenario[] = [];
  for (const stage of plan) {
    const shelf = bank.filter(
      (s) =>
        s.stage === stage &&
        s.tier === tier &&
        typeof s.availableFrom === "string" &&
        s.availableFrom <= dateKey,
    );
    if (shelf.length === 0) {
      throw new Error(
        `Empty shelf: stage ${stage}, tier ${tier}, on ${dateKey}`,
      );
    }
    let candidates = shelf.filter(
      (s) => !recentIds.includes(s.id) && !picked.includes(s),
    );
    if (candidates.length === 0) {
      candidates = shelf.filter((s) => !picked.includes(s));
    }
    picked.push(shuffled(rng, candidates)[0]);
  }
  return picked;
}

/* ── The per-move record ───────────────────────────────────────────
 * The mirror this game keeps: for each of the Six Moves, how many
 * scenarios turned on that move and how often the player called it
 * right. Trap scenarios (move: null) teach diagnosis, not a move,
 * so they never touch the record.
 */

export interface MoveStat {
  seen: number;
  right: number;
}

export type MoveStats = Record<MoveId, MoveStat>;

export function emptyMoveStats(): MoveStats {
  const out = {} as MoveStats;
  for (const m of MOVES) out[m.id] = { seen: 0, right: 0 };
  return out;
}

export function normalizeMoveStats(
  parsed: Partial<Record<MoveId, Partial<MoveStat>>> | undefined,
): MoveStats {
  const out = emptyMoveStats();
  if (!parsed) return out;
  for (const m of MOVES) {
    const t = parsed[m.id];
    if (t && typeof t.seen === "number" && typeof t.right === "number") {
      out[m.id] = { seen: t.seen, right: t.right };
    }
  }
  return out;
}

/**
 * Apply one answered scenario to the record. The stat lands on the
 * scenario's move (for Stage 2, the move that had to come first).
 * Returns a new state.
 */
export function applyAnswer(
  stats: MoveStats,
  scenario: Scenario,
  chosenIndex: number,
): MoveStats {
  if (scenario.move == null) return stats;
  const move = scenario.move;
  const next: MoveStats = { ...stats, [move]: { ...stats[move] } };
  next[move].seen += 1;
  if (chosenIndex === scenario.correct) next[move].right += 1;
  return next;
}

/** A plain-words read of the player's weakest well-sampled move, or null. */
export function weakestMoveRead(stats: MoveStats): string | null {
  let weakest: { name: string; seen: number; right: number } | null = null;
  for (const m of MOVES) {
    const t = stats[m.id];
    if (t.seen < 3) continue;
    if (
      weakest == null ||
      t.right / t.seen < weakest.right / weakest.seen
    ) {
      weakest = { name: m.name, seen: t.seen, right: t.right };
    }
  }
  if (weakest == null) return null;
  return `The move that fools you most so far: ${weakest.name} (${weakest.right} of ${weakest.seen} called right). The course lesson on that move is the one to revisit.`;
}
