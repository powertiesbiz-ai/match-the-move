/**
 * streak.ts — the streak + lockout state machine (pure functions;
 * storage lives in storage.ts). Adapted from Balance the Books, with
 * one change of meaning: the streak counts DAYS PLAYED. A completed
 * round records the day whatever the score was — the habit is the
 * play, not the grade.
 *
 * Rules:
 *  - Only today's round counts. Completing it records the day.
 *  - Completing again the same day never double-counts.
 *  - Playing the day after your last play extends the streak by one.
 *  - Missing a day breaks the streak: the next play starts again at 1.
 *  - Best streak is the high-water mark and never decreases.
 *
 * Once-per-day lockout (Keith's rule, Nov 27, 2026 — applies to all
 * PowerTies hub games): one scored play per day. After a round, the
 * NEXT round unlocks at the later of (a) the next calendar day's
 * start (local time) and (b) 12 hours after the round. The lockout
 * never breaks a streak by itself: it only delays the next round
 * within its own calendar day, and a play on that day still counts
 * for that day.
 */
import { addDays, startOfDayMs } from "./dates";

/** How long after a round the next round stays locked, at minimum. */
export const UNLOCK_DELAY_MS = 12 * 60 * 60 * 1000;

export interface StreakState {
  /** Date key of the most recent played day, or null if never played. */
  lastPlayedDate: string | null;
  currentStreak: number;
  bestStreak: number;
  /** Date key played in the current record (== lastPlayedDate when set today). */
  playedDate: string | null;
  /** Score (0-3) of the most recent completed round. */
  lastScore: number | null;
  /** Epoch ms of the most recent counted play, or null if unknown
   *  (states saved before the lockout rule existed). */
  lastPlayAt: number | null;
  /** Epoch ms when the next round unlocks after the most recent
   *  play, or null if nothing has been played yet. */
  nextUnlockAt: number | null;
}

export function emptyStreakState(): StreakState {
  return {
    lastPlayedDate: null,
    currentStreak: 0,
    bestStreak: 0,
    playedDate: null,
    lastScore: null,
    lastPlayAt: null,
    nextUnlockAt: null,
  };
}

/**
 * When the round after `playedDateKey`'s unlocks: the later of the
 * next calendar day's local start and 12 hours after the play. A
 * null play time (pre-rule saves) falls back to the next day's start.
 */
export function computeUnlockAt(
  playedDateKey: string,
  playedAtMs: number | null,
): number {
  const nextDayStart = startOfDayMs(addDays(playedDateKey, 1));
  if (playedAtMs == null) return nextDayStart;
  return Math.max(nextDayStart, playedAtMs + UNLOCK_DELAY_MS);
}

/**
 * Fill a possibly-partial (or pre-lockout-rule) saved state out to a
 * full StreakState. A state saved before the rule existed has no
 * nextUnlockAt: it is derived from the recorded play day, using the
 * recorded play time when one exists and the next day's start when
 * it doesn't.
 */
export function normalizeStreakState(
  parsed: Partial<StreakState>,
): StreakState {
  const state: StreakState = {
    lastPlayedDate:
      typeof parsed.lastPlayedDate === "string" ? parsed.lastPlayedDate : null,
    currentStreak:
      typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
    bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
    playedDate: typeof parsed.playedDate === "string" ? parsed.playedDate : null,
    lastScore: typeof parsed.lastScore === "number" ? parsed.lastScore : null,
    lastPlayAt: typeof parsed.lastPlayAt === "number" ? parsed.lastPlayAt : null,
    nextUnlockAt:
      typeof parsed.nextUnlockAt === "number" ? parsed.nextUnlockAt : null,
  };
  if (state.nextUnlockAt == null && state.playedDate != null) {
    state.nextUnlockAt = computeUnlockAt(state.playedDate, state.lastPlayAt);
  }
  return state;
}

/**
 * Record a completed round on `dateKey` with `score` (0-3). The score
 * never gates the streak: a 0-for-3 day still counts as a played day.
 * Returns the new state; a same-day re-play returns the state
 * untouched (the day's first record stands). A counted play also
 * stamps the lockout: when it happened and when the next round
 * unlocks.
 */
export function recordPlay(
  state: StreakState,
  dateKey: string,
  score: number,
  playedAtMs: number = Date.now(),
): StreakState {
  if (state.playedDate === dateKey) {
    return state;
  }
  const continues = state.lastPlayedDate === addDays(dateKey, -1);
  const currentStreak = continues ? state.currentStreak + 1 : 1;
  return {
    lastPlayedDate: dateKey,
    currentStreak,
    bestStreak: Math.max(state.bestStreak, currentStreak),
    playedDate: dateKey,
    lastScore: score,
    lastPlayAt: playedAtMs,
    nextUnlockAt: computeUnlockAt(dateKey, playedAtMs),
  };
}

/** True when today's round has already been completed and counted. */
export function isPlayedToday(state: StreakState, today: string): boolean {
  return state.playedDate === today;
}

/** True while the next round is still inside its lockout window. */
export function isLockedOut(state: StreakState, nowMs: number): boolean {
  return state.nextUnlockAt != null && nowMs < state.nextUnlockAt;
}

export type PlayAvailability = "played" | "locked" | "open";

/**
 * Whether `dateKey`'s round can be played at `nowMs`: "played" when
 * it is the day already counted, "locked" when it is the next round
 * and its unlock moment hasn't arrived, otherwise "open".
 */
export function playAvailability(
  state: StreakState,
  dateKey: string,
  nowMs: number,
): PlayAvailability {
  if (state.playedDate === dateKey) return "played";
  if (isLockedOut(state, nowMs)) return "locked";
  return "open";
}

/** "7:42:10" — hours unpadded, minutes/seconds two digits, never negative. */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return `${h}:${mm}:${ss}`;
}

/**
 * The streak to show today: the stored streak is still alive if the
 * last play was today or yesterday; once a full day has been missed
 * it displays as 0 (the next play starts a fresh streak at 1).
 */
export function streakForDisplay(state: StreakState, today: string): number {
  if (!state.lastPlayedDate) return 0;
  if (state.lastPlayedDate === today) return state.currentStreak;
  if (state.lastPlayedDate === addDays(today, -1)) return state.currentStreak;
  return 0;
}
