import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleBarcodeScanned = useCallback((result: BarcodeScanningResult) => {
    if (scanned) {
      return;
    }

    setScanned(true);
    router.replace({
      pathname: '/bens',
      params: {
        plaqueta: result.data,
      },
    });
  }, [scanned]);

  if (!permission) {
    return <View style={styles.permissionContainer} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>Permissao da camera</Text>
        <Text style={styles.permissionText}>
          A leitura da plaqueta patrimonial usa a camera do aparelho.
        </Text>
        <Pressable style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.primaryButtonText}>Permitir camera</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['code128', 'code39', 'code93', 'ean13', 'ean8', 'itf14', 'qr'],
        }}
      />
      <SafeAreaView style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>Ler plaqueta</Text>
          <Pressable style={styles.closeButton} onPress={() => router.back()}>
            <Text style={styles.closeButtonText}>Fechar</Text>
          </Pressable>
        </View>
        <View style={styles.frame}>
          <View style={styles.frameLine} />
        </View>
        <Text style={styles.hint}>Centralize o codigo de barras dentro da area de leitura.</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  closeButton: {
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  frame: {
    alignSelf: 'center',
    width: '88%',
    maxWidth: 420,
    aspectRatio: 1.8,
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  frameLine: {
    height: 2,
    marginHorizontal: 20,
    backgroundColor: '#2FB344',
  },
  hint: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: '#F4F7FA',
    padding: 24,
  },
  permissionTitle: {
    color: '#102A43',
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  permissionText: {
    color: '#52616B',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  primaryButton: {
    borderRadius: 8,
    backgroundColor: '#1E4E79',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
