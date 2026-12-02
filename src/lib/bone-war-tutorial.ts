// The Bone War tutorial: a short scripted game against a practice opponent that can't win. Each
// step shows a message the player dismisses, then (for most steps) points at what to tap. The
// opponent makes scripted mistakes along the way to show the rules, such as attacking a card whose
// defence is too high for it.
//
// The player plays with loadout 1, or their current deck, or a random loadout if they have neither.
// The first hand is arranged so every lesson has a card to use: a guard with good defence for the
// front line, a fighter and a swimmer for the backline. Missing ones are lent from the whole app.

import { SPECIES } from '@/data/life';
import { cardFor, deckCards } from '@/lib/bone-war';
import { type Action, cardOf, FRONT, type GameState, type GCard, levelFor, newGame } from '@/lib/bone-war-game';
import { statsOf, type Stats } from '@/lib/cards';
import { imageOf } from '@/lib/images';
import type { Profile } from '@/lib/profile';

export const ME = 0 as const;
export const BOT = 1 as const;
// The practice opponent's HP: low, so the game ends soon after the lessons.
export const BOT_HP = 8;

// Where the tutorial points: a card slot ("hand-0", "front-2", "oppFront-1", "back-0", "oppBack-0")
// or part of the board: your backline stats, either health bar, the turn line, or End turn.
export type GuideTarget = string;

export type TutorialCtx = { s: GameState; roles: Roles; turn: number };
export type Step = {
  // The message (several short paragraphs are fine).
  text: (c: TutorialCtx) => string;
  // Arrows shown with the message.
  arrows?: (c: TutorialCtx) => GuideTarget[];
  // What the player must do after closing the message (pinged on the board).
  expect?: (c: TutorialCtx) => Action | null;
  // Skipped when this is true (e.g. a lesson that no longer fits the board).
  skip?: (c: TutorialCtx) => boolean;
  // Waits for the player's turn (after the opponent's) before showing.
  mine?: boolean;
  // Where the message sits, to keep it clear of what it points at.
  at?: 'top' | 'bottom';
};

// The cards each lesson uses, by uid.
export type Roles = { guard: string; fighter: string; swimmer: string; attacker: string };

const ok = (id: string) => !!imageOf(id);
const stats = (key: string): Stats => statsOf(key.split(':')[1]!);
const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

// Animals with pictures, for lending and for the opponent.
function pool(): string[] {
  return SPECIES.filter((s) => s.status === 'full' && s.id !== 'homo-sapiens' && ok(s.id)).map((s) => `species:${s.id}`);
}

// The player's tutorial deck: loadout 1, the current deck, or a random one.
export function tutorialDeck(profile: Profile): { key: string; stars: number }[] {
  const first = profile.loadouts?.[0];
  if (first?.deck.length) {
    const cards = first.deck.flatMap((k) => (profile.cards[k] ? [cardFor(k, profile.cards[k]!)] : [])).filter((c) => !!c);
    if (cards.length) return cards.map((c) => ({ key: c!.key, stars: c!.stars }));
  }
  const deck = deckCards(profile);
  if (deck.length) return deck.map((c) => ({ key: c.key, stars: c.stars }));
  return shuffle(pool())
    .slice(0, 20)
    .map((key) => ({ key, stars: 1 + Math.floor(Math.random() * 3) }));
}

