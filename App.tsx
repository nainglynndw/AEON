import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  CaptureEventType,
  CaptureProtection,
  CaptureProtectionProvider,
  useCaptureProtection,
} from 'react-native-capture-protection';

import {
  useAppStore,
  useIsAuthenticated,
  useIsBootstrapping,
} from './src/features/transactions/presentation/store/transactionStore';
import { BiometricLoginScreen } from './src/features/auth/presentation/BiometricLoginScreen';
import { DashboardScreen } from './src/features/dashboard/presentation/DashboardScreen';
import { TransactionListScreen } from './src/features/transactions/presentation/screens/TransactionListScreen';
import { TransactionDetailScreen } from './src/features/transactions/presentation/screens/TransactionDetailScreen';
import type { RootStackParamList } from './src/core/navigation/types';
import { checkDeviceIntegrity, secureStorage, useSessionTimeout } from './src/core/security';
import { COLORS } from './src/core/theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppShell(): React.JSX.Element {
  const isAuthenticated = useIsAuthenticated();
  const isBootstrapping = useIsBootstrapping();
  const bootstrapSession = useAppStore((s) => s.bootstrapSession);
  const resetSession = useAppStore((s) => s.resetSession);
  const [integrityChecked, setIntegrityChecked] = useState(false);
  const { status } = useCaptureProtection();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const report = await checkDeviceIntegrity();
        if (cancelled) {
          return;
        }
        if (!report.trusted) {
          Alert.alert(
            'Untrusted device',
            'For your safety, AEON Bank cannot run on rooted, jailbroken, or tampered devices.',
            [{ text: 'Exit', style: 'destructive' }],
            { cancelable: false },
          );
          if (!__DEV__) {
            return;
          }
        }
        if (!__DEV__ && report.isDebuggedMode) {
          Alert.alert(
            'Debugging not allowed',
            'AEON Bank cannot run while a debugger is attached.',
            [{ text: 'Exit', style: 'destructive' }],
            { cancelable: false },
          );
          return;
        }
      } catch {
        if (!__DEV__) {
          return;
        }
      } finally {
        if (!cancelled) {
          setIntegrityChecked(true);
        }
      }
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!integrityChecked) {
      return;
    }
    secureStorage
      .warmUp()
      .catch(() => undefined)
      .finally(() => {
        bootstrapSession().catch(() => undefined);
      });
  }, [bootstrapSession, integrityChecked]);

  useEffect(() => {
    if (!integrityChecked) {
      return;
    }
    CaptureProtection.prevent({
      screenshot: true,
      record: true,
      appSwitcher: true,
    })
      .then(() => CaptureProtection.protectionStatus())
      .then((s) => {
        console.warn('[AEON] capture-protection enabled, status =', JSON.stringify(s));
      })
      .catch((err) => {
        console.warn('[AEON] capture-protection FAILED to enable:', err);
      });
  }, [integrityChecked]);

  useEffect(() => {
    if (status === CaptureEventType.CAPTURED) {
      Alert.alert(
        'Screenshot detected',
        'For your security, screenshots of AEON Bank are blocked. The captured image will be blank.',
      );
    } else if (status === CaptureEventType.RECORDING) {
      Alert.alert(
        'Screen recording detected',
        'AEON Bank is hidden from screen recordings to protect your information.',
      );
    }
  }, [status]);

  const handleSessionTimeout = useCallback(() => {
    resetSession()
      .catch(() => undefined)
      .finally(() => {
        Alert.alert('Session ended', 'You have been signed out due to inactivity.');
      });
  }, [resetSession]);

  useSessionTimeout(handleSessionTimeout, isAuthenticated);

  if (!integrityChecked || isBootstrapping) {
    return (
      <View style={styles.bootstrapContainer}>
        <ActivityIndicator color={COLORS.secondary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={BiometricLoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="TransactionsList" component={TransactionListScreen} />
            <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <CaptureProtectionProvider>
        <AppShell />
      </CaptureProtectionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bootstrapContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
