/**
 * tiers.ts — the daily difficulty schedule, shared in shape with
 * Balance the Books (Keith's standing design for the hub games).
 *
 * Each day has a tier — Easy, Standard, or Hard — drawn from a
 * date-seeded schedule, NOT a fixed weekday pattern. Tiers are dealt
 * in blocks of 20 days with a fixed mix (6 Easy, 9 Standard, 5 Hard),
 * shuffled by a seed keyed to the block, then repaired so three Hard
 * days never land in a row, including across block boundaries. Same
 * schedule for every player; no weekday pattern to learn.
 */

import { hashString, mulberry32, shuffled } from "./prng";

export type Tier = "easy" | "standard" | "hard";

const SCHEDULE_EPOCH = "2025-01-01";
const BLOCK_DAYS = 20;
const BLOCK_MIX: readonly Tier[] = [
  ...Array<Tier>(6).fill("easy"),
  ...Array<Tier>(9).fill("standard"),
  ...Array<Tier>(5).fill("hard"),
];

/**
 * A known-good block used only if repair ever failed to converge:
 * exact mix, no Hard run longer than one, opens with two non-Hard
 * days and ends on a single Hard, so it is safe against any
 * neighbouring block on either side.
 */
const CANONICAL_BLOCK: readonly Tier[] = [
  "easy", "standard", "hard", "standard", "easy",
  "standard", "hard", "standard", "standard", "easy",
  "hard", "standard", "easy", "standard", "hard",
  "standard", "easy", "standard", "easy", "hard",
];

/** Whole days from the schedule epoch to a date key (UTC math). */
function dayIndexFromEpoch(dateKey: string): number {
  const parse = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(dateKey) - parse(SCHEDULE_EPOCH)) / 86_400_000);
}

/** Total "excess" Hard days in runs of 3+: sum of (runLength - 2). */
function hardExcess(seq: readonly Tier[]): number {
  let excess = 0;
  let run = 0;
  for (const t of seq) {
    run = t === "hard" ? run + 1 : 0;
    if (run > 2) excess += 1;
  }
  return excess;
}

/**
 * Repair a shuffled block so no three Hard days run in a row. The
 * previous block's last two days are fixed context on the left; only
 * this block's own days move. Each accepted swap strictly lowers the
 * total Hard-run excess, so the loop terminates.
 */
function repairBlock(block: Tier[], context: readonly Tier[]): Tier[] {
  const ctx = context.slice(-2);
  const out = [...block];
  for (let step = 0; step < 100; step++) {
    const ext: Tier[] = [...ctx, ...out];
    if (hardExcess(ext) === 0) return out;
    const before = hardExcess(ext);
    let swapped = false;
    let runStart = -1;
    let run = 0;
    let runEnd = -1;
    for (let i = 0; i < ext.length; i++) {
      if (ext[i] === "hard") {
        if (run === 0) runStart = i;
        run++;
        if (run >= 3) {
          runEnd = i;
          break;
        }
      } else {
        run = 0;
      }
    }
    if (runEnd < ctx.length) return [...CANONICAL_BLOCK]; // unreachable: context <= 2
    for (let j = ctx.length; j < ext.length; j++) {
      if (ext[j] === "hard" || (j >= runStart && j <= runEnd)) continue;
      const trial = [...ext];
      trial[runEnd] = ext[j];
      trial[j] = "hard";
      if (hardExcess(trial) < before) {
        out[runEnd - ctx.length] = ext[j];
        out[j - ctx.length] = "hard";
        swapped = true;
        break;
      }
    }
    if (!swapped) return [...CANONICAL_BLOCK];
  }
  return [...CANONICAL_BLOCK];
}

const blockCache: Tier[][] = [];

function blockSequence(blockIdx: number): Tier[] {
  for (let b = blockCache.length; b <= blockIdx; b++) {
    const rng = mulberry32(hashString(`match-the-move:schedule:${b}`));
    const raw = shuffled(rng, BLOCK_MIX);
    const prev = b > 0 ? blockCache[b - 1] : [];
    blockCache.push(repairBlock(raw, prev.slice(-2)));
  }
  return blockCache[blockIdx];
}

/** The difficulty tier for a date key — same for every player. */
export function tierForDate(dateKey: string): Tier {
  const idx = dayIndexFromEpoch(dateKey);
  if (idx < 0) return "standard";
  const block = Math.floor(idx / BLOCK_DAYS);
  return blockSequence(block)[idx - block * BLOCK_DAYS];
}

/** "Easy" / "Standard" / "Hard" — the word used in the share line. */
export function tierWord(tier: Tier): string {
  return tier === "easy" ? "Easy" : tier === "hard" ? "Hard" : "Standard";
}

/** The label shown on the round screen. */
export function tierHeadline(tier: Tier): string {
  return tier === "easy"
    ? "Today: an easy day"
    : tier === "hard"
      ? "Today: a hard day"
      : "Today: a standard day";
}
