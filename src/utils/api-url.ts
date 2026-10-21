import Constants from 'expo-constants';
import { Platform } from 'react-native';

function devServerOrigin(): string | null {
  const experienceUrl = Constants.experienceUrl;
  if (!experienceUrl) return null;

  const httpUrl = experienceUrl.replace(/^exp:\/\//, 'http://');
  try {
    const url = new URL(httpUrl);
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

export function generateAPIUrl(relativePath: string): string {
  const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configured) {
    return `${configured.replace(/\/$/, '')}${path}`;
  }

  if (Platform.OS === 'web') {
    return path;
  }

  const origin = devServerOrigin();
  if (origin) {
    return `${origin}${path}`;
  }

  throw new Error('Set EXPO_PUBLIC_API_BASE_URL to the hosted API origin.');
}