// A new tutorial game: the arranged first hand, the opponent's board, and the player to start.
export function tutorialGame(profile: Profile, name: string, botName: string): { s: GameState; roles: Roles } {
  const all = pool();
  const mine = tutorialDeck(profile).filter((c) => c.key.startsWith('species:'));
  const used = new Set<string>();
  // The best card for a role from the deck, or one lent from the app.
  const pick = (score: (s: Stats) => number, need: (s: Stats) => boolean) => {
    const from = (list: { key: string; stars: number }[]) =>
      list
        .filter((c) => !used.has(c.key) && need(stats(c.key)))
        .sort((a, b) => score(stats(b.key)) - score(stats(a.key)))[0];
    const c = from(mine) ?? from(shuffle(all).slice(0, 400).map((key) => ({ key, stars: 2 })))!;
    used.add(c.key);
    return c;
  };
  const guard = pick((s) => s.defence * 3 - s.swim, (s) => s.defence >= 2);
  const fighter = pick((s) => s.attack * 3 - s.swim, (s) => s.attack >= 2);
  const swimmer = pick((s) => s.swim * 2 + s.attack, (s) => s.swim >= 1 && s.attack >= 1);
  const rest = shuffle(mine.filter((c) => !used.has(c.key)));
  const inDeck = new Set(mine.map((c) => c.key));
  const fill = shuffle(all.filter((k) => !used.has(k) && !inDeck.has(k))).slice(0, 12).map((key) => ({ key, stars: 2 }));
  const extra = [...rest, ...fill].slice(0, 14);
  const hand = [guard, fighter, swimmer, ...extra.slice(0, 2)];

  // The opponent: one-star animals with no defence or speed, so they're easy to answer and knock
  // off (and can't dodge); its attacker's attack is no higher than the guard's defence, so its
  // attack fails.
  const guardDefence = stats(guard.key).defence;
  const soft = shuffle(all.filter((k) => !used.has(k))).filter((k) => {
    const s = stats(k);
    return s.defence === 0 && s.speed === 0;
  });
  const attacker = soft.find((k) => stats(k).attack === Math.min(2, guardDefence)) ?? soft.find((k) => stats(k).attack >= 1 && stats(k).attack <= guardDefence)!;
  const fodder = soft.filter((k) => k !== attacker);
  const bot = [fodder[0]!, attacker, fodder[1]!, fodder[2]!, ...fodder.slice(3, 16)].map((key) => ({ key, stars: 1 }));

  const s = newGame([
    { name, cards: [...hand, ...extra.slice(2)] },
    { name: botName, cards: bot },
  ]);
  // Arrange it: the player's hand in order, the opponent with one card already in its front line.
  const byKey = (p: 0 | 1, key: string) => {
    const pl = s.players[p];
    const all2 = [...pl.hand, ...pl.deck];
    return all2.find((g) => g.key === key)!;
  };
  const meCards = [...s.players[ME].hand, ...s.players[ME].deck];
  const handCards = hand.map((c) => byKey(ME, c.key));
  s.players[ME].hand = handCards;
  s.players[ME].deck = meCards.filter((g) => !handCards.includes(g));
  const botCards = bot.map((c) => byKey(BOT, c.key));
  s.players[BOT].front = Array(FRONT).fill(null);
  s.players[BOT].front[0] = botCards[0]!;
  s.players[BOT].hand = botCards.slice(1, 5);
  s.players[BOT].deck = botCards.slice(5);
  s.players[BOT].hp = BOT_HP;
  s.turn = ME;
  s.actions = 2;
  s.players[BOT].shield = 0;
  return { s, roles: { guard: handCards[0]!.uid, fighter: handCards[1]!.uid, swimmer: handCards[2]!.uid, attacker: botCards[1]!.uid } };
}

// ---- Helpers for the script ----

const find = (s: GameState, uid: string) => {
  for (const p of [ME, BOT] as const)
    for (const row of ['hand', 'front', 'back'] as const) {
      const i = s.players[p][row].findIndex((g) => g?.uid === uid);
      if (i >= 0) return { p, row, i, g: s.players[p][row][i]! };
    }
  return null;
};
const where = (s: GameState, uid: string): GuideTarget => {
  const f = find(s, uid);
  if (!f) return '';
  return f.p === ME ? `${f.row}-${f.i}` : `opp${f.row[0]!.toUpperCase()}${f.row.slice(1)}-${f.i}`;
};
const nameOf = (g: GCard | undefined) => {
  const c = g ? cardOf(g) : null;
  return c ? (c.kind === 'species' ? c.species.common || c.species.name : c.event.name) : '';
};
const st = (s: GameState, uid: string) => {
  const g = find(s, uid)?.g;
  const c = g ? cardOf(g) : null;
  return c?.kind === 'species' ? c.stats : { attack: 0, defence: 0, speed: 0, swim: 0 };
};
const freeFront = (s: GameState) => s.players[ME].front.findIndex((x) => !x);
const freeBack = (s: GameState) => s.players[ME].back.findIndex((x) => !x);
const play = (s: GameState, uid: string, row: 'front' | 'back'): Action | null => {
  const f = find(s, uid);
  const slot = row === 'front' ? freeFront(s) : freeBack(s);
  return f && f.row === 'hand' && slot >= 0 ? { type: 'play', hand: f.i, row, slot } : null;
};
const oppFront = (s: GameState) => s.players[BOT].front.map((g, i) => ({ g, i })).filter((x): x is { g: GCard; i: number } => !!x.g);

