import { Stack } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePalette } from '@/hooks/use-palette';
import { allImages, type SpeciesImage } from '@/lib/images';
import { speciesById } from '@/lib/life';
import { useT } from '@/lib/i18n';

const open = (url?: string | null) => {
  if (url) openBrowserAsync(url).catch(() => {});
};

type Row = { id: string; name: string; common?: string; img: SpeciesImage };

// Every picture in the app with its artist, licence and source, plus the data behind the globe.
export default function CreditsScreen() {
  const palette = usePalette();
  const t = useT();
  const insets = useSafeAreaInsets();
  const rows: Row[] = allImages()
    .map(([id, img]) => ({ id, img, name: speciesById(id)?.name ?? id, common: speciesById(id)?.common }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const header = (
    <View>
      <Text style={[styles.heading, { color: palette.text }]}>{t('Map and timeline data')}</Text>
      <Text style={[styles.body, { color: palette.text }]}>
        {t('Ancient land, sea and mountains (ground above 1,500 m): Scotese & Wright (2018), PALEOMAP PaleoDEMs, CC BY 4.0. Sea level: Spratt & Lisiecki (2016); Bintanja & van de Wal (2008). Geological time scale and colours: ICS International Chronostratigraphic Chart.')}
      </Text>
      <Text style={[styles.body, { color: palette.text }]}>
        {t('Forests, deserts, wetlands and ice today: RESOLVE Ecoregions 2017, Dinerstein et al. (2017), CC BY 4.0. In the past: modelled climate zones from Pohl, Wong Hearing, Franc, Sepulchre & Scotese (2022), CC BY 4.0. Ancient swamps, floodplains and lakes: fossil collections from them in the Paleobiology Database, CC BY 4.0, and coal deposits from Boucot, Chen & Scotese (2013) as compiled by Cao et al. (2019), CC BY 4.0, shaped to low ground and humid climate zones. Past lakes and wetlands drawn from Hoorn et al. (2010, 2022) and other published descriptions.')}
      </Text>
      <Text style={[styles.body, { color: palette.text }]}>
        {t('Ice-age ice sheets: Batchelor et al. (2019), CC BY 4.0, via Hotham (2026). Older ice sheets and global average temperature: Scotese, Song, Mills & van der Meer (2021) temperature maps, CC BY 4.0. Ice-age temperatures scaled from sea level to Tierney et al. (2020). Snowball Earth dates: Rooney et al. (2015). Continents 1,800 to 540 million years ago: Cao et al. (2024) plate model, with Merdith et al. (2021), both CC BY 4.0; older globes are illustrations. Precambrian time scale: ICS.')}
      </Text>
      <Text style={[styles.heading, { color: palette.text }]}>{t('Species pictures ({n})', { n: rows.length })}</Text>
      <Text style={[styles.body, { color: palette.muted }]}>
        {t('Freely licensed images from Wikimedia Commons and Wikipedia. Each is credited to its artist or photographer under the licence shown. Tap a licence or source to open it. Artists’ restorations are interpretations and may not match the latest science.')}
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
      contentInsetAdjustmentBehavior="automatic"
      data={rows}
      keyExtractor={(r) => r.id}
      ListHeaderComponent={
        <>
          <Stack.Screen options={{ title: t('Credits') }} />
          {header}
        </>
      }
      initialNumToRender={20}
      renderItem={({ item }) => (
        <View style={[styles.row, { borderColor: palette.border }]}>
          <Text style={[styles.name, { color: palette.text }]}>
            <Text style={styles.italic}>{item.name}</Text>
            {item.common ? ` (${item.common})` : ''}
          </Text>
          <Text style={[styles.meta, { color: palette.muted }]}>
            {item.img.artist}
            {' · '}
            <Text style={styles.link} onPress={() => open(item.img.licenseUrl)} accessibilityRole="link">
              {item.img.license}
            </Text>
            {' · '}
            <Text style={styles.link} onPress={() => open(item.img.source)} accessibilityRole="link">
              {item.img.file.replace(/_/g, ' ')}
            </Text>
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  heading: { fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  body: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  row: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  name: { fontSize: 15, fontWeight: '600' },
  italic: { fontStyle: 'italic' },
  meta: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  link: { color: '#3D8BFD' },
});
