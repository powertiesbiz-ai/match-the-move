/**
 * bank.ts — the Match the Move scenario bank (v1), and the Six Moves
 * it teaches.
 *
 * THIS FILE IS THE CONTENT. Keith reviews and edits the game here;
 * the readable review document (Match-the-Move-Scenario-Bank.docx)
 * is generated from this data, never the other way around.
 *
 * THE SIX MOVES are Keith's, from the More Leads course
 * (~/workspace/courses-build/more-leads/spec.md and the lesson files
 * beside it, Keith's material as defined Nov 21, 2026). The names
 * and definitions below are the course's own. Do not invent moves,
 * rename them, or soften the conditions the course puts on them
 * (Move 5's gate is the famous one: ads come last, and only when
 * the first four moves are already working).
 *
 * THE THREE STAGES (Keith's longevity design, Nov 27, 2026 — plain
 * matching exhausts in weeks, so the problems graduate):
 *  - Stage 1, CLEAN: one situation, one right move. Pick it.
 *  - Stage 2, SEQUENCING: two moves would help; the lesson is the
 *    ORDER. Pick the move that comes FIRST. The scenario records
 *    the second move too, and the feedback teaches the order.
 *  - Stage 3, TRAP-DIAGNOSIS: some situations are misdiagnosed on
 *    purpose. The real problem is not a leads problem at all (the
 *    work, the crew's capacity, the pricing, an avoided
 *    conversation), so none of the six moves is the answer and the
 *    correct pick is the trap option. Stage 3 mixes traps with
 *    genuine hard calls, so "always pick the trap" fails too.
 *
 * Writing rule (Keith's): every wrong option must be a move a
 * decent owner might genuinely reach for on a tired day. No
 * caricatures. The setup carries the facts that decide the answer.
 * No em dashes anywhere in the copy.
 *
 * Provenance (same convention as the sibling games): every
 * scenario carries source ("bank v1" for the hand-written bank) and
 * availableFrom (the first date it may be dealt; bank v1 uses the
 * launch date, 2026-11-28). Scenarios derived later from published
 * posts or from Keith's reviewed holding file join by data-only
 * edits, with availableFrom set 28 days after their source.
 */
import type { Tier } from "./tiers";

export type MoveId =
  | "past-customers"
  | "partners"
  | "asking"
  | "demonstration"
  | "ads"
  | "collections";

export interface Move {
  id: MoveId;
  n: number;
  /** The course's own name for the move. */
  name: string;
  /** The move in one plain line, from the course material. */
  line: string;
}

/** The Six Moves, in the course's order, with the course's names. */
export const MOVES: readonly Move[] = [
  {
    id: "past-customers",
    n: 1,
    name: "Call Every Past Customer",
    line: "Build the list from invoices, QuickBooks, texts, and your phone. Lead with a free on-site inspection, ten to fifteen calls a day, and stay in touch five times a year.",
  },
  {
    id: "partners",
    n: 2,
    name: "Team Up With Referral Partners",
    line: "Two rings: the trades next door working the same homes, and people outside your industry who already hold your customers' trust. The partnership has to pay them back, every time.",
  },
  {
    id: "asking",
    n: 3,
    name: "Be Where the Asking Happens",
    line: "Fifty doors around every job on the street, and listening where people ask online. Show up on a regular rhythm, help first, and never break the group's rules.",
  },
  {
    id: "demonstration",
    n: 4,
    name: "Answer With Demonstration",
    line: "Do not answer with a pitch. Ask what they want, show them the path, and prove it with a story of the same problem already solved for someone else.",
  },
  {
    id: "ads",
    n: 5,
    name: "Ads, When the First Four Moves Are Working",
    line: "The amplifier, and it comes last: only with the budget, only when you are trying to scale, and only once Moves 1 to 4 are already producing.",
  },
  {
    id: "collections",
    n: 6,
    name: "Collections, Handled With Integrity",
    line: "Collections starts at the sale: scope and cost specific up front, a system that flags non-payment the moment it happens, then a direct, quick, honest conversation.",
  },
];

export const MOVE_NAME: Record<MoveId, string> = {
  "past-customers": "Call Every Past Customer",
  partners: "Team Up With Referral Partners",
  asking: "Be Where the Asking Happens",
  demonstration: "Answer With Demonstration",
  ads: "Ads, When the First Four Moves Are Working",
  collections: "Collections, Handled With Integrity",
};

/** The Stage 3 trap option, word for word wherever it appears. */
export const TRAP_OPTION = "None of these. Wrong diagnosis.";

export interface Scenario {
  id: string;
  stage: 1 | 2 | 3;
  tier: Tier;
  title: string;
  setup: string;
  question: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
  /** The move this scenario teaches. Null on Stage 3 traps. */
  move: MoveId | null;
  /** Stage 2 only: the move that comes second. The order is the lesson. */
  secondMove?: MoveId;
  /** Stage 3 traps only: what the real problem actually is. */
  realProblem?: string;
  feedback: string;
  source: string;
  availableFrom: string;
}

