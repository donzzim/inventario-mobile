import { StyleSheet, Text, View } from 'react-native';

type Props = {
  label: string;
  value: number;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
};

const toneColors = {
  neutral: '#1E4E79',
  success: '#176C3A',
  warning: '#8A5A00',
  danger: '#A61B1B',
};

export function SummaryMetric({ label, value, tone = 'neutral' }: Props) {
  return (
    <View style={styles.metric}>
      <Text style={[styles.value, { color: toneColors[tone] }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    minWidth: 92,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
  },
  label: {
    marginTop: 2,
    color: '#52616B',
    fontSize: 12,
    fontWeight: '600',
  },
});
