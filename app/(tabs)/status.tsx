import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appConfig } from '@/src/config/env';
import { useAuth } from '@/src/features/auth/context/auth-context';

const integrationItems = [
  'Login via POST /mobile-api/login',
  'Sessao local salva no SecureStore',
  'Token opcional preparado para uso futuro',
  'Validacao de plaqueta por endpoint dedicado',
  'Nenhum acesso direto ao banco pelo app',
];

export default function IntegrationStatusScreen() {
  const { setor, signOut, user } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>EGap Mobile</Text>
          <Text style={styles.title}>Integração</Text>
        </View>

        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <MaterialIcons name="settings-ethernet" size={22} color="#1E4E79" />
            <Text style={styles.panelTitle}>Backend</Text>
          </View>

          <View style={styles.configRow}>
            <Text style={styles.configLabel}>Modo</Text>
            <Text style={styles.configValue}>{appConfig.useMockApi ? 'Mock local' : 'API EGap'}</Text>
          </View>
          <View style={styles.configRow}>
            <Text style={styles.configLabel}>Base URL</Text>
            <Text style={styles.configValue}>{appConfig.apiBaseUrl || 'Nao configurada'}</Text>
          </View>
        </View>

        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <MaterialIcons name="person" size={22} color="#1E4E79" />
            <Text style={styles.panelTitle}>Sessao</Text>
          </View>
          <View style={styles.configRow}>
            <Text style={styles.configLabel}>Usuario</Text>
            <Text style={styles.configValue}>{user?.nome ?? 'Nao identificado'}</Text>
          </View>
          <View style={styles.configRow}>
            <Text style={styles.configLabel}>Setor</Text>
            <Text style={styles.configValue}>{setor?.nome ?? 'Nao informado'}</Text>
          </View>
          <Pressable accessibilityRole="button" style={styles.logoutButton} onPress={signOut}>
            <MaterialIcons name="logout" size={20} color="#A61B1B" />
            <Text style={styles.logoutButtonText}>Sair</Text>
          </Pressable>
        </View>

        <View style={styles.panel}>
          {integrationItems.map((item) => (
            <View key={item} style={styles.checkRow}>
              <MaterialIcons name="check-circle" size={20} color="#176C3A" />
              <Text style={styles.checkText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },
  container: {
    flex: 1,
    gap: 16,
    padding: 20,
  },
  header: {
    gap: 4,
  },
  eyebrow: {
    color: '#627D98',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    color: '#102A43',
    fontSize: 28,
    fontWeight: '800',
  },
  panel: {
    gap: 14,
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
    fontSize: 17,
    fontWeight: '800',
  },
  configRow: {
    gap: 4,
  },
  configLabel: {
    color: '#627D98',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  configValue: {
    color: '#243B53',
    fontSize: 15,
    fontWeight: '600',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkText: {
    flex: 1,
    color: '#243B53',
    fontSize: 15,
    fontWeight: '600',
  },
  logoutButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0B4B4',
    backgroundColor: '#FDECEC',
  },
  logoutButtonText: {
    color: '#A61B1B',
    fontSize: 15,
    fontWeight: '800',
  },
});
