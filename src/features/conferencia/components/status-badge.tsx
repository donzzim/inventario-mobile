import { StyleSheet, Text, View } from 'react-native';

import { AssetConferenceStatus } from '@/src/domain/patrimonio/types';

type Props = {
  status: AssetConferenceStatus;
};

const statusMap = {
  pendente: {
    label: 'Pendente',
    backgroundColor: '#F8E7B9',
    color: '#674D00',
  },
  localizado: {
    label: 'Localizado',
    backgroundColor: '#CBE8D8',
    color: '#164B2C',
  },
  nao_localizado: {
    label: 'Nao localizado',
    backgroundColor: '#F6C8C8',
    color: '#781C1C',
  },
  divergente: {
    label: 'Divergente',
    backgroundColor: '#F6C8C8',
    color: '#781C1C',
  },
  outro_setor: {
    label: 'Outro setor',
    backgroundColor: '#D9E8F5',
    color: '#1E4E79',
  },
  nao_cadastrado: {
    label: 'Nao cadastrado',
    backgroundColor: '#E6ECF1',
    color: '#334E68',
  },
  aguardando_transferencia: {
    label: 'Aguardando transferencia',
    backgroundColor: '#D9E8F5',
    color: '#1E4E79',
  },
  aguardando_inclusao: {
    label: 'Aguardando inclusao',
    backgroundColor: '#F8E7B9',
    color: '#674D00',
  },
};

export function StatusBadge({ status }: Props) {
  const badge = statusMap[status];

  return (
    <View style={[styles.badge, { backgroundColor: badge.backgroundColor }]}>
      <Text style={[styles.label, { color: badge.color }]}>{badge.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
