import { StyleSheet, Text, View } from 'react-native';

import { PatrimonyAsset } from '@/src/domain/patrimonio/types';
import { StatusBadge } from '@/src/features/conferencia/components/status-badge';

type Props = {
  asset: PatrimonyAsset;
};

export function BemCard({ asset }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.plateBox}>
          <Text style={styles.plateLabel}>Plaqueta</Text>
          <Text style={styles.plate}>{asset.plaqueta}</Text>
        </View>
        <StatusBadge status={asset.status} />
      </View>

      <Text style={styles.description}>{asset.descricao}</Text>

      <View style={styles.metaGrid}>
        <Meta label="Setor" value={asset.setorAtual.nome} />
        <Meta label="Situacao" value={asset.situacao ?? 'Nao informada'} />
      </View>
    </View>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  plateBox: {
    gap: 2,
  },
  plateLabel: {
    color: '#627D98',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  plate: {
    color: '#102A43',
    fontSize: 19,
    fontWeight: '800',
  },
  description: {
    color: '#243B53',
    fontSize: 15,
    fontWeight: '700',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metaItem: {
    flex: 1,
    minWidth: 130,
    gap: 3,
  },
  metaLabel: {
    color: '#627D98',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  metaValue: {
    color: '#334E68',
    fontSize: 13,
    fontWeight: '600',
  },
});
