import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useT } from '@/lib/i18n';
import { BARE_GROUND, GRASS_SPREAD_MA, GRASSLANDS_MA, LOW_PLANTS } from '@/lib/vegetation';

// The globe's colours, in the order they are drawn. Keep in step with globe.tsx.
type Entry = { colour: string; label: string; note?: string; dashed?: boolean };

function entries(timeMa: number): Entry[] {
  const green =
    timeMa <= GRASSLANDS_MA
      ? { label: 'Grass and low plants' }
      : timeMa <= GRASS_SPREAD_MA
        ? { label: 'Low plants', note: 'Grasses spreading, not yet grassland' }
        : { label: 'Low plants', note: 'Ferns, mosses and horsetails · no grass yet' };
  return [
    { colour: '#1E5A82', label: 'Deep ocean' },
    { colour: '#2F6F9A', label: 'Shallow sea' },
    { colour: LOW_PLANTS, ...green },
    { colour: '#4E7F3A', label: 'Thick forest', note: 'From about 385 million years ago' },
    { colour: '#E2C98B', label: 'Desert' },
    { colour: BARE_GROUND, label: 'Bare ground', note: 'Before plants spread onto land' },
    { colour: '#1FA39A', label: 'Lakes and river wetlands', note: 'Today’s from ecoregion maps; in the past, filled in over low ground near fossil sites from lakes, floodplains and deltas, plus big lakes such as Pebas and Bonneville drawn by hand · approximate' },
    { colour: '#2B8C68', label: 'Swamps and mires', note: 'Filled in over low ground near coal deposits and swamp fossil sites · approximate' },
    { colour: '#5C4030', label: 'Mountains', note: 'Ground above 1,500 m' },
    { colour: '#F3F6F8', label: 'Ice and snow' },
    { colour: '#FF7043', label: 'Range of the chosen species' },
    { colour: BARE_GROUND, label: 'Dashed coastline', note: 'Illustration: where the land was is not known', dashed: true },
  ];
}

// A round button that opens a small scrollable key to the globe's colours; tapping it again hides it.
export function GlobeLegend({ timeMa }: { timeMa: number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={open ? t('Hide the colour key') : t('Show the colour key')}
        style={({ pressed }) => [styles.button, (pressed || open) && styles.buttonOn]}>
        <View style={styles.icon}>
          {[LOW_PLANTS, '#2F6F9A', '#5C4030', '#E2C98B'].map((c) => (
            <View key={c} style={[styles.iconCell, { backgroundColor: c }]} />
          ))}
        </View>
      </Pressable>
      {open && (
        <View style={styles.panel}>
          <Text style={styles.title}>{t('Colour key')}</Text>
          <ScrollView style={styles.list} nestedScrollEnabled>
            {entries(timeMa).map((e) => (
              <View key={e.label} style={styles.row}>
                <View style={[styles.swatch, { backgroundColor: e.colour }, e.dashed && styles.swatchDashed]} />
                <View style={styles.rowText}>
                  <Text style={styles.label}>{t(e.label)}</Text>
                  {e.note && <Text style={styles.note}>{t(e.note)}</Text>}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'flex-start',
    gap: 8,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  buttonOn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  icon: {
    width: 18,
    height: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: 3,
    overflow: 'hidden',
  },
  iconCell: {
    width: 9,
    height: 9,
  },
  panel: {
    width: 210,
    borderRadius: 12,
    backgroundColor: 'rgba(10,14,24,0.92)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingBottom: 4,
  },
  list: {
    maxHeight: 180,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  swatch: {
    width: 16,
    height: 16,
    marginTop: 1,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  swatchDashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#F3E9D2',
  },
  rowText: {
    flex: 1,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  note: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
});
