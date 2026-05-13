import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { router, type Href } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/common/app-button';
import { LoadingState } from '@/src/components/common/loading-state';
import { ScreenContainer } from '@/src/components/common/screen-container';
import { appConfig } from '@/src/config/env';
import { SummaryMetric } from '@/src/features/conferencia/components/summary-metric';
import { useConferencia } from '@/src/features/conferencia/hooks/use-conferencia';

export default function HomeScreen() {
  const { session, isLoading, error, loadSession } = useConferencia();

  useFocusEffect(
    useCallback(() => {
      void loadSession();
    }, [loadSession])
  );

  if (isLoading && !session) {
    return <LoadingState message="Carregando conferencia" />;
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>EGap Mobile</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>
        <View style={styles.modeBadge}>
          <Text style={styles.modeBadgeText}>{appConfig.useMockApi ? 'Mock' : 'API'}</Text>
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <MaterialIcons name="person-pin-circle" size={22} color="#1E4E79" />
          <Text style={styles.panelTitle}>Setor em conferencia</Text>
        </View>
        <Text style={styles.sectorName}>{session?.setor.nome ?? 'Setor nao informado'}</Text>
        <Text style={styles.sectorMeta}>
          {session?.setor.sigla ?? 'Sem sigla'} - {session?.usuarioNome ?? 'Usuario'}
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <MaterialIcons name="error-outline" size={20} color="#A61B1B" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.metricsGrid}>
        <SummaryMetric label="Total" value={session?.resumo.total ?? 0} />
        <SummaryMetric label="Localizados" value={session?.resumo.localizados ?? 0} tone="success" />
        <SummaryMetric label="Pendentes" value={session?.resumo.pendentes ?? 0} tone="warning" />
        <SummaryMetric label="Nao localizados" value={session?.resumo.naoLocalizados ?? 0} tone="danger" />
        <SummaryMetric label="Divergentes" value={session?.resumo.divergencias ?? 0} tone="danger" />
        <SummaryMetric label="Outro setor" value={session?.resumo.outroSetor ?? 0} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Conferencia atual</Text>
        <Text style={styles.panelText}>
          {session
            ? `Iniciada em ${new Date(session.iniciadaEm).toLocaleDateString('pt-BR')}`
            : 'Nenhuma conferencia em andamento.'}
        </Text>
        <View style={styles.actionGrid}>
          <AppButton
            label="Continuar conferencia"
            icon="play-arrow"
            onPress={() => router.push('/bens' as Href)}
          />
          <AppButton
            label="Listar bens do setor"
            icon="inventory-2"
            tone="secondary"
            onPress={() => router.push('/bens' as Href)}
          />
        </View>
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
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  panelTitle: {
    color: '#102A43',
    fontSize: 18,
    fontWeight: '800',
  },
  panelText: {
    color: '#52616B',
    fontSize: 14,
    fontWeight: '600',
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
  actionGrid: {
    gap: 10,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0B4B4',
    backgroundColor: '#FDECEC',
    padding: 12,
  },
  errorText: {
    flex: 1,
    color: '#A61B1B',
    fontSize: 14,
    fontWeight: '700',
  },
});
