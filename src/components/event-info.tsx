import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { HistoryEvent, InvertebrateNote } from '@/data/events';
import { badgeBg, pointVisible } from '@/lib/events';
import { PointIcon } from '@/components/point-icon';
import { SpeciesRow } from '@/components/clade-info';
import { CreditedImage } from '@/components/species-image';
import { InfoNav } from '@/components/info-nav';
import { useInfoStyles } from '@/components/info-styles';
import type { Clade, Species } from '@/data/life';
import { cladeById, familyOf, speciesAtEvent, speciesById, speciesInFormation } from '@/lib/life';
import { useUnitText } from '@/lib/profile';
import { useT } from '@/lib/i18n';
import { useLocalized } from '@/lib/content';

const CERTAINTY = { known: 'Trackmaker', likely: 'Likely trackmaker', possible: 'Possible trackmaker' } as const;

type Props = {
  event: HistoryEvent;
  timeMa: number;
  onBack: () => void;
  onPrevious?: () => void;
  previousLabel?: string;
  // Jump the timeline and globe to one of the event's points.
  onJump?: (index: number) => void;
  backLabel?: string;
  onOpenSpecies: (id: string) => void;
  onOpenClade: (id: string) => void;
};

// The information section shown below the globe for a selected event.
export function EventInfo({ event: eventEn, timeMa, onBack, onPrevious, previousLabel, onJump, onOpenSpecies, onOpenClade, backLabel }: Props) {
  const info = useInfoStyles();
  const t = useT();
  const u = useUnitText();
  const event = useLocalized(`event:${eventEn.id}`, eventEn);
  // Species found here, grouped by family (e.g. tyrannosaurs).
  const families: { family: Clade | undefined; members: Species[] }[] = [];
  for (const s of speciesInFormation(event.id)) {
    const family = familyOf(s);
    const group = families.find((f) => f.family?.id === family?.id);
    if (group) group.members.push(s);
    else families.push({ family, members: [s] });
  }

  // Families known here only from scraps, each linked to its group page (or the nearest larger group).
  const scant = (eventEn.scantFamilies ?? []).flatMap((f) => {
    const clade = cladeById(f.clade);
    return clade ? [{ clade, label: f.name ?? clade.common }] : [];
  });

  return (
    <View style={info.wrap}>
      <InfoNav onBack={onBack} onPrevious={onPrevious} previousLabel={previousLabel} backLabel={backLabel} page={{ kind: 'event', id: event.id }} />

      <Text style={info.kicker}>{event.kind}</Text>
      <Text style={info.title} accessibilityRole="header">
        {event.title}
      </Text>
      <Text style={info.meta}>{event.dateText}</Text>
      <Text style={info.meta}>{event.placeText}</Text>

      {event.image && <CreditedImage image={event.image} label={t('Picture for {name}', { name: event.title })} />}

      {onJump && event.points.length > 1 && (
        <View style={info.jumps}>
          {event.points.map((p, i) => {
            const here = pointVisible(p, timeMa);
            return (
              <Pressable
                key={i}
                onPress={() => onJump(i)}
                accessibilityRole="button"
                accessibilityLabel={t('Jump to {place}', { place: p.jumpLabel })}
                style={({ pressed }) => [info.card, here && info.cardHere, pressed && info.pressed]}>
                <View style={info.cardRow}>
                  <PointIcon kind={p.icon ?? 'flag'} size={26} bg={badgeBg(event, p)} />
                  <View style={info.cardText}>
                    <Text style={info.cardTitle}>{here ? p.jumpLabel : `${p.jumpLabel} ›`}</Text>
                    {here && <Text style={info.cardNote}>{t('Showing on the globe now')}</Text>}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {event.summary.map((p) => (
        <Text key={p} style={info.body}>
          {u(p)}
        </Text>
      ))}

      {event.trackmakers && event.trackmakers.length > 0 && (
        <>
          <Text style={info.heading}>{t('Who made the tracks')}</Text>
          <View style={info.list}>
            {event.trackmakers.map((tm) => {
              const s = speciesById(tm.id);
              // A group (e.g. titanosaurs) when no one species can be pinned down.
              const c = s ? undefined : cladeById(tm.id);
              if (!s && !c) return null;
              return (
                <View key={tm.id}>
                  {s ? (
                    <SpeciesRow species={s} onPress={() => onOpenSpecies(tm.id)} />
                  ) : (
                    <View style={info.chips}>
                      <Pressable
                        onPress={() => onOpenClade(c!.id)}
                        accessibilityRole="button"
                        accessibilityLabel={t('All {group}', { group: c!.common.toLowerCase() })}
                        style={({ pressed }) => [info.chip, pressed && info.pressed]}>
                        <Text style={info.chipText}>{c!.common} ›</Text>
                      </Pressable>
                    </View>
                  )}
                  <Text style={[info.rowNote, styles.trackNote]}>
                    {t(CERTAINTY[tm.certainty])}. {u(tm.note)}
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {speciesAtEvent(event.id).filter((s) => !event.trackmakers?.some((t) => t.id === s.id)).length > 0 && (
        <>
          <Text style={info.heading}>{t('Who was there')}</Text>
          <View style={info.list}>
            {speciesAtEvent(event.id).filter((s) => !event.trackmakers?.some((t) => t.id === s.id)).map((s) => (
              <SpeciesRow key={s.id} species={s} onPress={() => onOpenSpecies(s.id)} />
            ))}
          </View>
        </>
      )}

      {families.length > 0 && (
        <>
          <Text style={info.heading}>{t('Life found here')}</Text>
          {families.map(({ family, members }) => (
            <View key={family?.id ?? 'other'} style={{ gap: 6 }}>
              {family && (
                <View style={info.chips}>
                  <Pressable
                    onPress={() => onOpenClade(family.id)}
                    accessibilityRole="button"
                    accessibilityLabel={t('All {group}', { group: family.common.toLowerCase() })}
                    style={({ pressed }) => [info.chip, pressed && info.pressed]}>
                    <Text style={info.chipText}>{family.common} ›</Text>
                  </Pressable>
                </View>
              )}
              <View style={info.list}>
                {members.map((s) => (
                  <SpeciesRow key={s.id} species={s} onPress={() => onOpenSpecies(s.id)} />
                ))}
              </View>
            </View>
          ))}
        </>
      )}

      {scant.length > 0 && (
        <>
          <Text style={info.heading}>{t('Families present from scant remains')}</Text>
          <View style={info.chips}>
            {scant.map(({ clade, label }) => (
              <Pressable
                key={label}
                onPress={() => onOpenClade(clade.id)}
                accessibilityRole="button"
                accessibilityLabel={t('All {group}', { group: label.toLowerCase() })}
                style={({ pressed }) => [info.chip, pressed && info.pressed]}>
                <Text style={info.chipText}>{label} ›</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <TierNotes heading="Invertebrates" notes={event.invertebrates} />
      <TierNotes heading="Bats, rodents and other crowded groups" notes={event.groupNotes} />

      <View style={info.facts}>
        {event.facts.map((f) => (
          <View key={f.label} style={info.factRow}>
            <Text style={info.factLabel}>{f.label}</Text>
            <Text style={info.factValue}>{u(f.value)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Notes in three tiers: superstars as cards, microcelebs as short explainers, plebs as a list.
function TierNotes({ heading, notes }: { heading: string; notes?: InvertebrateNote[] }) {
  const info = useInfoStyles();
  const t = useT();
  const u = useUnitText();
  if (!notes || notes.length === 0) return null;
  const plebs = notes.filter((n) => n.tier === 'pleb');
  return (
    <>
      <Text style={info.heading}>{t(heading)}</Text>
      {notes
        .filter((n) => n.tier === 'superstar')
        .map((n) => (
          <View key={n.title} style={info.card}>
            <Text style={info.kicker}>{t('★ Superstar')}</Text>
            <Text style={[info.rowTitle, { fontSize: 17, marginTop: 4 }]}>{n.title}</Text>
            <Text style={info.body}>{u(n.text)}</Text>
          </View>
        ))}
      {notes
        .filter((n) => n.tier === 'microceleb')
        .map((n) => (
          <View key={n.title} style={{ gap: 2 }}>
            <Text style={info.rowTitle}>{n.title}</Text>
            <Text style={[info.body, { marginTop: 0, fontSize: 15, lineHeight: 22 }]}>{u(n.text)}</Text>
          </View>
        ))}
      {plebs.length > 0 && (
        <Text style={info.meta}>
          Also present: {plebs.map((n) => u(n.text).replace(/\.$/, '').toLowerCase()).join(', ')}.
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  trackNote: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    marginTop: -6,
  },
});
