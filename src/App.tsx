import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { longDate, todayKey } from "./lib/dates";
import { MOVE_NAME, MOVES, SCENARIOS, type Scenario } from "./lib/bank";
import { tierForDate, tierHeadline } from "./lib/tiers";
import {
  STAGE_NAMES,
  applyAnswer,
  selectRound,
  weakestMoveRead,
} from "./lib/game";
import {
  formatCountdown,
  playAvailability,
  recordPlay,
  streakForDisplay,
} from "./lib/streak";
import {
  loadProgress,
  saveProgress,
  type InProgress,
  type ProgressState,
} from "./lib/storage";
import { buildShareText } from "./lib/share";

const HUB_URL = "https://powerties-apps.vercel.app";
const MORE_LEADS_URL = "https://courses.powerties.us/p/more-leads";

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() =>
    loadProgress(),
  );
  const [roundKey, setRoundKey] = useState<string>(() => todayKey());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const restoredRef = useRef(false);
  const lastSavedRef = useRef<string>("");

  const tier = tierForDate(roundKey);
  const availability = playAvailability(progress.streak, roundKey, nowMs);
  const playedToday =
    availability === "played" && progress.today?.dateKey === roundKey;

  // The round is a pure function of (date, plays, recent history):
  // it cannot change mid-day, and it is only dealt while unplayed.
  const round = useMemo(
    () =>
      availability === "open"
        ? selectRound(roundKey, progress.playsCompleted, progress.recentIds)
        : [],
    [availability, roundKey, progress.playsCompleted, progress.recentIds],
  );

  const displayStreak = streakForDisplay(progress.streak, roundKey);
  const unlockAt = progress.streak.nextUnlockAt;

  // Clock — keeps the countdown live and notices the unlock moment
  // and the calendar rollover without a manual refresh.
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const id = window.setInterval(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Day rollover — once the calendar has moved on AND the next round
  // is unlocked, swap it in and reset the board.
  useEffect(() => {
    const t = todayKey();
    if (t === roundKey) return;
    if (playAvailability(progress.streak, t, nowMs) === "locked") return;
    setRoundKey(t);
    setStep(0);
    setAnswers([]);
    setRevealed(false);
    setShareNote(null);
    restoredRef.current = false;
    lastSavedRef.current = "";
  }, [nowMs, roundKey, progress.streak]);

  // Restore a half-finished round (mid-round state persists on the
  // device): only when the saved board matches today's deal exactly.
  useEffect(() => {
    if (restoredRef.current) return;
    if (availability !== "open" || round.length === 0) return;
    restoredRef.current = true;
    const saved = progress.inProgress;
    if (
      saved &&
      saved.dateKey === roundKey &&
      saved.scenarioIds.join(",") === round.map((s) => s.id).join(",")
    ) {
      setStep(Math.min(saved.step, round.length - 1));
      setAnswers(saved.answers);
      setRevealed(saved.revealed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availability, round, roundKey]);

  // Persist the round in progress as it changes.
  useEffect(() => {
    if (availability !== "open" || round.length === 0) return;
    if (progress.today?.dateKey === roundKey) return;
    const ip: InProgress = {
      dateKey: roundKey,
      scenarioIds: round.map((s) => s.id),
      answers,
      step,
      revealed,
    };
    const key = JSON.stringify(ip);
    if (key === lastSavedRef.current) return;
    lastSavedRef.current = key;
    saveProgress({ ...progress, inProgress: ip });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, step, revealed, availability, round, roundKey]);

  function choose(index: number) {
    if (revealed) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = index;
      return next;
    });
    setRevealed(true);
  }

  function next() {
    if (step < round.length - 1) {
      setStep(step + 1);
      setRevealed(false);
      return;
    }
    completeRound();
  }

  function completeRound() {
    const score = round.reduce(
      (sum, s, i) => sum + (answers[i] === s.correct ? 1 : 0),
      0,
    );
    let moveStats = progress.moveStats;
    round.forEach((s, i) => {
      moveStats = applyAnswer(moveStats, s, answers[i]);
    });
    const updated: ProgressState = {
      streak: recordPlay(progress.streak, roundKey, score, Date.now()),
      playsCompleted: progress.playsCompleted + 1,
      moveStats,
      recentIds: [
        ...round.map((s) => s.id),
        ...progress.recentIds,
      ].slice(0, 24),
      today: {
        dateKey: roundKey,
        scenarioIds: round.map((s) => s.id),
        answers: [...answers],
        score,
      },
      inProgress: null,
    };
    setProgress(updated);
    saveProgress(updated);
    setShareNote(null);
  }

  async function share(score: number) {
    const text = buildShareText({
      dateKey: roundKey,
      score,
      streak: streakForDisplay(progress.streak, roundKey),
      tier,
    });
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setShareNote(null);
        return;
      }
      throw new Error("no share sheet");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareNote("Result copied — paste it anywhere.");
      } catch {
        setShareNote(text);
      }
    }
  }

  const countdown =
    unlockAt != null && nowMs < unlockAt ? (
      <p className="mm-countdown" role="timer">
        Next round in {formatCountdown(unlockAt - nowMs)}
      </p>
    ) : null;

  return (
    <main className="mm-shell">
      <header className="mm-header">
        <p className="mm-eyebrow">PowerTies · Daily Game</p>
        <h1 className="mm-title">Match the Move</h1>
        <p className="mm-date">{longDate(roundKey)}</p>
        {availability === "open" && (
          <p className="mm-tier">{tierHeadline(tier)}</p>
        )}
        <div className="mm-stats" aria-label="Your record">
          <span className="mm-stat">
            Streak <strong>{displayStreak}</strong>
          </span>
          <span className="mm-stat">
            Best <strong>{progress.streak.bestStreak}</strong>
          </span>
          <span className="mm-stat">
            Rounds <strong>{progress.playsCompleted}</strong>
          </span>
        </div>
      </header>

      {availability === "locked" ? (
        <section className="mm-banner mm-banner-done" role="status">
          <h2>One round a day.</h2>
          <p>
            You played the last round, and the lesson gets time to
            settle before the next one. Today's round unlocks when
            the countdown ends.
          </p>
          {countdown}
          <ExploreButton />
        </section>
      ) : playedToday && progress.today ? (
        <Results
          progress={progress}
          onShare={() => share(progress.today!.score)}
          shareNote={shareNote}
          countdown={countdown}
        />
      ) : availability === "played" ? (
        <section className="mm-banner mm-banner-done" role="status">
          <h2>Today's round is played.</h2>
          <p>
            You scored {progress.streak.lastScore ?? 0} for 3 · Streak:{" "}
            {displayStreak} · Best: {progress.streak.bestStreak}
          </p>
          {countdown}
          <div className="mm-banner-actions">
            <button
              type="button"
              className="mm-btn mm-btn-primary"
              onClick={() => share(progress.streak.lastScore ?? 0)}
            >
              Share your result
            </button>
          </div>
          {shareNote ? <p className="mm-note">{shareNote}</p> : null}
          <ExploreButton />
        </section>
      ) : (
        <>
          <p className="mm-intro">
            Leads are not luck. They come from six moves, worked in
            order: the people who already trust you, the partners next
            door, the places where the asking happens, an answer that
            demonstrates instead of pitches, ads only when the rest is
            working, and collections handled with integrity. Three
            moments a day teach you to call the right move, then the
            right order, then the moments when the real problem is not
            leads at all.
          </p>
          {round[step] && (
            <ScenarioCard
              scenario={round[step]}
              step={step}
              total={round.length}
              chosen={answers[step]}
              revealed={revealed}
              onChoose={choose}
              onNext={next}
              isLast={step === round.length - 1}
            />
          )}
          <section className="mm-moves" aria-label="The six moves">
            <h2 className="mm-section-title">The six moves</h2>
            {MOVES.map((m) => (
              <p key={m.id} className="mm-move-line">
                <strong>
                  Move {m.n} · {m.name}.
                </strong>{" "}
                {m.line}
              </p>
            ))}
          </section>
        </>
      )}

      <footer className="mm-footer">
        <p>
          Do all the moves. Each one feeds the others. One scored
          round a day, and a fresh set of moments lands every morning.
        </p>
        <p className="mm-footer-brand">
          Match the Move is a free daily game from PowerTies Consulting
          Group.
        </p>
      </footer>
    </main>
  );
}

