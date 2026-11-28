import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>MyUroPal — Privacy Policy</Text>
        <Text style={styles.date}>Last updated: 5 July 2026 · Version 0.1 (pre-release / testing)</Text>

        <View style={styles.section}>
          <Text style={styles.heading}>Who we are</Text>
          <Text style={styles.text}>
            MyUroPal ("the app", "we", "us") is a reminder tool that helps urology clinicians set up follow-up reminders — for ureteric stents, nephrostomy changes, and PSA blood tests — which patients add to their own device calendar by scanning a QR code.
          </Text>
          <Text style={styles.text}>
            The data controller is <Text style={styles.bold}>Leo Kretzmer</Text>. For any privacy question or request, contact us at <Text style={styles.bold}>l.kretzmer@nhs.net</Text>.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>We do not store any patient-identifiable data</Text>
          <Text style={styles.text}>
            MyUroPal is designed so that <Text style={styles.bold}>no patient-identifiable data is ever stored by us</Text>. When a patient scans a QR code, the reminder is added to their own calendar on their own device. We do not receive, hold, or transmit any information that identifies a patient — no names, no contact details, and no record linking a person to a stent, nephrostomy, or PSA schedule.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>The only data we store</Text>
          <Text style={styles.text}>
            The only user data we store is a limited amount of <Text style={styles.bold}>clinician and technical data used solely for audit and development purposes</Text>, for example:
          </Text>
          <Text style={styles.text}>• <Text style={styles.bold}>Audit data</Text> — a non-identifiable record of app activity (such as when and what type of reminder was generated) so the service can be maintained and its use accounted for.</Text>
          <Text style={styles.text}>• <Text style={styles.bold}>Development data</Text> — basic technical and diagnostic information (e.g. app version, crash logs) to fix problems and improve the app.</Text>
          <Text style={styles.text}>
            This data is used only for audit and development. We do <Text style={styles.bold}>not</Text> sell it, use it for advertising, or repurpose it for anything else without asking you first.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>Legal basis (UK GDPR)</Text>
          <Text style={styles.text}>
            Because we do not store any patient-identifiable or health data, we do not process "special category" data under UK GDPR Article 9. For the limited clinician and technical data we do hold for audit and development, we rely on your <Text style={styles.bold}>consent</Text> and/or our <Text style={styles.bold}>legitimate interest</Text> in maintaining and improving the service. You can withdraw consent at any time by contacting us or by deleting the app and its data.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>How data is stored and protected</Text>
          <Text style={styles.text}>
            Data is held <Text style={styles.bold}>on Firebase (Google's secure cloud platform)</Text> and protected with appropriate technical and organisational measures. We keep data only as long as needed for the reminder service and then delete it. If a data breach affecting your information occurs, we will notify affected users in line with applicable law.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>Sharing</Text>
          <Text style={styles.text}>
            We do not share your data with third parties except where necessary to run the service (e.g. hosting providers acting on our instructions) or where required by law.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>Your rights</Text>
          <Text style={styles.text}>
            Under UK GDPR you can request access to, correction of, or deletion of your personal data, object to or restrict its processing, and request a copy of it. To exercise any of these, contact <Text style={styles.bold}>l.kretzmer@nhs.net</Text>. You also have the right to complain to the Information Commissioner's Office (ICO) at ico.org.uk.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.heading}>Changes</Text>
          <Text style={styles.text}>
            We may update this policy as the app develops. Material changes will be notified within the app or by email.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.disclaimer}>
            This is a pre-release policy for early testing. Because MyUroPal handles health-related data, it will need to be reviewed against MHRA guidelines before real-term data is used.
          </Text>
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
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
  },
  date: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  section: {
    gap: theme.spacing.sm,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
  },
  text: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
  },
  disclaimer: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginTop: theme.spacing.lg,
  },
});
