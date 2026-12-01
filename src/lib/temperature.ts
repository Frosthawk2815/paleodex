// Global average surface temperature through time (°C).
//
// - 540 to 5 million years ago: the area-weighted mean of each Scotese (2021) stage temperature map
//   (Scotese, Song, Mills & van der Meer 2021, CC BY 4.0), interpolated between stages.
// - Quaternary: from sea level, scaled so the Last Glacial Maximum (sea level about -125 m) is
//   6.1 °C colder than the pre-industrial 13.9 °C (Tierney et al. 2020).
// - Today: about 15 °C, after recent warming.
// - Snowball Earth: no single number is given; older times: unknown.

import temperatureData from '@/data/globe/temperature.json';
import { isSnowball, QUATERNARY_MA, seaLevelAt } from '@/lib/geography';

const POINTS = (temperatureData as unknown as { points: [number, number][] }).points;
const PRE_INDUSTRIAL = 13.9;
const PER_METRE = 6.1 / 125;

const quaternary = (timeMa: number) => PRE_INDUSTRIAL + PER_METRE * seaLevelAt(timeMa);

export type GlobalTemperature = { kind: 'value'; celsius: number } | { kind: 'snowball' } | { kind: 'unknown' };

export function globalTemperatureAt(timeMa: number): GlobalTemperature {
  if (timeMa < 0.0001) return { kind: 'value', celsius: 15 };
  if (timeMa <= QUATERNARY_MA) return { kind: 'value', celsius: quaternary(timeMa) };
  if (isSnowball(timeMa)) return { kind: 'snowball' };
  const last = POINTS[POINTS.length - 1]!;
  if (timeMa > last[0]) return { kind: 'unknown' };
  // Between the end of the Quaternary record and the first stage map, blend from one to the other.
  let prev: [number, number] = [QUATERNARY_MA, quaternary(QUATERNARY_MA)];
  for (const p of POINTS) {
    if (p[0] <= QUATERNARY_MA) continue;
    if (timeMa <= p[0]) {
      const f = (timeMa - prev[0]) / (p[0] - prev[0]);
      return { kind: 'value', celsius: prev[1] + (p[1] - prev[1]) * f };
    }
    prev = p;
  }
  return { kind: 'value', celsius: last[1] };
}
