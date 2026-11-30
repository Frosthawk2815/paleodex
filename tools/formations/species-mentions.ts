// Lists species whose own text names a formation in the app that they aren't linked to.
import { EVENTS } from '@/data/events';
import { SPECIES } from '@/data/life';

const forms = EVENTS.filter((e) => e.kind === 'Rock formation').map((e) => {
  const short = e.points?.[0]?.label ?? '';
  const base = e.title.replace(/\s*\(.*\)$/, '').replace(/ (Formation|Group|Limestone|Shale|Chalk|Clay|Mudstone|Beds|Sandstone)s?$/, '');
  const names = [...new Set([short, base].filter((n) => n.length >= 5))];
  return { id: e.id, names };
});
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const s of SPECIES) {
  const text = [...s.summary, s.placeText, s.ageText, ...(s.facts ?? []).map((f) => f.value)].join(' ');
  const miss = forms.filter((f) => !s.formations.includes(f.id) && f.names.some((n) => new RegExp(`\\b${esc(n)}\\b`).test(text)));
  if (miss.length) console.log(`${s.id} [${s.formations.join(',')}]: ${miss.map((f) => `${f.id}(${f.names.join('/')})`).join(', ')}`);
}
