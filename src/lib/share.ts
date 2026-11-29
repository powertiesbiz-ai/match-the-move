/**
 * share.ts — the plain-text result a player can share. Same family
 * as the sibling games: the day, the tier, the score, the streak,
 * and the door back to the game.
 */
import { shortDate } from "./dates";
import { tierWord, type Tier } from "./tiers";

/** The app's public home (the project's Vercel production domain). */
export const APP_URL = "https://match-the-move.vercel.app";

export function buildShareText(args: {
  dateKey: string;
  score: number;
  streak: number;
  tier: Tier;
}): string {
  const { dateKey, score, streak, tier } = args;
  return [
    `Match the Move · ${shortDate(dateKey)} (${tierWord(tier)}) — ${score} for 3 · Streak: ${streak}`,
    `Play today's round: ${APP_URL}`,
  ].join("\n");
}
