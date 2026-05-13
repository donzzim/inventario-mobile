import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  message: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
};

export function EmptyState({ title, message, icon = 'inventory-2' }: Props) {
  return (
    <View style={styles.container}>
      <MaterialIcons name={icon} size={28} color="#829AB1" />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  title: {
    color: '#102A43',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: '#52616B',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
