import { Pressable, Switch, Text, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';

// A row of options where one is chosen.
export function Choice<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const st = useProfileStyles();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            style={({ pressed }) => [st.chip, on && st.chipOn, pressed && st.pressed]}>
            <Text style={[st.chipText, on && st.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A setting that is on or off.
export function Toggle({ label, detail, value, onChange }: { label: string; detail: string; value: boolean; onChange: (v: boolean) => void }) {
  const st = useProfileStyles();
  return (
    <View style={st.row}>
      <View style={st.rowText}>
        <Text style={st.rowTitle}>{label}</Text>
        <Text style={st.rowSub}>{detail}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} />
    </View>
  );
}
