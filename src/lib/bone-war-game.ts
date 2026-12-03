// Bone War rules: a turn-based card battle between two players, kept as plain data so the same
// state can drive a game against the computer or be sent between two phones.
//
// Each player has 20 HP, a deck of up to 30 cards and a hand of up to 5. A turn has two actions:
//   play a card from the hand face down, into the front line (6 slots, the question line) or the
//     backline (3 slots, the player line; extinction cards only go in the front line);
//   move a backline card to the front line (never back);
//   challenge an opponent's front-line card: answer a question about it at its star level, made
//     easier by the attack of your backline. Right: the card is removed and its owner loses 2 HP.
//     Wrong: it stays, and trying again draws a new question;
//   strike with a backline card when the opponent's front line is empty: its attack wears down the
//     opponent's defence for the turn (their best backline defence) and the rest is damage. A
//     card can't strike on the turn it was played;
//   swim with a backline card (once per card): reveal that many of the opponent's face-down cards.
// Playing an extinction card makes the opponent answer its question at once. Wrong: every species
// they have in play that the extinction wiped out is removed. Right: the player who played it must
// answer a saving question, or lose their own.
// Answer time is 15 seconds, plus your backline's speed, minus the opponent's. At the end of a turn
// the player draws two cards (up to five in hand).

import { cardFor, type Card, extinctionHits } from '@/lib/bone-war';
import type { Difficulty } from '@/lib/quiz';

export const START_HP = 20;
// HP a player loses when the opponent knocks out one of their front-line cards with a right answer.
export const KNOCK_DAMAGE = 1;
// HP a challenger loses for a wrong answer.
export const MISS_DAMAGE = 1;
// Strikes can reach a player whose front line has this many cards or fewer.
export const STRIKE_GAP = 0;
// When a card attacks a faster card, its chance to miss for each point of speed between them.
export const MISS_PER_SPEED = 0.25;
export const missChance = (attacker: GCard, target: GCard) => Math.min(0.75, Math.max(0, stat(target, 'speed') - stat(attacker, 'speed')) * MISS_PER_SPEED);
export const FRONT = 6;
export const BACK = 3;
export const ACTIONS = 2;
export const BASE_SECONDS = 15;
export const MIN_SECONDS = 8;

// playedTurn: the turn number it was played on (it can't strike until a later turn).
export type GCard = { uid: string; key: string; stars: number; seen: boolean; swimUsed?: boolean; playedTurn?: number };
export type PlayerState = {
  name: string;
  hp: number;
  deck: GCard[];
  hand: GCard[];
  front: (GCard | null)[];
  back: (GCard | null)[];
  // Defence left to soak up strikes this turn.
  shield: number;
  // HP lost this turn (shown to both players as −x next to the health bar).
  hit?: number;
};
export type Pending = {
  // Who answers, about which card, why, and at what level and time limit.
  answerer: 0 | 1;
  card: GCard;
  purpose: 'challenge' | 'extinction' | 'saving';
  level: Difficulty;
  seconds: number;
  // For a challenge: the slot of the challenged card. For extinction and saving: the event.
  slot?: number;
  extinction?: string;
  // Who played the extinction card.
  player?: 0 | 1;
};
// What the last action did to cards on the board, for the board to animate (on both phones).
// side: whose card (or, for a strike, whose health). by: the attacking card's key.
export type Fx =
  // A card removed: it fades out, or (ambushed) disappears under a splash of water.
  | { t: 'gone'; side: 0 | 1; row: 'front' | 'back'; slot: number; card: GCard; how: 'fade' | 'ambush'; delay?: number }
  // A card revealed by a swimmer: splashed with water.
  | { t: 'splash'; side: 0 | 1; row: 'front' | 'back'; slot: number }
  // A backline card attacking a front-line card: it hits, the target holds, or the target dodges.
  | { t: 'weapon'; side: 0 | 1; slot: number; by: string; result: 'hit' | 'held' | 'miss' }
  // A strike at a player.
  | { t: 'strike'; side: 0 | 1; by: string };

