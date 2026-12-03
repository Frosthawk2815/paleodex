import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Board, type Guide, sameAction } from '@/components/bone-war-board';
import { GuidePopup } from '@/components/bone-war-guide';
import { BoneWarFriend } from '@/components/bone-war-friend';
import { SPECIES } from '@/data/life';
import { deckCards, EXTINCTION_CARD_KEYS, lookOf } from '@/lib/bone-war';
import { CHAMPIONS, championAnswers, championDeck, championMove, type ChampionStyle, BLACK, SHADOW, SHADOW_CARDS, shadowStyle, signatureCard } from '@/lib/bone-war-champions';
import { useLeaveGuard } from '@/hooks/use-leave-guard';
import { usePalette } from '@/hooks/use-palette';
import { type Action, aiAnswers, aiDeck, aiMove, apply, type GameState, legal, newGame } from '@/lib/bone-war-game';
import { botMove, STEPS, type TutorialCtx, tutorialGame } from '@/lib/bone-war-tutorial';
import { CHAMPION_TRACK, useBoneWarMusic } from '@/lib/music';
import { useProfile } from '@/lib/profile';
import { useT } from '@/lib/i18n';

const NO_ART: Record<string, string> = {};
const ME = 0 as const;
const AI = 1 as const;
const BOT = AI;

export default function BoneWarGameScreen() {
  const { mode, style } = useLocalSearchParams<{ mode?: string; style?: string }>();
  const { loaded } = useProfile();
  // The battle music takes over from the app theme; against a champion (or the shadow), their own
  // theme. Friend games choose their own (an opponent's or your own boss music).
  useBoneWarMusic(mode === 'friend' ? null : mode === 'champion' ? (CHAMPION_TRACK[style ?? ''] ?? 'theme') : 'theme');
  // The deck comes from the saved profile, so wait for it.
  if (!loaded) return null;
  if (mode === 'friend') return <BoneWarFriend />;
  if (mode === 'tutorial') return <TutorialGame />;
  if (mode === 'champion' && style === SHADOW) return <ComputerGame key={SHADOW} shadow />;
  const champion = mode === 'champion' ? CHAMPIONS.find((c) => c.style === style) : undefined;
  return <ComputerGame key={champion?.style ?? 'ai'} champion={champion?.style} />;
}

// A game against the computer: the practice opponent, a champion, or the secret shadow champion.
function ComputerGame({ champion: style, shadow = false }: { champion?: ChampionStyle; shadow?: boolean }) {
  const { profile, update } = useProfile();
  const palette = usePalette();
  const t = useT();
  // The shadow plays the style of the champion the player lost to most.
  const [shadowOf] = useState(() => shadowStyle(profile.championLosses ?? {}));
  const base = CHAMPIONS.find((c) => c.style === (shadow ? shadowOf : style));
  const champion = useMemo(
    () =>
      base && shadow
        ? { ...base, name: profile.name || t('You'), look: BLACK, cardStyle: SHADOW_CARDS }
        : base,
    [base, shadow, profile.name, t],
  );
  const key = shadow ? SHADOW : champion?.style;
  const deck = useMemo(() => deckCards(profile), [profile]);
  const [state, setState] = useState<GameState>(() => {
    const stars = deck.length ? deck.reduce((n, c) => n + c.stars, 0) / deck.length : 2;
    const species = SPECIES.filter((s) => s.status === 'full').map((s) => s.id);
    const extinctions = EXTINCTION_CARD_KEYS;
    const pool = [...species.map((id) => `species:${id}`), ...extinctions];
    return newGame([
      { name: profile.name || t('You'), cards: deck.map((c) => ({ key: c.key, stars: c.stars })) },
      champion
        ? shadow
          ? { name: champion.name, cards: championDeck(champion.style, stars, species, [...extinctions, 'species:homo-sapiens'], Math.random, 5) }
          : (() => {
              // The signature card is in the champion's starting hand, in place of one deck card:
              // its weakest species card (the last two are extinction cards).
              const cards = championDeck(champion.style, stars, species, [...extinctions, 'species:homo-sapiens'], Math.random, undefined, champion.signature);
              return { name: t(champion.name), cards: cards.filter((_, i) => i !== cards.length - 3), opening: signatureCard(champion, cards[0]?.stars ?? 3) };
            })()
        : { name: t('Animal Almanac'), cards: aiDeck(Math.max(deck.length, 20), stars, pool) },
    ]);
  });

  // The computer plays its turn (and answers its questions) with short pauses.
  useEffect(() => {
    if (state.over) return;
    const p = state.pending;
    if (p && p.answerer === AI) {
      const id = setTimeout(() => setState((s) => apply(s, AI, { type: 'answer', correct: champion ? championAnswers(p.level) : aiAnswers(p.level) })), 1400);
      return () => clearTimeout(id);
    }
    if (!p && state.turn === AI) {
      const id = setTimeout(() => {
        setState((s) => {
          const a = champion ? championMove(s, AI, champion.style, Math.random, shadow ? undefined : champion.signature) : aiMove(s, AI);
          const next = apply(s, AI, a);
          return next === s ? apply(s, AI, { type: 'end' }) : next;
        });
        // A longer pause after an animated move, so it plays out before the next one.
      }, state.fx?.length ? 1700 : 900);
      return () => clearTimeout(id);
    }
  }, [state, champion, shadow]);

  // Beating a champion is remembered, which earns its title; losses are counted, to choose the
  // shadow champion's style.
  const won = state.over && state.winner === ME;
  const lost = state.over && state.winner === AI;
  const { champions, championLosses } = profile;
  const counted = useRef(false);
  useEffect(() => {
    if (!key) return;
    if (won && !champions.includes(key)) update({ champions: [...champions, key] });
    if (lost && !counted.current) {
      counted.current = true;
      const losses = championLosses ?? {};
      update({ championLosses: { ...losses, [key]: (losses[key] ?? 0) + 1 } });
    }
  }, [won, lost, key, champions, championLosses, update]);

  const act = (a: Action) => setState((s) => apply(s, ME, a));
  useLeaveGuard(!state.over, true);
  // The practice computer plays in the player's own colours; a champion in their own.
  const oppStyle = champion ? { ...champion.cardStyle, layout: profile.cardStyle.layout } : profile.cardStyle;
  return <Board state={state} me={ME} act={act} oppStyle={oppStyle} oppLook={champion ? champion.look : lookOf(palette)} oppArt={NO_ART} onExit={() => router.back()} oppGlitch={shadow} />;
}


