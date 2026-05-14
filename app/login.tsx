import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/src/features/auth/context/auth-context';

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    if (isSubmitting) {
      return;
    }

    setError(null);

    if (!username.trim() || !password) {
      setError('Informe usuario e senha para continuar.');
      return;
    }

    try {
      setIsSubmitting(true);
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nao foi possível entrar no EGap.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: undefined })}
        style={styles.keyboardContainer}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.logoMark}>
              <MaterialIcons name="inventory-2" size={30} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.eyebrow}>EGap Mobile</Text>
              <Text style={styles.title}>Entrar</Text>
            </View>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Usuario</Text>
              <TextInput
                value={username}
                onChangeText={(value) => {
                  setUsername(value);
                  setError(null);
                }}
                placeholder="Digite seu acesso"
                placeholderTextColor="#829AB1"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="default"
                returnKeyType="next"
                textContentType="username"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Senha</Text>
              <TextInput
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
                placeholder="Digite sua senha"
                placeholderTextColor="#829AB1"
                secureTextEntry
                returnKeyType="done"
                textContentType="password"
                style={styles.input}
                onSubmitEditing={handleSignIn}
              />
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={20} color="#A61B1B" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Entrar no EGap Mobile"
              disabled={isSubmitting}
              style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
              onPress={handleSignIn}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialIcons name="login" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Entrar</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },
  keyboardContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: 28,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoMark: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#1E4E79',
  },
  eyebrow: {
    color: '#627D98',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: '#102A43',
    fontSize: 34,
    fontWeight: '800',
  },
  form: {
    gap: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#334E68',
    fontSize: 14,
    fontWeight: '800',
  },
  input: {
    minHeight: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BCCCDC',
    backgroundColor: '#FFFFFF',
    color: '#102A43',
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 12,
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
  primaryButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 8,
    backgroundColor: '#1E4E79',
  },
  disabledButton: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