// ---- The script ----

export const STEPS: Step[] = [
  {
    text: () =>
      'Welcome to Bone War!\n\nYou and your opponent each have health. Bring theirs to 0 to win. Yours is at the bottom, theirs at the top.\n\nIn this practice game you can’t lose, so take your time.',
    arrows: () => ['hp', 'oppHp'],
    at: 'bottom',
  },
  {
    text: () => 'You get two actions each turn. This line shows how many you have left.\n\nPlaying a card, moving one, challenging, attacking, swimming and striking each use one action.',
    arrows: () => ['turn'],
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `These are your cards. The stars along the top of each card are its rank, 1 to 5: how hard its questions are.\n\nYour front line, the question line, guards you. Your opponent has to answer a question about a front-line card to knock it out.\n\nPlay ${nameOf(find(s, roles.guard)?.g)} in your front line: tap it, then tap where it should go.`,
    arrows: ({ s, roles }) => [where(s, roles.guard)],
    expect: ({ s, roles }) => play(s, roles.guard, 'front'),
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `You can see your own cards, but this one is face down to your opponent. The crocodile eye in its corner is closed: they haven’t seen it, so they don’t know what it is.\n\nIts 🛡️ defence of ${st(s, roles.guard).defence} protects it from attacks.`,
    arrows: ({ s, roles }) => [where(s, roles.guard)],
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `Your backline, the player line, has room for three cards. Their stats power you up rather than guarding you.\n\nPlay ${nameOf(find(s, roles.fighter)?.g)} in your backline.`,
    arrows: ({ s, roles }) => [where(s, roles.fighter)],
    expect: ({ s, roles }) => play(s, roles.fighter, 'back'),
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `Your stats changed. ⚔️ is now ${st(s, roles.fighter).attack}.\n\n⚔️ Attack makes the questions about your opponent’s cards easier, and lets this card attack and strike.\n🛡️ Defence blocks strikes at you.\n⚡ Speed gives you more time to answer.\n🌊 Swim reveals hidden cards.`,
    arrows: () => ['stats'],
    at: 'top',
  },
  {
    text: () => 'That’s both of your actions used. Tap End turn. You draw two cards at the end of each turn.',
    expect: () => ({ type: 'end' }),
    arrows: () => ['end'],
    at: 'top',
  },
  {
    mine: true,
    text: () => 'Your opponent played a card in their backline and another face down in their front line.\n\nNow it’s your turn again.',
    arrows: ({ s }) => [...s.players[BOT].back.flatMap((g, i) => (g ? [`oppBack-${i}`] : [])), ...oppFront(s).map((x) => `oppFront-${x.i}`)],
    at: 'bottom',
  },
  {
    text: ({ s }) => {
      const t = oppFront(s)[0]!;
      return `Challenge one of their front-line cards: answer a question about it. Get it right and it’s knocked out, and they lose 1 HP. Get it wrong and you lose 1 HP.\n\nThe question’s level starts at the card’s stars. Your best ⚔️ attack takes levels off, and so does having seen the card before. This one will be level ${levelFor(s, ME, t.g)}.\n\nTap their card, then Challenge.`;
    },
    arrows: ({ s }) => [`oppFront-${oppFront(s)[0]!.i}`],
    expect: ({ s }) => ({ type: 'challenge', slot: oppFront(s)[0]!.i }),
    at: 'bottom',
  },
  {
    text: ({ s }) =>
      s.players[BOT].hp < BOT_HP
        ? 'Right! The card was knocked out and your opponent lost 1 HP.'
        : 'Not this time: you lost 1 HP and their card stays. But now it has been seen, so its next question will be a level easier.',
    arrows: () => ['oppHp'],
    at: 'bottom',
  },
  {
    text: ({ s, roles }) =>
      `Some animals can swim. ${nameOf(find(s, roles.swimmer)?.g)} has 🌊 swim ${st(s, roles.swimmer).swim}.\n\nPlay it in your backline. You’ll use its swim next turn.`,
    arrows: ({ s, roles }) => [where(s, roles.swimmer)],
    expect: ({ s, roles }) => play(s, roles.swimmer, 'back'),
    at: 'top',
  },
  {
    text: () => 'Your actions are used up. End your turn.',
    expect: () => ({ type: 'end' }),
    arrows: () => ['end'],
    at: 'top',
  },
  {
    mine: true,
    text: ({ s, roles }) => {
      const a = find(s, roles.attacker)?.g;
      return `Their ${nameOf(a)}, with ⚔️ attack ${st(s, roles.attacker).attack}, attacked your ${nameOf(find(s, roles.guard)?.g)}, with 🛡️ defence ${st(s, roles.guard).defence}.\n\nAn attack only knocks a card off if its attack is higher than the card’s defence, so yours held. That was a mistake!\n\nAttacking also revealed their card: now you can see it.`;
    },
    arrows: ({ s, roles }) => [where(s, roles.attacker), where(s, roles.guard)],
    at: 'bottom',
  },
  {
    text: ({ s, roles }) =>
      `Then they challenged your ${nameOf(find(s, roles.guard)?.g)} and got the question wrong, so they lost 1 HP.\n\nYour card stays, but its crocodile eye is open now: they have seen it, so its next question will be easier for them.`,
    arrows: ({ s, roles }) => [where(s, roles.guard), 'oppHp'],
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `Time to swim. ${nameOf(find(s, roles.swimmer)?.g)} will reveal ${st(s, roles.swimmer).swim} of their face-down cards. Then it ambushes the toughest revealed front-line card whose defence is lower than its ⚔️ attack, knocking it off. Nothing can dodge an ambush.\n\nEach card can swim once. Tap it, then Swim.`,
    arrows: ({ s, roles }) => [where(s, roles.swimmer)],
    expect: ({ s, roles }) => {
      const f = find(s, roles.swimmer);
      return f && f.row === 'back' ? { type: 'swim', slot: f.i } : null;
    },
    skip: ({ s, roles }) => {
      const f = find(s, roles.swimmer);
      return !f || f.row !== 'back' || ![...s.players[BOT].front, ...s.players[BOT].back].some((g) => g && !g.seen);
    },
    at: 'top',
  },
  {
    text: ({ s, roles }) =>
      `Its swim is used up, and your backline only has three places. Move ${nameOf(find(s, roles.swimmer)?.g)} up to the front line to make room for another card. Cards can move forward, but never back.`,
    arrows: ({ s, roles }) => [where(s, roles.swimmer)],
    expect: ({ s, roles }) => {
      const f = find(s, roles.swimmer);
      const to = freeFront(s);
      return f && f.row === 'back' && to >= 0 ? { type: 'advance', from: f.i, to } : null;
    },
    at: 'top',
  },
  {
    text: () => 'End your turn.',
    expect: () => ({ type: 'end' }),
    arrows: () => ['end'],
    at: 'top',
  },
  {
    mine: true,
    text: ({ s, roles }) => {
      const t = oppFront(s)[0]!;
      return `Their front line still has a card. Attack it with ${nameOf(find(s, roles.fighter)?.g)}: your ⚔️ ${st(s, roles.fighter).attack} beats its 🛡️ ${(cardOf(t.g) as { stats?: Stats })?.stats?.defence ?? 0}, so it will be knocked off. No question needed!\n\n(A faster card can sometimes dodge an attack.)\n\nTap their card, then Attack.`;
    },
    arrows: ({ s }) => [`oppFront-${oppFront(s)[0]!.i}`],
    expect: ({ s, roles }) => {
      const f = find(s, roles.fighter);
      return f && f.row === 'back' ? { type: 'attack', from: f.i, slot: oppFront(s)[0]!.i } : null;
    },
    skip: ({ s }) => oppFront(s).length === 0,
    at: 'bottom',
  },
  {
    mine: true,
    text: ({ s }) => `There’s still one left. Challenge it: answer its question (level ${levelFor(s, ME, oppFront(s)[0]!.g)}).`,
    arrows: ({ s }) => [`oppFront-${oppFront(s)[0]!.i}`],
    expect: ({ s }) => ({ type: 'challenge', slot: oppFront(s)[0]!.i }),
    skip: ({ s }) => oppFront(s).length === 0 || s.actions <= 0,
    at: 'bottom',
  },
  {
    mine: true,
    text: ({ s, roles }) =>
      `Their front line is empty, so you can strike them directly. ${nameOf(find(s, roles.fighter)?.g)} hits for its ⚔️ attack; their best backline 🛡️ defence soaks up some of it each turn, and the rest comes off their HP.\n\nTap it, then Strike.`,
    arrows: () => ['oppHp'],
    expect: ({ s, roles }) => {
      const f = find(s, roles.fighter);
      return f && f.row === 'back' ? { type: 'strike', slot: f.i } : null;
    },
    skip: ({ s, roles }) => oppFront(s).length > 0 || s.actions <= 0 || find(s, roles.fighter)?.row !== 'back',
    at: 'bottom',
  },
  {
    text: ({ s }) =>
      oppFront(s).length > 0
        ? 'When their front line is empty, tap a backline card and Strike: it hits their health directly for its ⚔️ attack, less their best backline 🛡️ defence.'
        : 'Strikes hit their health directly. Their best backline 🛡️ defence blocks some of the damage each turn.',
    arrows: () => ['oppHp'],
    at: 'bottom',
  },
  {
    text: () =>
      'Two more things to know.\n\nExtinction cards go in the front line. When one is played, the other player must answer at once: get it wrong and they lose every animal in play that died in that extinction.\n\nWhen both decks run out there are six more turns, then the player with more HP wins.',
    at: 'top',
  },
  {
    text: () => 'That’s the basics! Finish off your opponent on your own. Tap any card to see what it can do.',
    at: 'top',
  },
];