// The guided tutorial: a scripted practice game. Each lesson's message must be closed by hand; then
// the board pings where to tap, and only that move is allowed. The opponent can't win: the
// player's HP never drops below 1.
function TutorialGame() {
  const { profile, update } = useProfile();
  const palette = usePalette();
  const t = useT();
  const [{ s: first, roles }] = useState(() => tutorialGame(profile, profile.name || t('You'), 'Múinteoirmanac'));
  const [state, setState] = useState<GameState>(first);
  const [step, setStep] = useState(0);
  // The move the current lesson asks for, once its message is closed.
  const [expected, setExpected] = useState<Action | null>(null);
  // The lesson whose move is awaited.
  const [doing, setDoing] = useState(0);
  // The message shows a moment after the board settles (animations, the opponent's turn).
  const [settledAt, setSettledAt] = useState(-1);

  // Never lets the player lose.
  const safe = (s: GameState): GameState => {
    if (s.players[ME].hp >= 1 && !(s.over && s.winner !== ME)) return s;
    const n: GameState = JSON.parse(JSON.stringify(s));
    n.players[ME].hp = Math.max(1, n.players[ME].hp);
    if (n.over && n.winner !== ME) {
      n.over = false;
      n.winner = null;
    }
    return n;
  };

  const ctx: TutorialCtx = { s: state, roles, turn: Math.floor(state.round / 2) };
  // The current lesson: skipped ones are passed over once it's time to show them.
  const ready = !state.pending && !state.over && state.turn === ME;
  let cur = step;
  while (ready && !expected && cur < STEPS.length && STEPS[cur]!.skip?.(ctx)) cur++;
  const lesson = cur < STEPS.length ? STEPS[cur] : undefined;
  const settled = settledAt === state.seq;
  const showing = !!lesson && !expected && ready && settled && (!lesson.mine || state.turn === ME);

  useEffect(() => {
    if (!ready) return;
    const seq = state.seq;
    const id = setTimeout(() => setSettledAt(seq), state.fx?.length ? 1300 : 500);
    return () => clearTimeout(id);
  }, [ready, state.seq, state.fx?.length]);

  // The practice opponent: scripted turns, and it always gets its questions wrong.
  useEffect(() => {
    if (state.over) return;
    const p = state.pending;
    if (p && p.answerer === BOT) {
      const id = setTimeout(() => setState((s) => safe(apply(s, BOT, { type: 'answer', correct: false }))), 1400);
      return () => clearTimeout(id);
    }
    if (!p && state.turn === BOT) {
      const id = setTimeout(() => {
        setState((s) => {
          const next = apply(s, BOT, botMove(s, roles, Math.floor(s.round / 2)), () => 0.99);
          return safe(next === s ? apply(s, BOT, { type: 'end' }) : next);
        });
      }, state.fx?.length ? 1700 : 1100);
      return () => clearTimeout(id);
    }
  }, [state, roles]);

  // Finishing it (winning the practice game) takes it off the opponent list.
  const finished = state.over && state.winner === ME;
  useEffect(() => {
    if (finished && !profile.tutorialDone) update({ tutorialDone: true });
  }, [finished, profile.tutorialDone, update]);

  const close = () => {
    if (!lesson) return;
    const a = lesson.expect?.(ctx) ?? null;
    if (a && legal(state, ME, a)) {
      setExpected(a);
      setDoing(cur);
    }
    setStep(cur + 1);
  };

  const act = (a: Action) => {
    // Forfeiting just leaves the tutorial.
    if (a.type === 'forfeit') return router.back();
    if (expected && a.type !== 'answer') {
      if (!sameAction(a, expected) || !legal(state, ME, a)) return;
      setExpected(null);
    }
    setState((s) => safe(apply(s, ME, a)));
  };

  // Arrows: the open message's, or (while its move is awaited) the last message's.
  const pointing = expected ? STEPS[doing] : showing ? lesson : undefined;
  const guide: Guide = { expect: expected, arrows: pointing?.arrows?.(ctx).filter(Boolean) ?? [] };
  return (
    <View style={{ flex: 1 }}>
      <Board state={state} me={ME} act={act} oppStyle={profile.cardStyle} oppLook={lookOf(palette)} oppArt={NO_ART} onExit={() => router.back()} guide={guide} />
      {showing && lesson && <GuidePopup key={cur} text={lesson.text(ctx)} at={lesson.at ?? 'top'} onNext={close} step={cur + 1} steps={STEPS.length} />}
    </View>
  );
}