export type GameState = {
  players: [PlayerState, PlayerState];
  turn: 0 | 1;
  actions: number;
  pending: Pending | null;
  winner: 0 | 1 | null;
  // True when the game is over (winner null means a draw).
  over: boolean;
  // Turns left once both decks have run out; then the higher HP wins.
  finalTurns: number | null;
  // Counts turns from 1.
  round: number;
  log: string[];
  seq: number;
  // The last action's effects (empty for most actions).
  fx?: Fx[];
};

export type Action =
  | { type: 'play'; hand: number; row: 'front' | 'back'; slot: number }
  | { type: 'advance'; from: number; to: number }
  | { type: 'challenge'; slot: number }
  | { type: 'strike'; slot: number }
  // A backline card attacks a card in the opponent's front line: it's knocked off if its defence is
  // lower than the attacker's attack.
  | { type: 'attack'; from: number; slot: number }
  | { type: 'swim'; slot: number }
  | { type: 'answer'; correct: boolean }
  | { type: 'end' }
  // Give up: the other player wins.
  | { type: 'forfeit' };

const shuffle = <T,>(xs: T[], rnd: () => number): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

export const cardOf = (g: GCard): Card | null => cardFor(g.key, g.stars);
// Extinction cards, including the Humans card.
export const isExtinctionCard = (g: GCard) => cardOf(g)?.kind === 'extinction';
const stat = (g: GCard | null, k: 'attack' | 'defence' | 'speed' | 'swim') => {
  const c = g ? cardOf(g) : null;
  return c && c.kind === 'species' ? c.stats[k] : 0;
};
export const backTotal = (p: PlayerState, k: 'attack' | 'defence' | 'speed' | 'swim') => p.back.reduce((n, g) => n + stat(g, k), 0);
export const backMax = (p: PlayerState, k: 'attack' | 'defence' | 'speed' | 'swim') => Math.max(0, ...p.back.map((g) => stat(g, k)));

// A player's cards; `opening`: a card dealt into their starting hand whatever the shuffle (a
// champion's signature card, the first card they play).
type DeckSpec = { name: string; cards: { key: string; stars: number }[]; opening?: { key: string; stars: number } };

export function newGame(decks: [DeckSpec, DeckSpec], rnd: () => number = Math.random): GameState {
  const players = decks.map((d, pi) => {
    const deck = shuffle(
      d.cards.map((c, i) => ({ uid: `${pi}-${i}`, key: c.key, stars: c.stars, seen: false })),
      rnd,
    );
    const first: GCard[] = d.opening ? [{ uid: `${pi}-o`, key: d.opening.key, stars: d.opening.stars, seen: false }] : [];
    const dealt = 5 - first.length;
    return { name: d.name, hp: START_HP, deck: deck.slice(dealt), hand: [...first, ...deck.slice(0, dealt)], front: Array(FRONT).fill(null), back: Array(BACK).fill(null), shield: 0 };
  }) as [PlayerState, PlayerState];
  const turn = rnd() < 0.5 ? 0 : 1;
  const state: GameState = { players, turn, actions: ACTIONS, pending: null, winner: null, over: false, finalTurns: null, round: 1, log: [], seq: 0 };
  startTurn(state);
  return state;
}

function startTurn(s: GameState) {
  const opp = s.players[1 - s.turn]!;
  // The defender's best backline defence is fresh for each of the attacker's turns.
  opp.shield = backMax(opp, 'defence');
  // The −x from the last round stays up until this player is attacked again.
  opp.hit = 0;
  s.actions = ACTIONS;
}

// Seconds a player gets to answer: 15, plus their backline's speed, minus the opponent's.
export const secondsFor = (s: GameState, answerer: 0 | 1) =>
  Math.max(MIN_SECONDS, BASE_SECONDS + backTotal(s.players[answerer]!, 'speed') - backTotal(s.players[1 - answerer]!, 'speed'));

// The level of a question about a card for an answerer: its stars, made easier by the answerer's
// strongest backline attack, and one level easier for a card that has been seen.
export const levelFor = (s: GameState, answerer: 0 | 1, card: GCard) =>
  Math.max(1, Math.min(5, card.stars - backMax(s.players[answerer]!, 'attack') - (card.seen ? 1 : 0))) as Difficulty;

const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s));
const nameOf = (g: GCard) => {
  const c = cardOf(g);
  return c ? (c.kind === 'species' ? c.species.common || c.species.name : c.event.name) : g.key;
};

