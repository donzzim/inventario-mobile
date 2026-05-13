import { StyleSheet, Text, View } from 'react-native';

import { PatrimonyAsset } from '@/src/domain/patrimonio/types';
import { StatusBadge } from '@/src/features/conferencia/components/status-badge';

type Props = {
  asset: PatrimonyAsset;
};

export function PatrimonyAssetRow({ asset }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Text style={styles.plate}>{asset.plaqueta}</Text>
        <StatusBadge status={asset.status} />
      </View>
      <Text style={styles.description}>{asset.descricao}</Text>
      <Text style={styles.meta}>{asset.responsavel ?? asset.setorAtual.nome}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E6ECF1',
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  plate: {
    color: '#102A43',
    fontSize: 16,
    fontWeight: '800',
  },
  description: {
    color: '#243B53',
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    color: '#627D98',
    fontSize: 13,
  },
});
