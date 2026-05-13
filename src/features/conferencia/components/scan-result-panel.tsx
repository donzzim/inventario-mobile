import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/common/app-button';
import { AssetValidationResult } from '@/src/domain/patrimonio/types';
import { StatusBadge } from '@/src/features/conferencia/components/status-badge';

type Props = {
  result: AssetValidationResult;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onClear: () => void;
};

const resultTone = {
  localizado: {
    icon: 'check-circle' as const,
    color: '#176C3A',
  },
  ja_confirmado: {
    icon: 'task-alt' as const,
    color: '#176C3A',
  },
  outro_setor: {
    icon: 'compare-arrows' as const,
    color: '#1E4E79',
  },
  nao_cadastrado: {
    icon: 'help-outline' as const,
    color: '#8A5A00',
  },
  divergente: {
    icon: 'report-problem' as const,
    color: '#A61B1B',
  },
};

export function ScanResultPanel({ result, isSubmitting, onConfirm, onClear }: Props) {
  const tone = resultTone[result.resultado];

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <MaterialIcons name={tone.icon} size={22} color={tone.color} />
        <Text style={styles.title}>Resultado da leitura</Text>
      </View>

      <Text style={styles.message}>{result.mensagem}</Text>

      {result.bem ? (
        <View style={styles.assetBox}>
          <View style={styles.assetHeader}>
            <Text style={styles.plate}>{result.bem.plaqueta}</Text>
            <StatusBadge status={result.bem.status} />
          </View>
          <Text style={styles.description}>{result.bem.descricao}</Text>
          <Text style={styles.meta}>{result.bem.setorAtual.nome}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {result.podeConfirmar ? (
          <AppButton
            label="Confirmar localizacao"
            icon="check"
            loading={isSubmitting}
            onPress={onConfirm}
          />
        ) : null}
        {result.podeSolicitarTransferencia ? (
          <AppButton
            label="Solicitar transferencia"
            icon="sync-alt"
            tone="secondary"
            disabled
            onPress={() => undefined}
          />
        ) : null}
        {result.podeSolicitarInclusao ? (
          <AppButton
            label="Registrar ocorrencia"
            icon="add-task"
            tone="secondary"
            disabled
            onPress={() => undefined}
          />
        ) : null}
        <AppButton label="Ler outro codigo" icon="qr-code-scanner" tone="secondary" onPress={onClear} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B6D7EA',
    backgroundColor: '#E7F4FB',
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: '#102A43',
    fontSize: 17,
    fontWeight: '800',
  },
  message: {
    color: '#243B53',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  assetBox: {
    gap: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  assetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  plate: {
    color: '#102A43',
    fontSize: 17,
    fontWeight: '800',
  },
  description: {
    color: '#243B53',
    fontSize: 14,
    fontWeight: '700',
  },
  meta: {
    color: '#627D98',
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    gap: 10,
  },
});