function correctMark(scenario: Scenario): string {
  if (scenario.move === null) return "The right call";
  if (scenario.stage === 2) return "The move that comes first";
  return "The move that fits";
}

function ScenarioCard({
  scenario,
  step,
  total,
  chosen,
  revealed,
  onChoose,
  onNext,
  isLast,
}: {
  scenario: Scenario;
  step: number;
  total: number;
  chosen: number | undefined;
  revealed: boolean;
  onChoose: (index: number) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  return (
    <section className="mm-card" aria-label={scenario.title}>
      <div className="mm-card-head">
        <span className="mm-stage-chip">
          Stage {scenario.stage} · {STAGE_NAMES[scenario.stage]}
        </span>
        <span className="mm-step">
          Scenario {step + 1} of {total}
        </span>
      </div>
      <h2 className="mm-scenario-title">{scenario.title}</h2>
      <p className="mm-setup">{scenario.setup}</p>
      <p className="mm-question">{scenario.question}</p>
      <div className="mm-options">
        {scenario.options.map((option, i) => {
          const isChosen = chosen === i;
          const isCorrect = scenario.correct === i;
          const cls = [
            "mm-option",
            revealed && isCorrect ? "mm-option-correct" : "",
            revealed && isChosen && !isCorrect ? "mm-option-wrong" : "",
            revealed && !isChosen && !isCorrect ? "mm-option-dim" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={i}
              type="button"
              className={cls}
              disabled={revealed}
              aria-pressed={isChosen}
              onClick={() => onChoose(i)}
            >
              <span className="mm-option-text">{option}</span>
              {revealed && isCorrect && (
                <span className="mm-option-mark">{correctMark(scenario)}</span>
              )}
              {revealed && isChosen && !isCorrect && (
                <span className="mm-option-mark">Your pick</span>
              )}
            </button>
          );
        })}
      </div>
      {revealed && (
        <div className="mm-feedback" role="status">
          <p>{scenario.feedback}</p>
          <button type="button" className="mm-btn mm-btn-primary" onClick={onNext}>
            {isLast ? "See your results" : "Next scenario"}
          </button>
        </div>
      )}
    </section>
  );
}

function Results({
  progress,
  onShare,
  shareNote,
  countdown,
}: {
  progress: ProgressState;
  onShare: () => void;
  shareNote: string | null;
  countdown: ReactNode;
}) {
  const today = progress.today!;
  // The recap needs the scenario bodies; they come from the bank by id.
  const scenarios = today.scenarioIds
    .map((id) => SCENARIOS.find((s) => s.id === id))
    .filter((s): s is Scenario => s != null);
  const weakRead = weakestMoveRead(progress.moveStats);

  return (
    <>
      <section className="mm-banner mm-banner-done" role="status">
        <h2>
          {today.score} for 3 today.
        </h2>
        <p>
          Streak: {progress.streak.currentStreak} · Best:{" "}
          {progress.streak.bestStreak} · Rounds played:{" "}
          {progress.playsCompleted}
        </p>
        {countdown}
        <div className="mm-banner-actions">
          <button
            type="button"
            className="mm-btn mm-btn-primary"
            onClick={onShare}
          >
            Share your result
          </button>
        </div>
        {shareNote ? <p className="mm-note">{shareNote}</p> : null}
      </section>

      <section className="mm-recap" aria-label="Today's moments, reviewed">
        <h2 className="mm-section-title">The moments, again</h2>
        {scenarios.map((s, i) => {
          const mine = today.answers[i];
          const right = mine === s.correct;
          return (
            <article key={s.id} className="mm-recap-item">
              <p className="mm-recap-head">
                <strong>{s.title}</strong>{" "}
                <span className={right ? "mm-right" : "mm-missed"}>
                  {right ? "You called it right." : "You called it differently."}
                </span>
              </p>
              <p className="mm-recap-pick">
                Your pick: {s.options[mine]}
              </p>
              {!right && (
                <p className="mm-recap-pick">
                  {correctMark(s)}: {s.options[s.correct]}
                  {s.stage === 2 && s.secondMove
                    ? ` Then: ${MOVE_NAME[s.secondMove]}.`
                    : ""}
                </p>
              )}
              {s.move === null && s.realProblem && (
                <p className="mm-recap-pick">
                  The real problem: {s.realProblem}
                </p>
              )}
              <p className="mm-recap-feedback">{s.feedback}</p>
            </article>
          );
        })}
      </section>

      <section className="mm-moves" aria-label="Your calls by move">
        <h2 className="mm-section-title">Your calls by move</h2>
        <p className="mm-dials-note">
          Every scenario you have answered, counted against the move
          it turned on. Traps teach diagnosis, so they are not counted
          here.
        </p>
        {MOVES.map((m) => {
          const t = progress.moveStats[m.id];
          return (
            <p key={m.id} className="mm-move-line">
              <strong>
                Move {m.n} · {m.name}:
              </strong>{" "}
              {t.seen === 0
                ? "no calls yet"
                : `${t.right} of ${t.seen} called right`}
            </p>
          );
        })}
        {weakRead ? <p className="mm-dial-read">{weakRead}</p> : null}
      </section>

      <section className="mm-doors" aria-label="Go deeper">
        <h2 className="mm-section-title">Go deeper</h2>
        <p className="mm-door">
          The game teaches the calls. The course builds the whole
          system, move by move, with your own numbers:{" "}
          <a className="mm-door-link" href={MORE_LEADS_URL}>
            More Leads, the course
          </a>
        </p>
      </section>

      <ExploreButton />
    </>
  );
}

/**
 * The explore-other-apps affordance (Keith's rule for all the hub
 * games, Nov 27, 2026): a proper BUTTON, and only at the END of the
 * game — on the round-results screen after everything else, and on
 * the end-state panels. Never a link at the top or in the middle.
 */
function ExploreButton() {
  return (
    <div className="mm-explore">
      <a className="mm-btn mm-explore-btn" href={HUB_URL}>
        Explore the other PowerTies apps
      </a>
    </div>
  );
}