// What a player may do now.
export function legal(s: GameState, who: 0 | 1, a: Action): boolean {
  if (s.over) return false;
  if (a.type === 'forfeit') return true;
  if (a.type === 'answer') return !!s.pending && s.pending.answerer === who;
  if (s.pending || s.turn !== who) return false;
  if (a.type === 'end') return true;
  if (s.actions <= 0) return false;
  const me = s.players[who]!;
  const opp = s.players[1 - who]!;
  switch (a.type) {
    case 'play': {
      const g = me.hand[a.hand];
      if (!g) return false;
      const isExtinction = isExtinctionCard(g);
      if (a.row === 'back' && isExtinction) return false;
      const row = a.row === 'front' ? me.front : me.back;
      return a.slot >= 0 && a.slot < row.length && !row[a.slot];
    }
    case 'advance':
      return !!me.back[a.from] && !me.front[a.to] && a.to >= 0 && a.to < FRONT;
    case 'challenge':
      return !!opp.front[a.slot];
    case 'strike':
      return !!me.back[a.slot] && me.back[a.slot]!.playedTurn !== s.round && opp.front.filter(Boolean).length <= STRIKE_GAP && stat(me.back[a.slot]!, 'attack') > 0;
    case 'attack':
      return !!me.back[a.from] && me.back[a.from]!.playedTurn !== s.round && !!opp.front[a.slot] && stat(me.back[a.from]!, 'attack') > 0;
    case 'swim': {
      const g = me.back[a.slot];
      return !!g && !g.swimUsed && stat(g, 'swim') > 0 && [...opp.front, ...opp.back].some((x) => x && !x.seen);
    }
  }
}

