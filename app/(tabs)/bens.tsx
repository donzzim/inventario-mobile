import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/common/app-button';
import { AppInput } from '@/src/components/common/app-input';
import { EmptyState } from '@/src/components/common/empty-state';
import { LoadingState } from '@/src/components/common/loading-state';
import { ScreenContainer } from '@/src/components/common/screen-container';
import { BemCard } from '@/src/features/conferencia/components/bem-card';
import { ScanResultPanel } from '@/src/features/conferencia/components/scan-result-panel';
import { SummaryMetric } from '@/src/features/conferencia/components/summary-metric';
import { useConferencia } from '@/src/features/conferencia/hooks/use-conferencia';

export default function BensScreen() {
  const params = useLocalSearchParams<{ plaqueta?: string }>();
  const handledScanRef = useRef<string | null>(null);
  const [manualPlate, setManualPlate] = useState('');
  const [search, setSearch] = useState('');

  const {
    session,
    lastValidation,
    isLoading,
    isValidating,
    error,
    loadSession,
    validatePlaqueta,
    confirmLastValidation,
    clearLastValidation,
  } = useConferencia();

  useEffect(() => {
    const scannedPlate = Array.isArray(params.plaqueta) ? params.plaqueta[0] : params.plaqueta;

    if (!scannedPlate || handledScanRef.current === scannedPlate) {
      return;
    }

    handledScanRef.current = scannedPlate;
    setManualPlate(scannedPlate);
    validatePlaqueta(scannedPlate, 'scanner');
  }, [params.plaqueta, validatePlaqueta]);

  const filteredAssets = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return session?.bens ?? [];
    }

    return (session?.bens ?? []).filter((asset) => {
      const haystack = `${asset.plaqueta} ${asset.descricao} ${asset.setorAtual.nome}`.toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [search, session?.bens]);

  function handleManualValidation() {
    validatePlaqueta(manualPlate, 'manual');
  }

  function handleClearValidation() {
    clearLastValidation();
    setManualPlate('');
  }

  if (isLoading && !session) {
    return <LoadingState message="Carregando bens do setor" />;
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Conferencia patrimonial</Text>
          <Text style={styles.title}>Bens no Setor</Text>
        </View>
        <Pressable accessibilityLabel="Recarregar conferencia" style={styles.refreshButton} onPress={loadSession}>
          <MaterialIcons name="sync" size={22} color="#1E4E79" />
        </Pressable>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelLabel}>Setor</Text>
        <Text style={styles.sectorName}>{session?.setor.nome ?? 'Setor nao informado'}</Text>
      </View>

      <View style={styles.metricsGrid}>
        <SummaryMetric label="Total" value={session?.resumo.total ?? 0} />
        <SummaryMetric label="Localizados" value={session?.resumo.localizados ?? 0} tone="success" />
        <SummaryMetric label="Pendentes" value={session?.resumo.pendentes ?? 0} tone="warning" />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Validar plaqueta</Text>
        <View style={styles.inputRow}>
          <AppInput
            label="Codigo patrimonial"
            value={manualPlate}
            onChangeText={setManualPlate}
            placeholder="Numero da plaqueta"
            autoCapitalize="characters"
            keyboardType="default"
            returnKeyType="done"
            onSubmitEditing={handleManualValidation}
          />
          <Pressable
            accessibilityLabel="Abrir leitor de codigo de barras"
            style={styles.iconButton}
            onPress={() => router.push('/scanner' as Href)}>
            <MaterialIcons name="qr-code-scanner" size={24} color="#FFFFFF" />
          </Pressable>
        </View>
        <AppButton
          label="Validar bem"
          icon="search"
          loading={isValidating}
          onPress={handleManualValidation}
        />
      </View>

      {error ? (
        <View style={styles.feedbackError}>
          <MaterialIcons name="error-outline" size={20} color="#A61B1B" />
          <Text style={styles.feedbackErrorText}>{error}</Text>
        </View>
      ) : null}

      {lastValidation ? (
        <ScanResultPanel
          result={lastValidation}
          isSubmitting={isValidating}
          onConfirm={confirmLastValidation}
          onClear={handleClearValidation}
        />
      ) : null}

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Buscar bens previstos</Text>
        <AppInput
          label="Busca"
          value={search}
          onChangeText={setSearch}
          placeholder="Codigo, descricao ou setor"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.list}>
        {filteredAssets.length > 0 ? (
          filteredAssets.map((asset) => <BemCard key={asset.id} asset={asset} />)
        ) : (
          <EmptyState
            title="Nenhum bem encontrado"
            message="Ajuste a busca ou recarregue a conferencia atual."
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  eyebrow: {
    color: '#627D98',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    color: '#102A43',
    fontSize: 30,
    fontWeight: '800',
  },
  refreshButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
  },
  panel: {
    gap: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  panelLabel: {
    color: '#627D98',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  panelTitle: {
    color: '#102A43',
    fontSize: 18,
    fontWeight: '800',
  },
  sectorName: {
    color: '#102A43',
    fontSize: 18,
    fontWeight: '800',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#1E4E79',
  },
  feedbackError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0B4B4',
    backgroundColor: '#FDECEC',
    padding: 12,
  },
  feedbackErrorText: {
    flex: 1,
    color: '#A61B1B',
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    gap: 10,
  },
});
