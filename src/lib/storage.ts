/**
 * storage.ts — localStorage persistence for everything the game
 * remembers: the streak/lockout state, the scored-play count, the
 * per-move record, the recent scenario history, today's completed
 * round (so the results survive a reload), and today's round in
 * progress (so a half-finished round survives one too).
 *
 * Local-first by design: everything lives on the player's device.
 * There is no server and no database of players (Keith's standing
 * rule).
 */
import {
  emptyStreakState,
  normalizeStreakState,
  type StreakState,
} from "./streak";
import {
  emptyMoveStats,
  normalizeMoveStats,
  type MoveStats,
} from "./game";

const STORAGE_KEY = "match-the-move:v1";

/**
 * Shared hub streak key. The apps hub serves this game under its
 * own domain path (/games/match-the-move) via a rewrite, so when
 * the game runs on the hub origin this key sits in the hub's
 * localStorage and the hub page can read it to show the streak
 * under the app's card link. Written on every state save, alongside
 * the game's own record. Harmless on the game's own origin.
 */
export const SHARED_STREAK_KEY = "powerties-games:streak:match-the-move";

export interface SharedStreak {
  current: number;
  best: number;
  lastPlayed: string | null;
}

export interface TodayRound {
  dateKey: string;
  scenarioIds: string[];
  answers: number[];
  score: number;
}

/** A round in progress: which scenarios, the answers so far, where
 *  the player stopped. Restored only when it matches today's deal. */
export interface InProgress {
  dateKey: string;
  scenarioIds: string[];
  answers: number[];
  step: number;
  revealed: boolean;
}

export interface ProgressState {
  streak: StreakState;
  /** Scored rounds completed, all time. Drives the stage unlocks. */
  playsCompleted: number;
  moveStats: MoveStats;
  /** Scenario ids from recent rounds, most recent first (cap 24). */
  recentIds: string[];
  /** Today's completed round, or null. */
  today: TodayRound | null;
  /** Today's round in progress, or null. */
  inProgress: InProgress | null;
}

export function emptyProgress(): ProgressState {
  return {
    streak: emptyStreakState(),
    playsCompleted: 0,
    moveStats: emptyMoveStats(),
    recentIds: [],
    today: null,
    inProgress: null,
  };
}

export function sharedStreakOf(state: StreakState): SharedStreak {
  return {
    current: state.currentStreak,
    best: state.bestStreak,
    lastPlayed: state.lastPlayedDate ?? state.playedDate ?? null,
  };
}

export function normalizeProgress(
  parsed: Partial<ProgressState>,
): ProgressState {
  const today =
    parsed.today &&
    typeof parsed.today.dateKey === "string" &&
    Array.isArray(parsed.today.scenarioIds) &&
    Array.isArray(parsed.today.answers) &&
    typeof parsed.today.score === "number"
      ? (parsed.today as TodayRound)
      : null;
  const inProgress =
    parsed.inProgress &&
    typeof parsed.inProgress.dateKey === "string" &&
    Array.isArray(parsed.inProgress.scenarioIds) &&
    Array.isArray(parsed.inProgress.answers) &&
    typeof parsed.inProgress.step === "number" &&
    typeof parsed.inProgress.revealed === "boolean"
      ? (parsed.inProgress as InProgress)
      : null;
  return {
    streak: normalizeStreakState(parsed.streak ?? {}),
    playsCompleted:
      typeof parsed.playsCompleted === "number" ? parsed.playsCompleted : 0,
    moveStats: normalizeMoveStats(parsed.moveStats),
    recentIds: Array.isArray(parsed.recentIds)
      ? parsed.recentIds.filter((x): x is string => typeof x === "string")
      : [],
    today,
    inProgress,
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    return normalizeProgress(JSON.parse(raw) as Partial<ProgressState>);
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: ProgressState): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable (private mode, etc.) — the game still
    // plays; the record simply doesn't persist.
  }
  try {
    globalThis.localStorage?.setItem(
      SHARED_STREAK_KEY,
      JSON.stringify(sharedStreakOf(progress.streak)),
    );
  } catch {
    // Same story for the shared hub copy — never block the game on it.
  }
}