// Applies an action, returning the new state (or the same one if it isn't allowed).
export function apply(s0: GameState, who: 0 | 1, a: Action, rnd: () => number = Math.random): GameState {
  if (!legal(s0, who, a)) return s0;
  const s = clone(s0);
  s.seq++;
  s.fx = [];
  const fx = (f: Fx) => s.fx!.push(f);
  const me = s.players[who]!;
  const opp = s.players[(1 - who) as 0 | 1]!;
  const other = (1 - who) as 0 | 1;
  const log = (m: string) => s.log.push(m);

  if (a.type === 'forfeit') {
    s.pending = null;
    s.over = true;
    s.winner = other;
    log(`${me.name} forfeited.`);
    return s;
  }

  if (a.type === 'end') {
    // Draw two, up to five in hand; then the other player's turn.
    for (let i = 0; i < 2 && me.hand.length < 5 && me.deck.length; i++) me.hand.push(me.deck.shift()!);
    s.turn = other;
    s.round++;
    startTurn(s);
    // Once both decks are empty, six more turns; then the higher HP wins.
    if (s.finalTurns === null && s.players.every((p) => !p.deck.length)) {
      s.finalTurns = 6;
      log('Both decks are empty: six turns left.');
    } else if (s.finalTurns !== null && --s.finalTurns <= 0) {
      const [a0, a1] = s.players.map((p) => p.hp);
      s.over = true;
      s.winner = a0! > a1! ? 0 : a1! > a0! ? 1 : null;
      log(s.winner === null ? 'Time is up: a draw.' : `Time is up: ${s.players[s.winner]!.name} wins on HP.`);
    }
    log(`${me.name} ended their turn.`);
    checkStuck(s);
    return s;
  }

  if (a.type === 'answer') {
    const p = s.pending!;
    s.pending = null;
    const answerer = s.players[p.answerer]!;
    if (p.purpose === 'challenge') {
      const owner = s.players[(1 - p.answerer) as 0 | 1]!;
      if (a.correct) {
        const gone = owner.front[p.slot!];
        if (gone) fx({ t: 'gone', side: (1 - p.answerer) as 0 | 1, row: 'front', slot: p.slot!, card: gone, how: 'fade' });
        owner.front[p.slot!] = null;
        owner.hp = Math.max(0, owner.hp - KNOCK_DAMAGE);
        owner.hit = (owner.hit ?? 0) + KNOCK_DAMAGE;
        log(`${answerer.name} answered right, knocked out ${nameOf(p.card)} and took ${KNOCK_DAMAGE} HP.`);
        if (owner.hp <= 0) {
          s.winner = p.answerer;
          s.over = true;
          return s;
        }
      } else {
        const g = owner.front[p.slot!];
        if (g) g.seen = true;
        answerer.hp = Math.max(0, answerer.hp - MISS_DAMAGE);
        answerer.hit = (answerer.hit ?? 0) + MISS_DAMAGE;
        log(`${answerer.name} got it wrong, lost ${MISS_DAMAGE} HP, and ${nameOf(p.card)} stays.`);
        if (answerer.hp <= 0) {
          s.winner = (1 - p.answerer) as 0 | 1;
          s.over = true;
          return s;
        }
      }
    } else if (p.purpose === 'extinction') {
      if (!a.correct) {
        const lost = wipe(answerer, p.extinction!, (row, slot, card) => fx({ t: 'gone', side: p.answerer, row, slot, card, how: 'fade' }));
        log(`${answerer.name} got it wrong: the ${nameOf(p.card)} wiped out ${lost} of their animals.`);
      } else {
        // The player who played it must now save themselves.
        const player = p.player!;
        s.pending = { ...p, answerer: player, purpose: 'saving', seconds: secondsFor(s, player), level: levelFor(s, player, p.card) };
        log(`${answerer.name} survived the ${nameOf(p.card)}. Now ${s.players[player]!.name} must answer to escape it.`);
      }
    } else if (p.purpose === 'saving') {
      if (!a.correct) {
        const lost = wipe(answerer, p.extinction!, (row, slot, card) => fx({ t: 'gone', side: p.answerer, row, slot, card, how: 'fade' }));
        log(`It blew back: ${answerer.name} lost ${lost} of their own animals.`);
      } else log(`${answerer.name} escaped the extinction.`);
    }
    checkStuck(s);
    return s;
  }

  s.actions--;
  switch (a.type) {
    case 'play': {
      const g = me.hand.splice(a.hand, 1)[0]!;
      if (isExtinctionCard(g)) {
        // Extinction cards strike at once: the opponent must answer.
        const extinction = cardOf(g)!.id;
        s.pending = { answerer: other, card: g, purpose: 'extinction', level: levelFor(s, other, g), seconds: secondsFor(s, other), extinction, player: who };
        log(`${me.name} played the ${nameOf(g)}!`);
      } else {
        g.playedTurn = s.round;
        (a.row === 'front' ? me.front : me.back)[a.slot] = g;
        log(`${me.name} played a card face down in the ${a.row === 'front' ? 'front line' : 'backline'}.`);
      }
      break;
    }
    case 'advance':
      me.front[a.to] = me.back[a.from]!;
      me.back[a.from] = null;
      log(`${me.name} moved a card up to the front line.`);
      break;
    case 'challenge': {
      const g = opp.front[a.slot]!;
      s.pending = { answerer: who, card: g, purpose: 'challenge', slot: a.slot, level: levelFor(s, who, g), seconds: secondsFor(s, who) };
      break;
    }
    case 'strike': {
      const g = me.back[a.slot]!;
      g.seen = true;
      const power = stat(g, 'attack');
      const blocked = Math.min(opp.shield, power);
      opp.shield -= blocked;
      const damage = power - blocked;
      opp.hp = Math.max(0, opp.hp - damage);
      opp.hit = (opp.hit ?? 0) + damage;
      fx({ t: 'strike', side: other, by: g.key });
      // How much the defence soaked up isn't said.
      log(damage ? `${nameOf(g)} struck ${opp.name} for ${damage} damage.` : `${nameOf(g)} struck, but ${opp.name}'s defence held.`);
      if (opp.hp <= 0) {
        s.winner = who;
        s.over = true;
      }
      break;
    }
    case 'attack': {
      const g = me.back[a.from]!;
      const target = opp.front[a.slot]!;
      g.seen = true;
      target.seen = true;
      if (rnd() < missChance(g, target)) {
        fx({ t: 'weapon', side: other, slot: a.slot, by: g.key, result: 'miss' });
        log(`${nameOf(g)} attacked ${nameOf(target)}, but it was too fast and got away.`);
      } else if (stat(g, 'attack') > stat(target, 'defence')) {
        opp.front[a.slot] = null;
        fx({ t: 'weapon', side: other, slot: a.slot, by: g.key, result: 'hit' });
        fx({ t: 'gone', side: other, row: 'front', slot: a.slot, card: target, how: 'fade', delay: 550 });
        log(`${nameOf(g)} attacked ${nameOf(target)} and knocked it off the front line.`);
      } else {
        fx({ t: 'weapon', side: other, slot: a.slot, by: g.key, result: 'held' });
        log(`${nameOf(g)} attacked ${nameOf(target)}, but it held its ground.`);
      }
      break;
    }
    case 'swim': {
      const g = me.back[a.slot]!;
      g.swimUsed = true;
      const hidden = [...opp.front, ...opp.back].filter((x): x is GCard => !!x && !x.seen);
      const n = stat(g, 'swim');
      const revealed = shuffle(hidden, rnd).slice(0, n);
      for (const x of revealed) x.seen = true;
      log(`${nameOf(g)} swam out and revealed ${revealed.length} of ${opp.name}'s cards.`);
      // An ambush from the water: it knocks off the toughest revealed front-line card whose defence
      // is lower than its attack. Speed doesn't help the target dodge.
      const prey = opp.front
        .map((x, i) => ({ x, i }))
        .filter((t) => t.x && revealed.includes(t.x) && stat(t.x, 'defence') < stat(g, 'attack'))
        .sort((p, q) => q.x!.stars - p.x!.stars)[0];
      // Every revealed card is splashed; the ambushed one disappears under the water.
      opp.front.forEach((x, i) => {
        if (x && revealed.includes(x) && i !== prey?.i) fx({ t: 'splash', side: other, row: 'front', slot: i });
      });
      opp.back.forEach((x, i) => {
        if (x && revealed.includes(x)) fx({ t: 'splash', side: other, row: 'back', slot: i });
      });
      if (prey) {
        fx({ t: 'gone', side: other, row: 'front', slot: prey.i, card: prey.x!, how: 'ambush' });
        opp.front[prey.i] = null;
        log(`${nameOf(g)} ambushed ${nameOf(prey.x!)} and knocked it off the front line.`);
      }
      break;
    }
  }
  checkStuck(s);
  return s;
}

