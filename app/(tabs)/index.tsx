import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appConfig } from '@/src/config/env';
import { PatrimonyAssetRow } from '@/src/features/conferencia/components/patrimony-asset-row';
import { SummaryMetric } from '@/src/features/conferencia/components/summary-metric';
import { useConferencia } from '@/src/features/conferencia/hooks/use-conferencia';

export default function ConferenceScreen() {
  const params = useLocalSearchParams<{ plaqueta?: string }>();
  const handledScanRef = useRef<string | null>(null);
  const [manualPlate, setManualPlate] = useState('');

  const {
    session,
    lastValidation,
    isLoading,
    isValidating,
    error,
    loadSession,
    validatePlaqueta,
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

  function handleManualValidation() {
    validatePlaqueta(manualPlate, 'manual');
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <ActivityIndicator color="#1E4E79" size="large" />
        <Text style={styles.loadingText}>Carregando conferencia</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>EGap Mobile</Text>
            <Text style={styles.title}>Bens no Setor</Text>
          </View>
          <View style={styles.modeBadge}>
            <Text style={styles.modeBadgeText}>{appConfig.useMockApi ? 'Mock' : 'API'}</Text>
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelLabel}>Setor em conferencia</Text>
          <Text style={styles.sectorName}>{session?.setor.nome}</Text>
          <Text style={styles.sectorMeta}>
            {session?.setor.sigla} · {session?.usuarioNome}
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          <SummaryMetric label="Total" value={session?.resumo.total ?? 0} />
          <SummaryMetric label="Conferidos" value={session?.resumo.conferidos ?? 0} tone="success" />
          <SummaryMetric label="Pendentes" value={session?.resumo.pendentes ?? 0} tone="warning" />
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Validar plaqueta</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={manualPlate}
              onChangeText={setManualPlate}
              placeholder="Numero da plaqueta"
              placeholderTextColor="#829AB1"
              autoCapitalize="characters"
              keyboardType="default"
              returnKeyType="done"
              style={styles.input}
              onSubmitEditing={handleManualValidation}
            />
            <Pressable
              accessibilityLabel="Abrir leitor de codigo de barras"
              style={styles.iconButton}
              onPress={() => router.push('/scanner' as Href)}>
              <MaterialIcons name="qr-code-scanner" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
          <Pressable
            style={[styles.primaryButton, isValidating && styles.disabledButton]}
            disabled={isValidating}
            onPress={handleManualValidation}>
            {isValidating ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Validar bem</Text>
            )}
          </Pressable>
        </View>

        {error ? (
          <View style={styles.feedbackError}>
            <MaterialIcons name="error-outline" size={20} color="#A61B1B" />
            <Text style={styles.feedbackErrorText}>{error}</Text>
          </View>
        ) : null}

        {lastValidation ? (
          <View style={styles.feedback}>
            <MaterialIcons
              name={lastValidation.resultado === 'conferido' ? 'check-circle' : 'info'}
              size={20}
              color={lastValidation.resultado === 'conferido' ? '#176C3A' : '#1E4E79'}
            />
            <Text style={styles.feedbackText}>{lastValidation.mensagem}</Text>
          </View>
        ) : null}

        <View style={styles.panel}>
          <View style={styles.listHeader}>
            <Text style={styles.panelTitle}>Bens previstos</Text>
            <Pressable accessibilityLabel="Recarregar conferencia" onPress={loadSession}>
              <MaterialIcons name="sync" size={22} color="#1E4E79" />
            </Pressable>
          </View>

          {session?.bens.map((asset) => (
            <PatrimonyAssetRow key={asset.id} asset={asset} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#F4F7FA',
  },
  loadingText: {
    color: '#52616B',
    fontSize: 15,
    fontWeight: '700',
  },
  container: {
    gap: 16,
    padding: 20,
    paddingBottom: 36,
  },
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
  modeBadge: {
    borderRadius: 8,
    backgroundColor: '#D9E8F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  modeBadgeText: {
    color: '#1E4E79',
    fontSize: 12,
    fontWeight: '800',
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
  sectorMeta: {
    color: '#627D98',
    fontSize: 14,
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BCCCDC',
    backgroundColor: '#FFFFFF',
    color: '#102A43',
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 12,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#1E4E79',
  },
  primaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#1E4E79',
  },
  disabledButton: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B6D7EA',
    backgroundColor: '#E7F4FB',
    padding: 12,
  },
  feedbackText: {
    flex: 1,
    color: '#1E4E79',
    fontSize: 14,
    fontWeight: '700',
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
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
