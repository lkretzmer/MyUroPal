import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReminderType, ReminderContent, getDefaultReminderContent } from './ics';

const STORAGE_KEY = 'customReminderTexts';

export async function getCustomReminderTexts(): Promise<Record<ReminderType, ReminderContent>> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load custom reminder texts', e);
  }
  return getDefaultReminderContent();
}

export async function saveCustomReminderText(
  type: ReminderType,
  content: ReminderContent
): Promise<void> {
  try {
    const current = await getCustomReminderTexts();
    current[type] = content;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch (e) {
    console.error('Failed to save custom reminder text', e);
    throw e;
  }
}

export async function resetToDefaults(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to reset reminder texts', e);
    throw e;
  }
}
