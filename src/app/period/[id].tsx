import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-sheet';
import { SeriesTimeline } from '@/components/series-timeline';
import { durationLabel, getPeriod, PERIODS, rangeLabel, textOn } from '@/data/periods';
import { usePalette } from '@/hooks/use-palette';
import { PageEra } from '@/lib/era';
import { useProfile } from '@/lib/profile';
import { paperFont } from '@/lib/theme';
import { localTime, useLanguage, useT } from '@/lib/i18n';
import { localize } from '@/lib/content';

// Periods are the ancient past, so the mixed paper theme shows them on parchment.
export default function PeriodRoute() {
  return (
    <PageEra value="ancient">
      <PeriodScreen />
    </PageEra>
  );
}

function PeriodScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const lang = useLanguage();
  const periodEn = getPeriod(id);
  const period = periodEn && localize(lang, `period:${periodEn.id}`, periodEn);
  // Opening a period's page counts towards titles (e.g. the Cambrian's).
  const { markVisited } = useProfile();
  const periodId = period?.id;
  useEffect(() => {
    if (periodId) markVisited(`period:${periodId}`);
  }, [periodId, markVisited]);

  if (!period) {
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <Stack.Screen options={{ title: t('Not found') }} />
        <Text style={{ color: palette.text }}>{t('That period doesn’t exist.')}</Text>
      </View>
    );
  }

  const index = PERIODS.indexOf(period);
  const prev = PERIODS[index - 1];
  const next = PERIODS[index + 1];
  const onColor = textOn(period.color);

  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
      <Stack.Screen options={{ title: t(period.name) }} />
      {palette.paper && <PaperBackground kind={palette.paper} />}

      <View style={[styles.banner, { backgroundColor: period.color }]}>
        <Text style={[styles.era, { color: onColor }, paperFont(palette, 'heading')]}>{period.kicker ? t(period.kicker) : t('{era} Era', { era: t(period.era) })}</Text>
        <Text style={[styles.name, { color: onColor }, paperFont(palette, 'heading')]}>{t(period.name)}</Text>
        <Text style={[styles.tagline, { color: onColor }, paperFont(palette, 'body')]}>{period.tagline}</Text>
      </View>

      <View style={styles.stats}>
        <Stat label={t('When')} value={localTime(rangeLabel(period), t)} />
        <Stat label={period.endMa === 0 ? t('So far') : t('Lasted')} value={localTime(durationLabel(period), t)} />
      </View>

      <Text style={[styles.body, { color: palette.text }, paperFont(palette, 'body')]}>{period.summary}</Text>

      {period.mapNote && (
        <View style={[styles.mapNote, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.mapNoteTitle, { color: palette.text }, paperFont(palette, 'bold')]}>{t('About the globe for this time')}</Text>
          <Text style={[styles.body, { color: palette.text }, paperFont(palette, 'body')]}>{period.mapNote}</Text>
        </View>
      )}

      <SeriesTimeline period={period} />

      <Text style={[styles.heading, { color: palette.text }, paperFont(palette, 'heading')]}>{t('Life and events')}</Text>
      {period.highlights.map((h) => (
        <View key={h} style={styles.bulletRow}>
          <View style={[styles.bullet, { backgroundColor: period.color }]} />
          <Text style={[styles.body, styles.bulletText, { color: palette.text }, paperFont(palette, 'body')]}>{h}</Text>
        </View>
      ))}

      <Text style={[styles.heading, { color: palette.text }, paperFont(palette, 'heading')]}>
        {period.endMa === 0 ? t('Where it stands') : t('How it ended')}
      </Text>
      <Text style={[styles.body, { color: palette.text }, paperFont(palette, 'body')]}>{period.ending}</Text>

      <View style={styles.nav}>
        {prev ? <NavLink id={prev.id} label={`← ${t(prev.name)}`} align="left" /> : <View style={styles.navSpacer} />}
        {next ? <NavLink id={next.id} label={`${t(next.name)} →`} align="right" /> : <View style={styles.navSpacer} />}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const palette = usePalette();
  return (
    <View style={[styles.stat, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <Text style={[styles.statLabel, { color: palette.muted }, paperFont(palette, 'bold')]}>{label}</Text>
      <Text style={[styles.statValue, { color: palette.text }, paperFont(palette, 'bold')]}>{value}</Text>
    </View>
  );
}

function NavLink({ id, label, align }: { id: string; label: string; align: 'left' | 'right' }) {
  const palette = usePalette();
  return (
    <Link href={{ pathname: '/period/[id]', params: { id } }} replace asChild>
      <Pressable accessibilityRole="link" style={styles.navPressable}>
        {({ pressed }) => (
          <View
            style={[
              styles.navButton,
              { backgroundColor: palette.card, borderColor: palette.border, opacity: pressed ? 0.6 : 1 },
            ]}>
            <Text style={[styles.navText, { color: palette.text, textAlign: align }, paperFont(palette, 'bold')]}>{label}</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  mapNote: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  mapNoteTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 16,
    gap: 12,
  },
  banner: {
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  era: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    opacity: 0.85,
  },
  name: {
    fontSize: 32,
    fontWeight: '800',
  },
  tagline: {
    fontSize: 16,
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
  },
  stat: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
  },
  nav: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  navPressable: {
    flex: 1,
  },
  navButton: {
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  navSpacer: {
    flex: 1,
  },
  navText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