// Removes every species a player has in play that the extinction wiped out; returns how many.
function wipe(p: PlayerState, extinction: string, removed?: (row: 'front' | 'back', slot: number, card: GCard) => void): number {
  let n = 0;
  for (const row of [p.front, p.back]) {
    row.forEach((g, i) => {
      const c = g ? cardOf(g) : null;
      if (c && c.kind === 'species' && extinctionHits(extinction, c.extinction)) {
        removed?.(row === p.front ? 'front' : 'back', i, g!);
        row[i] = null;
        n++;
      }
    });
  }
  return n;
}

// A player with nothing left at all (no cards anywhere) loses.
function checkStuck(s: GameState) {
  if (s.over || s.pending) return;
  s.players.forEach((p, i) => {
    const empty = !p.deck.length && !p.hand.length && p.front.every((x) => !x) && p.back.every((x) => !x);
    if (empty && !s.over) {
      s.winner = (1 - i) as 0 | 1;
      s.over = true;
    }
  });
}

// ---------------------------------------------------------------------------------------------
// The computer opponent

// How often the computer answers right at each level.
const AI_RIGHT = [0.9, 0.78, 0.65, 0.5, 0.38];
export const aiAnswers = (level: Difficulty, rnd: () => number = Math.random) => rnd() < AI_RIGHT[level - 1]!;