const Q_CLEAN = "Which move fits this moment?";
const Q_FIRST = "Both moves would help here. Which one comes first?";
const V1 = "bank v1";
const LAUNCH = "2026-11-28";

export const SCENARIOS: readonly Scenario[] = [
  // ── Stage 1 · Clean · Easy ──────────────────────────────────────
  {
    id: "s1-e01", stage: 1, tier: "easy", move: "past-customers",
    title: "The quiet week",
    setup: "An HVAC owner has a slow week ahead and nothing booked past Thursday. Three years of invoices sit in QuickBooks with names and phone numbers. Nobody has called a single one of those customers since their jobs were done.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], MOVE_NAME["asking"]],
    correct: 1,
    feedback: "The list already exists and it is full of people who already trust him. Build it from the invoices, lead with a free on-site inspection, and make the calls. That is Move 1, and it works this week.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e02", stage: 1, tier: "easy", move: "partners",
    title: "The crew on the same street",
    setup: "A roofer finishes a roof on a street where a gutter crew is working two houses down. The gutter crew tells him homeowners keep asking them who does roofs. The roofer keeps meaning to say something and never does.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["past-customers"], MOVE_NAME["asking"]],
    correct: 0,
    feedback: "The trades next door are the first ring of Move 2: people working the same homes your customers live in. Start the partnership, and make sure it pays them back when they send someone.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e03", stage: 1, tier: "easy", move: "asking",
    title: "Fifty doors saw the truck",
    setup: "A painter finishes a full exterior on a quiet residential street. For five days, every neighbor on that street watched his truck and his ladders come and go. He packs up Friday and drives away without a word to any of them.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["ads"], MOVE_NAME["asking"]],
    correct: 2,
    feedback: "His truck was already on the street. Move 3, the local half: knock fifty doors around every job and leave a phone number at every one. The asking is about to happen on that street with or without him.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e04", stage: 1, tier: "easy", move: "demonstration",
    title: "Why should I hire you?",
    setup: "A homeowner sits across her kitchen table from a contractor and asks the plain question: why should I hire you instead of the other company? He has done this exact job, well, for people on streets just like hers.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["demonstration"], MOVE_NAME["past-customers"]],
    correct: 1,
    feedback: "Move 4: do not answer with a pitch. Ask what she wants, show her the path to getting it, and prove the path is real with the story of the same job already solved for someone else. People convert when they can see themselves in a story that ended well.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e05", stage: 1, tier: "easy", move: "collections",
    title: "Forty-five days quiet",
    setup: "A good customer, happy with the work, is forty-five days past due on the final invoice and has gone quiet. The owner keeps glancing at the invoice and putting off the call because he does not want to seem pushy.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["collections"], MOVE_NAME["demonstration"]],
    correct: 1,
    feedback: "Move 6: be direct, follow up quickly, and find out why before deciding anything. Never be afraid of the conversation. Sometimes there is a real reason, and the answer might be a settled amount. Silence collects nothing.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e06", stage: 1, tier: "easy", move: "ads",
    title: "Ready for more of the same",
    setup: "A landscaper's spring filled up early this year. Past customers called back, two partners send steady referrals, his name comes up whenever the neighborhood asks, and his before-and-after stories close the quotes. He has the crew and the budget to do half again as much of the same work, and he wants it.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["past-customers"], MOVE_NAME["ads"]],
    correct: 2,
    feedback: "This is the one time Move 5 is the clean call: the first four moves are working, the budget is real, and the intent is to scale what already converts. Ads now pour volume into a pipeline that is proven to hold it.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e07", stage: 1, tier: "easy", move: "partners",
    title: "The realtor's sellers",
    setup: "A realtor tells a handyman over coffee that half her listings need repairs before they can sell, and she never knows who to send sellers to. She meets homeowners at exactly the moment they need work done.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["demonstration"], MOVE_NAME["partners"]],
    correct: 2,
    feedback: "That is the second ring of Move 2: people outside your industry who already work with the customers you want. She holds trust he would have to earn cold. Partner with her, and put something in it for her every time she sends someone.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-e08", stage: 1, tier: "easy", move: "asking",
    title: "Asked three times this week",
    setup: "In the neighborhood Facebook group, three different people this week asked for a good electrician. An electrician who lives in that neighborhood reads all three threads, says nothing, and goes back to waiting for the phone to ring.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["asking"], MOVE_NAME["partners"]],
    correct: 1,
    feedback: "Move 3, the digital half: the asking is happening in the open, in his own neighborhood. Show up in that conversation as the expert who helps first, on a regular rhythm, and inside the group's rules.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 1 · Clean · Standard ──────────────────────────────────
  {
    id: "s1-s01", stage: 1, tier: "standard", move: "demonstration",
    title: "The cheaper quote",
    setup: "A prospect holds two quotes for the same remodel. Yours is higher. He asks, straight out, what the extra money buys. You have finished this same remodel, on budget, for a family two streets over who had the cheaper version fail on them first.",
    question: Q_CLEAN,
    options: [MOVE_NAME["collections"], MOVE_NAME["demonstration"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "Move 4. Do not defend the price with a pitch and do not match the cheaper number. Show him the path and prove it with the story of the same problem already solved. Claims do not convert people. Stories that ended well do.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s02", stage: 1, tier: "standard", move: "collections",
    title: "The unbilled month",
    setup: "An owner realizes two finished jobs from last month were never invoiced at all. There is no system that flags it. Billing happens from memory, on Fridays, when there is time, and there is never time.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["partners"], MOVE_NAME["collections"]],
    correct: 2,
    feedback: "Move 6 starts long before an overdue notice. Run an invoicing system that tells you the moment someone has not paid. Knowing when is the system, not memory. Memory is how a finished job turns into a gift.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s03", stage: 1, tier: "standard", move: "past-customers",
    title: "The February stack",
    setup: "February is slow, the way it is every year. On the office desk sits a stack of old work orders, every one with a name and a phone number of someone whose problem was fixed and who said thanks on the way out.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["ads"], MOVE_NAME["asking"]],
    correct: 0,
    feedback: "Move 1 was built for exactly this month. That stack is a list of people who already trust the work. Call them, lead with a free on-site inspection, ten to fifteen calls a day, and let February fill itself.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s04", stage: 1, tier: "standard", move: "partners",
    title: "The same rural homes",
    setup: "A plumber and a septic company serve the same rural homes, often the same week. When a septic fails, the homeowner needs a plumber too, and the other way around. Neither company advertises. Neither has ever mentioned the other to a customer.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["partners"], MOVE_NAME["demonstration"]],
    correct: 1,
    feedback: "Move 2, first ring: the trades next door, working the same homes. Each of them is standing in front of the other's next customer every week. A partnership that pays both ways turns that into a habit instead of a coincidence.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s05", stage: 1, tier: "standard", move: "asking",
    title: "A week on one street",
    setup: "A roofing crew will be on one house in a dense neighborhood for a full week: trucks, noise, a dumpster, the whole show. Beyond the one customer, nobody on that street will ever know their name.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["ads"], MOVE_NAME["asking"]],
    correct: 2,
    feedback: "Move 3. A week of visible work and not one door knocked is a week of asking wasted. Fifty doors around the job, a phone number at every door, while the proof of the work is sitting right there on the roof.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s06", stage: 1, tier: "standard", move: "demonstration",
    title: "Send me your price list",
    setup: "A message arrives from someone in a local forum: send me your price list. The owner does not know what the person is trying to fix, what their house looks like, or what a good outcome would even be for them.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["ads"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Move 4 starts with discernment, not a document. Answer what the person is actually asking for: ask them what they want, then show them the path to getting it. A price list answers a question nobody really asked.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s07", stage: 1, tier: "standard", move: "past-customers",
    title: "I did not know you did that",
    setup: "A past customer hires a competitor for a job squarely in the owner's line of work. Her reason is simple and honest: I did not know you did that too. She had not heard a word from his company in two years.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["past-customers"], MOVE_NAME["asking"]],
    correct: 1,
    feedback: "That is a Move 1 failure, not a competitor's victory. Past customers cannot hire you for work they do not know you do. Stay in touch five times a year and the next call comes to you first.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s08", stage: 1, tier: "standard", move: "collections",
    title: "The disputed extra",
    setup: "A customer refuses the final bill. The extra work on it, she says, was never approved by her. She is right that nothing was written down: the scope change was a handshake on a Tuesday. Now the whole job's payment is stuck on that one argument.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["past-customers"], MOVE_NAME["collections"]],
    correct: 2,
    feedback: "Move 6 begins at the sale, not at the dispute. Be specific up front about scope and cost, what the customer is getting and what they are not getting, in writing. Then paying feels fair when the bill comes, because there is nothing to argue about.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s09", stage: 1, tier: "standard", move: "partners",
    title: "The cooling agent",
    setup: "An insurance agent used to send the owner steady work. The referrals have slowed to nothing. The owner never once sent anything back, never said more than thanks, and the agent has started naming a different company.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["demonstration"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Move 2 has a condition owners forget: the partnership must pay them back, something in it for them every time they send someone. Referring has to become a habit, not a favor. Favors run out. Habits compound.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-s10", stage: 1, tier: "standard", move: "asking",
    title: "Warned by the moderators",
    setup: "An owner joined a community group, posted once about his company, got warned by the moderators for self-promotion, and never went back. The group has four thousand local members and a steady stream of people asking who to call.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["asking"], MOVE_NAME["demonstration"]],
    correct: 1,
    feedback: "Move 3 carries two conditions, and they are the whole discipline: do it on a regular rhythm, and never break the group's rules. The moment it smells like spam, the trust that makes it work is gone. Help first, as the expert, inside the rules.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 1 · Clean · Hard ──────────────────────────────────────
  {
    id: "s1-h01", stage: 1, tier: "hard", move: "demonstration",
    title: "Two thousand cheaper",
    setup: "A prospect leans back and says it plainly: your competitor is two thousand dollars cheaper, so why shouldn't I? He is not bluffing and he is not leaving. He is waiting to hear whether there is a real answer.",
    question: Q_CLEAN,
    options: [MOVE_NAME["collections"], MOVE_NAME["ads"], MOVE_NAME["demonstration"]],
    correct: 2,
    feedback: "Move 4 under pressure. Do not cut the price and do not pitch harder. Ask what he wants the finished job to be, show him the path to it, and prove the path with a story of the same problem solved. Discernment is what the cheaper quote cannot copy.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-h02", stage: 1, tier: "hard", move: "past-customers",
    title: "Booked, but wrong",
    setup: "A shop is booked two weeks out, so the owner assumes leads are fine. But the booked work is small, low-margin jobs from strangers, while his best past customers, the ones who bought the premium work and paid on time, have not been contacted in over a year.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], MOVE_NAME["partners"]],
    correct: 1,
    feedback: "Busy is not the same as well fed. Move 1 is not only for slow weeks: the list is segmented by trust, and the top of it is people who already bought the good work. Call them first and the calendar fills with the right jobs.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-h03", stage: 1, tier: "hard", move: "collections",
    title: "Thirty percent, twenty days late",
    setup: "One property manager is thirty percent of a cleaning company's revenue, and pays every invoice about twenty days late, every time, for two years. The owner cash-flows around it and says nothing, afraid of losing the account.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["collections"], MOVE_NAME["asking"]],
    correct: 1,
    feedback: "Move 6, the hard conversation. Be direct, follow up, and find out why before deciding anything. Hold even a big customer to their responsibility intelligently and with integrity. A third of your revenue arriving late is a problem with a name, and it is not shyness.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-h04", stage: 1, tier: "hard", move: "partners",
    title: "The one-way street",
    setup: "Two trades have referred work to each other for a year, except the flow only runs one way. One owner has sent eleven jobs across. He has received none back, the thanks have thinned out, and resentment is quietly building.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["demonstration"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Move 2 only works when it pays both ways. A one-way partnership is a favor with an expiration date. The fix is a straight conversation and a rebalance, while there is still a partnership left to save.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-h05", stage: 1, tier: "hard", move: "asking",
    title: "The storm tonight",
    setup: "A storm knocks out power across one neighborhood at dinner time. By eight o'clock, local groups are full of people asking who can hook up a generator, fix a panel, or come out tonight. An electrical owner in that town is watching television.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], MOVE_NAME["asking"]],
    correct: 2,
    feedback: "Move 3 at its sharpest: be where the asking happens, while it is happening. Tonight the asking is loud, local, and specific. Show up as the expert who helps first and that night becomes next year's referral engine.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s1-h06", stage: 1, tier: "hard", move: "demonstration",
    title: "The engineer",
    setup: "A prospect is an engineer. He waves off stories and asks for specifics: what exactly failed on jobs like his, what the fix was, what it cost the last owner who waited. Testimonials bore him. Vague promises annoy him.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["ads"], MOVE_NAME["partners"]],
    correct: 0,
    feedback: "Still Move 4. Demonstration is not hype; it is showing the result with the specifics attached. A story of the same problem already solved, told with the details he asked for, is the one proof his kind of mind accepts.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 2 · Sequencing · Easy ─────────────────────────────────
  {
    id: "s2-e01", stage: 2, tier: "easy", move: "past-customers", secondMove: "partners",
    title: "Slow month, two levers",
    setup: "Work has slowed. The owner has two levers he has never pulled: a list of past customers going back five years, and a friendly electrician who works the same homes and likes him. He can only start one this week.",
    question: Q_FIRST,
    options: [MOVE_NAME["partners"], MOVE_NAME["past-customers"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "Past customers first. They already trust the work, so Move 1 produces this month, while a partnership takes time to build. Then Move 2: the electrician becomes the ring that keeps next month from looking like this one.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-e02", stage: 2, tier: "easy", move: "asking", secondMove: "demonstration",
    title: "The replies are coming",
    setup: "An owner starts showing up where people ask for his trade, helping first and following the rules. Replies and messages begin to come in. Now those conversations have to turn into booked work instead of pleasant chats.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["ads"], MOVE_NAME["asking"]],
    correct: 2,
    feedback: "Asking comes first: Move 3 puts him in the conversation while people are asking. Then Move 4 does the converting, because a conversation is not a job until someone is shown the path and believes it.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-e03", stage: 2, tier: "easy", move: "collections", secondMove: "past-customers",
    title: "Eighteen thousand, already earned",
    setup: "Cash is tight and the phone is quiet. On the books sit eighteen thousand dollars in finished, unpaid work, some of it ninety days old. The owner is thinking about hunting for new jobs to cover payroll.",
    question: Q_FIRST,
    options: [MOVE_NAME["collections"], MOVE_NAME["past-customers"], MOVE_NAME["ads"]],
    correct: 0,
    feedback: "Collect what is already earned first. Move 6 is the fastest money in the building, and it is his. Then Move 1 refills the pipeline. Hunting new work while finished work goes unpaid is carrying water in a leaking bucket.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-e04", stage: 2, tier: "easy", move: "partners", secondMove: "demonstration",
    title: "Warm names, cold feet",
    setup: "A property manager agrees to send an owner her landlords when work comes up. The names will arrive warm, recommended by someone they trust. They will still need a reason to say yes to a company they have never used.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["partners"], MOVE_NAME["past-customers"]],
    correct: 1,
    feedback: "The partnership comes first: without Move 2 there are no warm names at all. Then Move 4 earns the yes, because a referral opens the door and demonstration is what walks through it.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-e05", stage: 2, tier: "easy", move: "past-customers", secondMove: "demonstration",
    title: "Inspections on the calendar",
    setup: "An owner decides to offer free on-site inspections to everyone he has ever worked for. The calls will book kitchens and driveways full of conversations. What happens at those tables decides whether the month fills.",
    question: Q_FIRST,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["demonstration"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Move 1 books the inspections first; the list and the free inspection are what get him to the table. Then Move 4 takes over at the table itself: ask what they want, show the path, prove it with a story.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-e06", stage: 2, tier: "easy", move: "asking", secondMove: "partners",
    title: "The fence crew keeps waving",
    setup: "Knocking doors around his own jobs, an owner keeps crossing paths with the same fence crew on the same streets. They wave. They chat at the truck. They clearly serve the same homeowners, one project apart.",
    question: Q_FIRST,
    options: [MOVE_NAME["partners"], MOVE_NAME["asking"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "He found them by being on the street, which is Move 3 doing its quiet work. Then Move 2 turns a friendly wave into a partnership that sends work both ways. The asking comes first because that is where the meeting happened.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 2 · Sequencing · Standard ─────────────────────────────
  {
    id: "s2-s01", stage: 2, tier: "standard", move: "past-customers", secondMove: "ads",
    title: "The ad budget on the desk",
    setup: "Booked work is thinning and the owner has set aside real money for advertising. He has never once called his past customers, and his closing rate when he does get a conversation is untested. The ad rep is calling Thursday.",
    question: Q_FIRST,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], MOVE_NAME["partners"]],
    correct: 1,
    feedback: "Move 1 first, and it is not close. Ads come last in this system, only when the first four moves are working. Calling the list is free, fast, and proves whether his conversations convert before he pays to multiply them.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s02", stage: 2, tier: "standard", move: "collections", secondMove: "demonstration",
    title: "New work, old balance",
    setup: "A customer who still owes for the last job calls about a new, bigger project. She is friendly, the new work is tempting, and the old balance has never once been mentioned by either of them.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["collections"], MOVE_NAME["past-customers"]],
    correct: 1,
    feedback: "The standing bill comes first. Move 6: a direct, honest conversation about the old balance before any new scope is discussed. Then Move 4 can sell the new project with a clean slate under it. New work on top of old silence just grows the problem.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s03", stage: 2, tier: "standard", move: "demonstration", secondMove: "partners",
    title: "Win this one first",
    setup: "A prospect is comparing three quotes for a sizable job. She also happens to manage forty rental doors and picks every contractor her landlords use. The owner wants the job in front of him and the forty doors behind it.",
    question: Q_FIRST,
    options: [MOVE_NAME["partners"], MOVE_NAME["demonstration"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "Win the job in front of you first. Move 4 earns it: discernment and a proven story. Then she becomes a Move 2 partner worth more than the job itself. Pitching the partnership before proving the work puts the cart where the horse should be.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s04", stage: 2, tier: "standard", move: "asking", secondMove: "past-customers",
    title: "Storm week",
    setup: "A storm tears through the county. Strangers are asking everywhere, online and on the street, who can help. The owner's past customers live in the same neighborhoods and some of them surely took damage too.",
    question: Q_FIRST,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["asking"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "Be where the asking happens first, while the asking is hot; that window is measured in days. Then Move 1: the check-in calls to past customers in the damage zone, who get priority and remember it for years.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s05", stage: 2, tier: "standard", move: "partners", secondMove: "collections",
    title: "The partner's big job",
    setup: "A general contractor who could become a steady partner offers an owner a large job. The GC is known to pay slowly. The work itself is exactly the owner's specialty and the relationship could feed him for years.",
    question: Q_FIRST,
    options: [MOVE_NAME["collections"], MOVE_NAME["partners"], MOVE_NAME["demonstration"]],
    correct: 1,
    feedback: "Take the partnership first; Move 2 relationships like this are the asset. Then Move 6 does its work at the sale, before the first day on site: scope, cost, and payment terms specific and in writing, so a slow payer is a managed term, not a surprise.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s06", stage: 2, tier: "standard", move: "past-customers", secondMove: "asking",
    title: "A new neighborhood, one booking",
    setup: "A past customer books a job across town in a neighborhood the company has never worked. One house, one week, a street full of similar homes with similar problems, and nobody there knows the company's name yet.",
    question: Q_FIRST,
    options: [MOVE_NAME["asking"], MOVE_NAME["past-customers"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "The booking came first, and it came from Move 1: a past customer who was kept close. Then Move 3 plants the flag: fifty doors around that job while the truck is on the street, and a new neighborhood opens.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s07", stage: 2, tier: "standard", move: "demonstration", secondMove: "past-customers",
    title: "The one who came back",
    setup: "A prospect who got a quote last year and vanished resurfaces with questions. Last year she was answered with a number and silence. This time the owner wants the conversation to end differently, and to never go cold again.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["past-customers"], MOVE_NAME["partners"]],
    correct: 0,
    feedback: "Answer her actual question first, with Move 4: what she wants, the path, the story that proves it. Then Move 1's rhythm keeps her: on the list, touched five times a year, so next time there is no cold start.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s08", stage: 2, tier: "standard", move: "collections", secondMove: "partners",
    title: "Clean hands first",
    setup: "An owner wants to pitch a property management firm on a partnership. Last year, a client of that firm got a billing surprise from his company, and the story made the rounds. His own invoicing is still loose and memory-based.",
    question: Q_FIRST,
    options: [MOVE_NAME["partners"], MOVE_NAME["collections"], MOVE_NAME["ads"]],
    correct: 1,
    feedback: "Fix your own house first. Move 6: clear terms at the sale and a system that flags non-payment, so the billing surprise can never repeat. Then Move 2, asked with clean hands. Partners check reputations before they check references.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-s09", stage: 2, tier: "standard", move: "asking", secondMove: "demonstration",
    title: "Tonight's thread",
    setup: "At nine in the evening, a thread opens in the town group: a homeowner's basement is taking water and she is asking who to call. Three neighbors have already replied with names that are not the owner's.",
    question: Q_FIRST,
    options: [MOVE_NAME["asking"], MOVE_NAME["demonstration"], MOVE_NAME["past-customers"]],
    correct: 0,
    feedback: "Show up first, tonight, while the thread is alive: Move 3, help first, inside the rules. Then Move 4 inside the reply itself: the path, and the story of the last basement that stayed dry. Being there late is the same as not being there.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 2 · Sequencing · Hard ─────────────────────────────────
  {
    id: "s2-h01", stage: 2, tier: "hard", move: "ads", secondMove: "collections",
    title: "The gate is met",
    setup: "Two quarters of records say the first four moves are producing: the list gets called, partners send work, asking is a rhythm, and demonstrations close. A real budget is set aside and the crews have room. The owner is ready to scale into the next county.",
    question: Q_FIRST,
    options: [MOVE_NAME["collections"], MOVE_NAME["ads"], MOVE_NAME["past-customers"]],
    correct: 1,
    feedback: "Now Move 5 has earned its turn: the gate is met, so ads buy responses at volume. And Move 6 rides right behind it, because volume poured into loose invoicing is just more unpaid work. Everyone who answers goes back into the same pipeline, same treatment.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-h02", stage: 2, tier: "hard", move: "past-customers", secondMove: "partners",
    title: "Proven ground first",
    setup: "An owner's numbers tell a clear story: repeat customers are his best revenue by far, and an HVAC company serving the same homes could be his best partner. Both need attention this quarter and he keeps trying to do everything at once and finishing nothing.",
    question: Q_FIRST,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["partners"], MOVE_NAME["demonstration"]],
    correct: 0,
    feedback: "Deepen what is proven first: Move 1's five touches a year on the list that already pays him. Then Move 2 formalizes the HVAC relationship. Sequence is a discipline: the move that feeds you now gets fed first.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-h03", stage: 2, tier: "hard", move: "partners", secondMove: "demonstration",
    title: "The broker's offer",
    setup: "A mortgage broker offers to feature an owner to all her homebuyers, if he can give her clients something genuinely useful to look at. She has the audience. He has the work. Nothing exists yet for her clients to see.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["partners"], MOVE_NAME["asking"]],
    correct: 1,
    feedback: "Say yes to the partnership first: Move 2 chances like this are perishable. Then Move 4 builds what her clients will see: the path, proven with stories. The relationship opens the door; demonstration is what her buyers find behind it.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-h04", stage: 2, tier: "hard", move: "demonstration", secondMove: "collections",
    title: "The big one",
    setup: "A prospect loves the owner's story and still balks at the price of the largest job he has ever quoted. Progress payments are involved. Winning it changes his year. Losing the money on it would change his year the other way.",
    question: Q_FIRST,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["collections"], MOVE_NAME["ads"]],
    correct: 0,
    feedback: "Win it first with Move 4: the story and the path are what justify the number. Then Move 6 protects it from the first signature: scope and cost specific up front, so a big job pays like one. Demonstration wins the work; collections makes sure it was worth winning.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s2-h05", stage: 2, tier: "hard", move: "asking", secondMove: "partners",
    title: "The drowning handyman",
    setup: "Listening in the local groups, an owner notices a handyman in the next town answering every question himself and slowly drowning in small jobs. The owner turns away the same small jobs for lack of time. Neither knows the other exists.",
    question: Q_FIRST,
    options: [MOVE_NAME["asking"], MOVE_NAME["partners"], MOVE_NAME["past-customers"]],
    correct: 0,
    feedback: "He was found by listening, which is Move 3 working as designed: the asking comes to the one who listens. Then Move 2: two owners drowning in opposite problems are a partnership waiting for an introduction.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 3 · Trap-diagnosis · Easy ─────────────────────────────
  {
    id: "s3-e01", stage: 3, tier: "easy", move: null,
    realProblem: "The work itself is failing. Callbacks and a public complaint about the mess mean the pipeline leaks trust at the job site. No move fills a bucket with a hole in it.",
    title: "Three callbacks",
    setup: "Work has slowed for a small remodeler. The last three jobs all ended in callbacks, and a one-star review says the crew left the house a mess. The owner figures the answer is more leads to outrun the quiet.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["partners"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. The problem is not the top of the pipeline; it is the work at the bottom of it. Fix the callbacks and the cleanup first. Every move in the system runs on trust, and right now the jobs are spending it.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-e02", stage: 3, tier: "easy", move: "past-customers",
    title: "The sleeping list",
    setup: "A seasonal business sits in its off-season with a client list of two hundred households it has served over four years. The list has never once been contacted between seasons. The owner is pricing ad packages for the spring.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["ads"], MOVE_NAME["asking"]],
    correct: 0,
    feedback: "This one is genuine, and it is Move 1 in its sleep. Two hundred households already trust the work. Call them before buying a single stranger's attention, and stay in touch so the list never sleeps again.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-e03", stage: 3, tier: "easy", move: null,
    realProblem: "Capacity. The owner is the crew. More leads would mean more turned-down jobs and a faster burnout, not more revenue.",
    title: "Fourteen-hour days",
    setup: "An owner answers every call himself, runs every job himself, and turns down work most weeks because there is nobody to send. He works fourteen-hour days. His plan for growth is to get more leads.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["ads"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. He does not need more leads; he needs hands. Pouring demand into a one-man crew buys turned-down jobs and a burned-out owner. The next hire is the growth move here, and it is not one of the six.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-e04", stage: 3, tier: "easy", move: "demonstration",
    title: "Send prices, please",
    setup: "A warm referral, sent by a happy customer, texts the owner: looks great, send me your prices. She has never spoken to him, seen his work, or told him what she is hoping the finished room will feel like.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["past-customers"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Genuine, and it is Move 4. A price list would make her a shopper. A conversation makes her a customer: what she wants, the path to it, and the story of the room that already ended the way she hopes hers will.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-e05", stage: 3, tier: "easy", move: null,
    realProblem: "The pricing itself. Half the jobs lose money, so volume multiplies losses. The numbers on one job have to work before more jobs help.",
    title: "Make it up on volume",
    setup: "An owner prices by gut and by what he thinks the customer will accept. His bookkeeper shows him half of last year's jobs lost money. His plan: get a lot more leads and make it up on volume.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis, and an expensive one. More leads at a losing price just lose money faster, with more customers to disappoint along the way. Price one job correctly first. Then the moves have something worth feeding.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 3 · Trap-diagnosis · Standard ─────────────────────────
  {
    id: "s3-s01", stage: 3, tier: "standard", move: "partners",
    title: "Same homes, same week",
    setup: "A floor installer and a painter keep arriving at the same customers' homes in the same weeks, one right after the other, sent by the same homeowners independently. Each has mentioned to the homeowner that the other did fine work. That is as far as it has ever gone.",
    question: Q_CLEAN,
    options: [MOVE_NAME["partners"], MOVE_NAME["asking"], MOVE_NAME["ads"]],
    correct: 0,
    feedback: "Genuine Move 2, first ring, standing in plain sight. They are already in front of each other's customers. A partnership that pays both ways turns polite mentions into a steady two-way flow.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s02", stage: 3, tier: "standard", move: null,
    realProblem: "The leads are being diverted by a partner's employee running a side business. That is an integrity problem to surface with the partner directly, not a marketing gap to fill.",
    title: "The dried-up partner",
    setup: "Referrals from a busy partner shop have dried up over two months. The owner assumes the partner cooled on him. What he does not know: the partner's dispatcher has been steering those customers to his own side business and pocketing the work.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["asking"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. The leads never stopped; they are being stolen on the way. No move fixes theft. That is a direct, evidence-in-hand conversation with the partner, and it belongs to integrity, not marketing.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s03", stage: 3, tier: "standard", move: "collections",
    title: "Three finished, three unpaid",
    setup: "An owner is asking around about getting more work. Meanwhile three jobs sit finished and photographed on his phone, and all three final invoices are unpaid, one of them for two months, none of them followed up even once.",
    question: Q_CLEAN,
    options: [MOVE_NAME["collections"], MOVE_NAME["past-customers"], MOVE_NAME["ads"]],
    correct: 0,
    feedback: "Genuine, and the move is Move 6. The money he is looking for is already earned and sitting in those three invoices. Direct, quick follow-up, find out why, and then a system so the next finished job never waits two months for a first call.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s04", stage: 3, tier: "standard", move: null,
    realProblem: "The pipeline is unmanned because the owner will not have an honest conversation with a family member. The blocker is the avoided conversation, not the marketing.",
    title: "The family marketer",
    setup: "An owner's brother-in-law handles the marketing. He posts something about once a month. None of the six moves has ever been attempted. The owner sees it clearly and will not say a word, because Thanksgiving is coming and peace matters more.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["partners"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. The pipeline is not broken; it is unmanned, and the owner is avoiding the one conversation that would man it. No move survives being nobody's job. Have the honest conversation, kindly and directly, and then the moves can start.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s05", stage: 3, tier: "standard", move: "asking",
    title: "The new subdivision",
    setup: "A new subdivision is going up across town, two hundred homes over the next year. Every one of those buyers will need fences, decks, gutters, and landscaping within their first year of ownership. A local owner watches the framing crews from the road.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["past-customers"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Genuine Move 3. The asking has not started yet, and that is exactly the advantage: be there as it begins, doors and conversations, on a rhythm, so when two hundred households start asking, his is the name they already know.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s06", stage: 3, tier: "standard", move: "past-customers",
    title: "Loved, and quiet",
    setup: "Reviews are five stars. Customers say, in writing, that they would hire this company again in a heartbeat. And still the phone goes quiet for weeks at a time, because every job arrives by referral and referrals come when they come.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["demonstration"], MOVE_NAME["ads"]],
    correct: 0,
    feedback: "Genuine Move 1. Referrals alone are weather; the list is the climate. People who already said they would hire him again are the warmest audience he owns. Call them, and stay in touch five times a year so the quiet weeks stop being a surprise.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-s07", stage: 3, tier: "standard", move: null,
    realProblem: "Follow-through speed inside the office. Leads arrive and die waiting for estimates. Faster estimates beat more leads, and no move fixes a two-week desk.",
    title: "The two-week estimate",
    setup: "An owner's estimates take about two weeks to go out, because he writes them at night after full days on the tools. Prospects keep signing with whoever answered first. His conclusion: he needs more leads to make up for the ones he loses.",
    question: Q_CLEAN,
    options: [MOVE_NAME["asking"], MOVE_NAME["demonstration"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. The leads are arriving and dying on his desk. Doubling them doubles the funerals. A two-day estimate habit will outperform any move on this list until the desk is fixed, because speed is the leak everything else pours through.",
    source: V1, availableFrom: LAUNCH,
  },
  // ── Stage 3 · Trap-diagnosis · Hard ─────────────────────────────
  {
    id: "s3-h01", stage: 3, tier: "hard", move: "ads",
    title: "Two quarters of proof",
    setup: "For two straight quarters the record is documented: the list gets called every month, two partners send steady work, the asking rhythm never slips, and demonstrations close at a strong rate. A scaling budget sits ready, and both crews have open weeks next quarter.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["past-customers"], MOVE_NAME["partners"]],
    correct: 0,
    feedback: "Genuine, and rare: this is the one time Move 5 is the right first answer. The gate exists for this owner. Ads now buy volume for a pipeline that has proven it can treat people well at volume, and everyone who answers goes into the same system.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-h02", stage: 3, tier: "hard", move: null,
    realProblem: "Conversion. One conversation in ten becomes a job, and the first four moves have never been worked. Volume would amplify the waste, not cure it.",
    title: "All the leads you can handle",
    setup: "An ad agency offers an owner a year-long contract promising all the leads he can handle. His past customers have never been called. Nobody answers inquiries with anything but a price. About one conversation in ten becomes a job, and he wants to fix that ratio with volume.",
    question: Q_CLEAN,
    options: [MOVE_NAME["ads"], MOVE_NAME["partners"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. Volume is not his problem; conversion is. Ads poured into a business that never calls past customers and answers with a price just buy more people to disappoint. The first four moves come first. That is the whole point of the gate on Move 5.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-h03", stage: 3, tier: "hard", move: "demonstration",
    title: "Twelve locations, one question",
    setup: "A facilities director who oversees twelve locations is interviewing three contractors. She asks each of them the same single question and gives them five minutes on it: why you? The work itself is identical on paper across all three bids.",
    question: Q_CLEAN,
    options: [MOVE_NAME["demonstration"], MOVE_NAME["partners"], MOVE_NAME["collections"]],
    correct: 0,
    feedback: "Genuine Move 4 at the highest stakes. When the bids are identical, the answer is discernment: what she actually needs across twelve locations, the path to it, and the story of the same problem already solved. That is the demonstration, and it is the only thing in the room the other bids cannot match.",
    source: V1, availableFrom: LAUNCH,
  },
  {
    id: "s3-h04", stage: 3, tier: "hard", move: null,
    realProblem: "Capacity and crew care. The business is full. More demand now would cost the owner the team that does the work, and the quality complaints are the early warning.",
    title: "Booked solid, still hunting",
    setup: "A company is booked solid for five months. Both crews are running hot, and quality complaints have started to appear. The owner is asking how to get more leads now, for when it slows down, and wants to start this week.",
    question: Q_CLEAN,
    options: [MOVE_NAME["past-customers"], MOVE_NAME["asking"], TRAP_OPTION],
    correct: 2,
    feedback: "Wrong diagnosis. He is not short of leads; he is short of crew and rest, and the complaints are the early warning. A waitlist is a fine problem. Protect the team that does the work, and let the moves wait for the season they are actually needed.",
    source: V1, availableFrom: LAUNCH,
  },
];