// ---- The practice opponent ----

// Its scripted turns: on its first, a card in the backline and one in the front line; on its
// second, an attack that fails (its attack is no higher than your guard's defence) and a challenge
// it gets wrong. Later it just plays a card in its front line each turn.
export function botMove(s: GameState, roles: Roles, turn: number): Action {
  const bot = s.players[BOT];
  const me = s.players[ME];
  const end: Action = { type: 'end' };
  const handSpecies = bot.hand.findIndex((g) => cardOf(g)?.kind === 'species');
  const front = bot.front.findIndex((x) => !x);
  if (turn === 1) {
    const a = bot.hand.findIndex((g) => g.uid === roles.attacker);
    if (a >= 0) return { type: 'play', hand: a, row: 'back', slot: 0 };
    if (s.actions > 0 && handSpecies >= 0 && front >= 0) return { type: 'play', hand: handSpecies, row: 'front', slot: front };
    return end;
  }
  if (turn === 2) {
    const g = me.front.findIndex((x) => x?.uid === roles.guard);
    const from = bot.back.findIndex((x) => x?.uid === roles.attacker);
    if (s.actions === 2 && g >= 0 && from >= 0) return { type: 'attack', from, slot: g };
    if (s.actions === 1 && g >= 0) return { type: 'challenge', slot: g };
    return end;
  }
  if (s.actions === 2 && handSpecies >= 0 && front >= 0 && turn !== 3) return { type: 'play', hand: handSpecies, row: 'front', slot: front };
  // On its third turn it fills its backline instead, leaving its front line for your attack lesson.
  const back = bot.back.findIndex((x) => !x);
  if (turn === 3 && s.actions === 2 && handSpecies >= 0 && back >= 0) return { type: 'play', hand: handSpecies, row: 'back', slot: back };
  return end;
}
