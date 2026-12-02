import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isInstalled() {
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  const isStandalone = typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  return isStandalone ||
    navigatorWithStandalone.standalone === true;
}

function getInstallInstructions() {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const isAppleMobile = /iphone|ipad|ipod/.test(userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

  if (isAppleMobile) {
    return 'Toque em Compartilhar e escolha "Adicionar à Tela de Início".';
  }
  if (/android/.test(userAgent)) {
    return 'Abra o menu do navegador e toque em "Instalar app" ou "Adicionar à tela inicial".';
  }
  return 'Use "Instalar Gym Files" na barra de endereços ou no menu do navegador.';
}

export default function InstallPromptBanner() {
  const [visible, setVisible] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || isInstalled()) {
      return;
    }

    setVisible(true);

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => setVisible(false);

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstructions((current) => !current);
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === 'accepted') {
        setVisible(false);
      }
    } catch (error) {
      console.error('Não foi possível iniciar a instalação do Gym Files:', error);
      setInstallPrompt(null);
      setShowInstructions(true);
    }
  };

  if (!visible || Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={styles.banner}>
      <View style={styles.message}>
        <Text style={styles.title}>Instale o Gym Files</Text>
        <Text style={styles.description}>
          Adicione o aplicativo à tela inicial para abrir mais rápido.
        </Text>
        {showInstructions && (
          <Text style={styles.instructions}>{getInstallInstructions()}</Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={handleInstall}
        style={styles.installButton}
      >
        <Text style={styles.installButtonText}>
          {installPrompt ? 'Instalar' : showInstructions ? 'Fechar' : 'Como instalar'}
        </Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Fechar aviso de instalação"
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => setVisible(false)}
        style={styles.closeButton}
      >
        <Text style={styles.closeButtonText}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderBottomColor: '#bfdbfe',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
  },
  message: { flex: 1 },
  title: { color: '#1e3a8a', fontSize: 14, fontWeight: '700' },
  description: { color: '#334155', fontSize: 12, marginTop: 2 },
  instructions: { color: '#1e3a8a', fontSize: 12, marginTop: 4 },
  installButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  installButtonText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  closeButton: { marginLeft: 4, paddingHorizontal: 2, paddingVertical: 4 },
  closeButtonText: { color: '#64748b', fontSize: 20, lineHeight: 22 },
});
