import JailMonkey from 'jail-monkey';

export interface IntegrityReport {
  isJailBroken: boolean;
  isDebuggedMode: boolean;
  hookDetected: boolean;
  onExternalStorage: boolean;
  canMockLocation: boolean;

  trusted: boolean;
}

export async function checkDeviceIntegrity(): Promise<IntegrityReport> {
  const [isJailBroken, isDebuggedMode, hookDetected, onExternalStorage, canMockLocation] = await Promise.all([
    Promise.resolve(JailMonkey.isJailBroken()),
    JailMonkey.isDebuggedMode(),
    Promise.resolve(JailMonkey.hookDetected()),
    Promise.resolve(JailMonkey.isOnExternalStorage()),
    Promise.resolve(JailMonkey.canMockLocation()),
  ]);

  const trusted = !isJailBroken && !hookDetected && !onExternalStorage;

  return {
    isJailBroken,
    isDebuggedMode,
    hookDetected,
    onExternalStorage,
    canMockLocation,
    trusted,
  };
}
