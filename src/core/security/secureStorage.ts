import * as Keychain from 'react-native-keychain';

const SERVICE = 'com.aeonbank.session';

const strictOptions: Keychain.SetOptions = {
  service: SERVICE,
  accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
};

const softOptions: Keychain.SetOptions = {
  service: SERVICE,
  accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  securityLevel: Keychain.SECURITY_LEVEL.ANY,
};

export type SecureStorageReason =
  | 'no_hardware'
  | 'no_passcode'
  | 'biometry_locked'
  | 'unknown';

export class SecureStorageError extends Error {
  constructor(public reason: SecureStorageReason, message: string, public cause?: unknown) {
    super(message);
    this.name = 'SecureStorageError';
  }
}

export interface SessionPayload {
  token: string;
  refreshToken?: string;
  userId: string;
  issuedAt: number;
}

function classify(err: unknown): SecureStorageReason {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  if (msg.includes('passcode') || msg.includes('lockscreen') || msg.includes('not set up')) {
    return 'no_passcode';
  }
  if (msg.includes('biometr') || msg.includes('lockout')) {
    return 'biometry_locked';
  }
  if (msg.includes('strongbox') || msg.includes('hardware') || msg.includes('keystore')) {
    return 'no_hardware';
  }
  return 'unknown';
}

export function explain(reason: SecureStorageReason): { title: string; message: string } {
  switch (reason) {
    case 'no_passcode':
      return {
        title: 'Device not protected',
        message:
          'Please set up a device PIN, pattern, or biometric in your phone settings before signing in. AEON Bank requires a protected device to store your session safely.',
      };
    case 'biometry_locked':
      return {
        title: 'Biometrics locked',
        message:
          'Too many failed biometric attempts. Unlock your device with your PIN/passcode and try again.',
      };
    case 'no_hardware':
      return {
        title: 'Using software-protected storage',
        message:
          'Your device does not have a hardware-backed key store (this is common on emulators). Your session has been stored using software encryption instead.',
      };
    case 'unknown':
    default:
      return {
        title: 'Sign-in storage failed',
        message:
          'AEON Bank could not save your session to secure storage. If this keeps happening, restart the app or reinstall.',
      };
  }
}

async function trySave(value: string): Promise<{ usedSoftFallback: boolean }> {
  try {
    await Keychain.setGenericPassword('session', value, strictOptions);
    return { usedSoftFallback: false };
  } catch {
    try {
      await Keychain.setGenericPassword('session', value, softOptions);
      return { usedSoftFallback: true };
    } catch (softErr) {
      throw new SecureStorageError(classify(softErr), 'Failed to write session', softErr);
    }
  }
}

export const secureStorage = {
  async warmUp(): Promise<void> {
    try {
      await Keychain.getSupportedBiometryType();
    } catch {
    }
  },

  async saveSession(payload: SessionPayload): Promise<{ usedSoftFallback: boolean }> {
    return trySave(JSON.stringify(payload));
  },

  async getSession(): Promise<SessionPayload | null> {
    try {
      const result = await Keychain.getGenericPassword({ service: SERVICE });
      if (!result) {
        return null;
      }
      return JSON.parse(result.password) as SessionPayload;
    } catch (err) {
      if (err instanceof SyntaxError) {
        await Keychain.resetGenericPassword({ service: SERVICE }).catch(() => undefined);
        return null;
      }
      throw new SecureStorageError(classify(err), 'Failed to read session', err);
    }
  },

  async clear(): Promise<void> {
    await Keychain.resetGenericPassword({ service: SERVICE }).catch(() => undefined);
  },

  async hasBiometricSupport(): Promise<boolean> {
    try {
      const supported = await Keychain.getSupportedBiometryType();
      return supported !== null;
    } catch {
      return false;
    }
  },
};