// The computer's next move on its turn. It plays like a careful swimmer: guard the front, build a
// backline of swimmers and fighters, swim to reveal and ambush, knock off the cards it can't
// answer, and only take on questions that look easy enough.
export function aiMove(s: GameState, who: 0 | 1, rnd: () => number = Math.random): Action {
  const me = s.players[who]!;
  const opp = s.players[1 - who]!;
  const ok = (a: Action) => legal(s, who, a);
  if (s.actions <= 0) return { type: 'end' };
  // Finish them: strike with the strongest backline card when their front line is empty.
  const strikers = me.back.map((g, i) => ({ g, i })).filter((x) => x.g && ok({ type: 'strike', slot: x.i }));
  if (strikers.length) return { type: 'strike', slot: strikers.sort((a, b) => stat(b.g, 'attack') - stat(a.g, 'attack'))[0]!.i };
  const species = me.hand.map((g, i) => ({ g, i })).filter((x) => !isExtinctionCard(x.g));
  const frontFree = me.front.findIndex((x) => !x);
  const backFree = me.back.findIndex((x) => !x);
  const frontCount = me.front.filter(Boolean).length;
  const best = (f: (g: GCard) => number) => [...species].sort((a, b) => f(b.g) - f(a.g))[0]!.i;
  const guardScore = (g: GCard) => stat(g, 'defence') * 2 + g.stars * 0.3;
  const backScore = (g: GCard) => stat(g, 'swim') + stat(g, 'attack') + stat(g, 'speed') * 0.3;
  // Play an extinction card when the opponent has animals it would wipe out.
  const ext = me.hand.findIndex((g) => isExtinctionCard(g) && countVictims(opp, cardOf(g)!.id) >= 2);
  if (ext >= 0 && frontFree >= 0 && rnd() < 0.8) return { type: 'play', hand: ext, row: 'front', slot: frontFree };
  // Guard first, then fill the backline.
  if (species.length && frontFree >= 0 && frontCount < 2) return { type: 'play', hand: best(guardScore), row: 'front', slot: frontFree };
  if (species.length && backFree >= 0) return { type: 'play', hand: best(backScore), row: 'back', slot: backFree };
  const targets = opp.front.map((g, i) => ({ g, i })).filter((x): x is { g: GCard; i: number } => !!x.g);
  // Swim out to reveal (and maybe ambush) their face-down front line.
  const swimmer = me.back.findIndex((g, i) => g && ok({ type: 'swim', slot: i }));
  if (swimmer >= 0 && targets.some((x) => !x.g.seen)) return { type: 'swim', slot: swimmer };
  const level = (g: GCard) => levelFor(s, who, g);
  // Knock off a seen card that would be a hard question, if a backline card can beat it.
  const fighters = me.back.map((g, i) => ({ g, i })).filter((x): x is { g: GCard; i: number } => !!x.g && x.g.playedTurn !== s.round && stat(x.g, 'attack') > 0);
  const fight = (t: { g: GCard }) => fighters.find((f) => stat(f.g, 'attack') > stat(t.g, 'defence') && missChance(f.g, t.g) <= 0.25);
  for (const t of targets.filter((x) => x.g.seen && level(x.g) >= 3)) {
    const f = fight(t);
    if (f) return { type: 'attack', from: f.i, slot: t.i };
  }
  // Answer what looks easy enough (a seen card one level harder).
  const easy = targets.filter((x) => level(x.g) <= (x.g.seen ? 3 : 2)).sort((a, b) => level(a.g) - level(b.g));
  if (easy.length) return { type: 'challenge', slot: easy[0]!.i };
  for (const t of targets.filter((x) => x.g.seen)) {
    const f = fight(t);
    if (f) return { type: 'attack', from: f.i, slot: t.i };
  }
  if (species.length && frontFree >= 0 && frontCount < 3) return { type: 'play', hand: best(guardScore), row: 'front', slot: frontFree };
  // Move a swimmer that has used its swim up to the front, to make room for a fresh one.
  const spent = me.back.findIndex((g) => g?.swimUsed);
  if (spent >= 0 && frontFree >= 0 && species.some((x) => stat(x.g, 'swim') > 0)) return { type: 'advance', from: spent, to: frontFree };
  if (targets.length) return { type: 'challenge', slot: targets.sort((a, b) => level(a.g) - level(b.g))[0]!.i };
  if (species.length && frontFree >= 0) return { type: 'play', hand: best(guardScore), row: 'front', slot: frontFree };
  return { type: 'end' };
}

const countVictims = (p: PlayerState, extinction: string) =>
  [...p.front, ...p.back].filter((g) => {
    const c = g ? cardOf(g) : null;
    return c && c.kind === 'species' && extinctionHits(extinction, c.extinction);
  }).length;

// A deck for the computer: random cards from all of Animal Almanac, around the player's level.
export function aiDeck(size: number, stars: number, keys: string[], rnd: () => number = Math.random): { key: string; stars: number }[] {
  return shuffle(keys, rnd)
    .slice(0, size)
    .map((key) => ({ key, stars: Math.max(1, Math.min(5, Math.round(stars + (rnd() - 0.5) * 2))) }));
}
