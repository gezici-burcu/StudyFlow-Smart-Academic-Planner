import { StyleSheet, Text, View } from 'react-native';

import type { Intensity } from '@/data/mockData';
import { colors } from '@/theme/colors';

type IntensityBadgeProps = {
  intensity: Intensity;
};

const badgeColors = {
  Low: { background: colors.successPale, text: colors.success },
  Medium: { background: colors.warningPale, text: colors.warning },
  High: { background: colors.dangerPale, text: colors.danger },
};

// Renders a compact label for the concentration level of an item.
export function IntensityBadge({ intensity }: IntensityBadgeProps) {
  const palette = badgeColors[intensity];

  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <Text style={[styles.text, { color: palette.text }]}>{intensity} focus</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  text: { fontSize: 10, fontWeight: '800' },
});
