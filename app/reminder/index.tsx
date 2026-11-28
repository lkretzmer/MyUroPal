import { useRouter } from 'expo-router';
import { useMemo, useState, useEffect } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View, TextInput, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../constants/theme';
import { buildReminderICS, ReminderType, ReminderContent } from '../../utils/ics';
import { getCustomReminderTexts } from '../../utils/reminderStorage';

type Period = { label: string; days: number };

const periods: Period[] = [
  { label: '1 week', days: 7 },
  { label: '2 weeks', days: 14 },
  { label: '3 weeks', days: 21 },
  { label: '4 weeks', days: 28 },
  { label: '6 weeks', days: 42 },
  { label: '2 months', days: 60 },
  { label: '3 months', days: 91 },
  { label: '4 months', days: 122 },
  { label: '5 months', days: 152 },
  { label: '6 months', days: 183 },
  { label: '9 months', days: 274 },
  { label: '12 months', days: 365 },
  { label: '18 months', days: 548 },
  { label: '24 months', days: 730 },
];

const reminderTypes: { value: ReminderType; label: string; description: string }[] = [
  {
    value: 'stent',
    label: 'Stent / Nephrostomy',
    description: 'Reminder to confirm removal or contact hospital',
  },
  {
    value: 'psa',
    label: 'PSA Blood Test',
    description: 'Reminder to attend for blood test',
  },
];

export default function ReminderSetup() {
  const router = useRouter();
  const [reminderType, setReminderType] = useState<ReminderType>('stent');
  const [periodIndex, setPeriodIndex] = useState(7); // default 4 months
  const [customText, setCustomText] = useState<ReminderContent>({ summary: '', description: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [defaultTexts, setDefaultTexts] = useState<Record<ReminderType, ReminderContent>>({
    stent: { summary: '', description: '' },
    psa: { summary: '', description: '' },
  });

  useEffect(() => {
    loadDefaultTexts();
  }, []);

  useEffect(() => {
    // Reset custom text when reminder type changes
    if (!isEditing) {
      setCustomText(defaultTexts[reminderType]);
    }
  }, [reminderType, defaultTexts, isEditing]);

  const loadDefaultTexts = async () => {
    try {
      const texts = await getCustomReminderTexts();
      setDefaultTexts(texts);
      setCustomText(texts[reminderType]);
    } catch (e) {
      console.error('Failed to load default texts', e);
    }
  };

  const handleStartEditing = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setCustomText(defaultTexts[reminderType]);
  };

  const reminderDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + periods[periodIndex].days);
    return d;
  }, [periodIndex]);

  const formattedDate = reminderDate.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleGenerate = () => {
    const textToUse = isEditing ? customText : defaultTexts[reminderType];
    const ics = buildReminderICS(reminderType, reminderDate, textToUse);
    router.push({ pathname: '/reminder/qr', params: { ics, type: reminderType, date: formattedDate } });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.body}>
          <View style={styles.instructions}>
            <Text style={styles.instructionsText}>
              Set when the patient needs a reminder, then generate a QR code for the patient to scan with their phone.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Reminder Type</Text>
            <View style={styles.segmented}>
              {reminderTypes.map((rt) => {
                const active = reminderType === rt.value;
                return (
                  <TouchableOpacity
                    key={rt.value}
                    style={[styles.segment, active && styles.segmentActive]}
                    onPress={() => setReminderType(rt.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                      {rt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.helper}>
              {reminderTypes.find((r) => r.value === reminderType)?.description}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Reminder Period</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={periodIndex}
                onValueChange={(v) => setPeriodIndex(v)}
                itemStyle={styles.pickerItem}
              >
                {periods.map((p, i) => (
                  <Picker.Item key={p.label} label={p.label} value={i} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.preview}>
            <Text style={styles.previewLabel}>Reminder will be set for</Text>
            <Text style={styles.previewDate}>{formattedDate}</Text>
          </View>

          <View style={styles.textSection}>
            <View style={styles.textHeader}>
              <Text style={styles.textLabel}>Reminder Text</Text>
              {!isEditing ? (
                <TouchableOpacity onPress={handleStartEditing} style={styles.editTextButton}>
                  <Text style={styles.editTextButtonText}>Edit</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelEditButton}>
                  <Text style={styles.cancelEditButtonText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {isEditing ? (
              <View style={styles.editForm}>
                <Text style={styles.fieldLabel}>Summary</Text>
                <TextInput
                  style={styles.textInput}
                  value={customText.summary}
                  onChangeText={(text) => setCustomText(prev => ({ ...prev, summary: text }))}
                  placeholder="Reminder title"
                />
                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={customText.description}
                  onChangeText={(text) => setCustomText(prev => ({ ...prev, description: text }))}
                  placeholder="Reminder details"
                  multiline
                  numberOfLines={4}
                />
              </View>
            ) : (
              <View style={styles.textPreview}>
                <Text style={styles.previewTitle}>{(isEditing ? customText : defaultTexts[reminderType]).summary}</Text>
                <Text style={styles.previewDescription}>{(isEditing ? customText : defaultTexts[reminderType]).description}</Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} activeOpacity={0.85}>
            <Text style={styles.generateBtnText}>Generate QR Code</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  body: {
    gap: theme.spacing.xl,
  },
  instructions: {
    backgroundColor: theme.colors.accentLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  instructionsText: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  section: {
    gap: theme.spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: theme.colors.accent,
  },
  segmentLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  segmentLabelActive: {
    color: '#FFF',
  },
  helper: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    paddingHorizontal: theme.spacing.xs,
  },
  pickerWrap: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    height: Platform.OS === 'ios' ? 180 : 56,
    justifyContent: 'center',
  },
  pickerItem: {
    fontSize: 20,
    color: theme.colors.text,
  },
  preview: {
    backgroundColor: theme.colors.accentLight,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  previewDate: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.accent,
  },
  generateBtn: {
    backgroundColor: theme.colors.accent,
    paddingVertical: 18,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  generateBtnText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
  textSection: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  textHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editTextButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  editTextButtonText: {
    fontSize: 14,
    color: theme.colors.accent,
    fontWeight: '500',
  },
  cancelEditButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  cancelEditButtonText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  editForm: {
    gap: theme.spacing.sm,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  textInput: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    fontSize: 14,
    color: theme.colors.text,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  textPreview: {
    gap: theme.spacing.xs,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  previewDescription: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
});
