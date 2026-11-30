// Lists capitalised words in each formation's description that aren't a genus linked to it,
// to spot animals the text names but the formation's species list doesn't include.
import { EVENTS } from '@/data/events';
import { SPECIES } from '@/data/life';

const genera = new Map<string, string[]>();
for (const s of SPECIES) {
  const g = s.name.split(' ')[0];
  genera.set(g, [...(genera.get(g) ?? []), s.id]);
}
const counts = new Map<string, number>();
const per: [string, string[]][] = [];
for (const e of EVENTS) {
  if (e.kind !== 'Rock formation') continue;
  const text = [...(e.summary ?? []), ...(e.facts ?? []).map((f) => f.value)].join(' ');
  const linked = new Set(SPECIES.filter((s) => s.formations?.includes(e.id)).map((s) => s.name.split(' ')[0]));
  const words = [...new Set(text.match(/\b[A-Z][a-z]{3,}\b/g) ?? [])].filter((w) => !linked.has(w));
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  per.push([`${e.id}`, words]);
}
for (const [id, words] of per) {
  const keep = words.filter((w) => genera.has(w) || (counts.get(w) ?? 0) <= 2);
  if (process.argv[2] === "common") continue;
  if (keep.length) console.log(`${id}: ${keep.map((w) => (genera.has(w) ? `${w}*` : w)).join(', ')}`);
}
if (process.argv[2] === 'common') console.log([...counts].filter(([w, n]) => n > 2 && !genera.has(w)).map(([w]) => w).sort().join(' '));
