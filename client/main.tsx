import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import LoginScreen from './login';
import AppDashboard from './App';
import { getAuthToken } from './services/auth-storage';
import InstallPromptBanner from './interfaces/install-prompt-banner';

export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getAuthToken();
      setIsAuthenticated(Boolean(token));
      setLoading(false);
    };

    checkAuth();

    const interval = setInterval(() => {
      spinValue.setValue(0);
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 3000);

    return () => clearInterval(interval);
  }, [spinValue]);

  if (loading) {
    return (
      <View style={styles.appContainer}>
        <InstallPromptBanner />
      </View>
    );
  }

  if (isAuthenticated) {
    return (
      <View style={styles.appContainer}>
        <InstallPromptBanner />
        <AppDashboard />
      </View>
    );
  }

  if (showLogin) {
    return (
      <View style={styles.appContainer}>
        <InstallPromptBanner />
        <LoginScreen onLoginSuccess={() => setIsAuthenticated(true)} />
      </View>
    );
  }

  const rotate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.appContainer}>
      <InstallPromptBanner />
      <View style={styles.container}>
        <Text style={styles.title}>Bem vindo ao Gym Files!</Text>

        <Pressable
          style={styles.button}
          onPress={() => setShowLogin(true)}
          accessibilityRole="button"
        >
          <Animated.View style={{ transform: [{ rotate }] }}>
            <MaterialIcons name="fitness-center" size={48} color="#fff" />
          </Animated.View>
        </Pressable>

        <Text style={styles.helperText}>Clique para prosseguir</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  appContainer: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2563eb',
    width: 92,
    height: 92,
    borderRadius: 46,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  helperText: {
    fontSize: 14,
    color: '#6b7280',
  },
});
