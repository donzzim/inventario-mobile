import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof MaterialIcons.glyphMap;
  tone?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
};

const toneStyles = {
  primary: {
    backgroundColor: '#1E4E79',
    borderColor: '#1E4E79',
    color: '#FFFFFF',
  },
  secondary: {
    backgroundColor: '#FFFFFF',
    borderColor: '#BCCCDC',
    color: '#1E4E79',
  },
  danger: {
    backgroundColor: '#FDECEC',
    borderColor: '#F0B4B4',
    color: '#A61B1B',
  },
};

export function AppButton({ label, onPress, icon, tone = 'primary', disabled, loading }: Props) {
  const colors = toneStyles[tone];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
        },
        (disabled || loading) && styles.disabled,
      ]}
      onPress={onPress}>
      {loading ? (
        <ActivityIndicator color={colors.color} />
      ) : (
        <>
          {icon ? <MaterialIcons name={icon} size={20} color={colors.color} /> : null}
          <Text style={[styles.label, { color: colors.color }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  disabled: {
    opacity: 0.65,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
  },
});
