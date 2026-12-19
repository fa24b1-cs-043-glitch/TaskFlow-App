import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Field, Page } from '../components/ui';
import { useTaskData } from '../context/TaskContext';
import { useThemedStyles } from '../context/ThemeContext';

function BrandMark({ styles }) {
  return (
    <View style={styles.brandRow}>
      <View style={styles.brandMark}><Text style={styles.brandCheck}>✓</Text></View>
      <Text style={styles.brandName}>TaskFlow</Text>
    </View>
  );
}

export function WelcomeScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page contentStyle={styles.welcomePage}>
      <BrandMark styles={styles} />
      <View style={styles.hero}>
        <View style={styles.heroIllustration}>
          <View style={styles.heroTopLine} />
          <View style={styles.heroCheck}><Text style={styles.heroCheckText}>✓</Text></View>
          <View style={styles.heroLine} />
          <View style={[styles.heroLine, styles.heroLineShort]} />
          <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>3 tasks done today</Text></View>
        </View>
        <Text style={styles.welcomeTitle}>Make every day{'\n'}a little more <Text style={styles.blueText}>flowy.</Text></Text>
        <Text style={styles.welcomeSubtitle}>Your tasks, your team, and your best work — all in one calm place.</Text>
      </View>
      <View style={styles.welcomeActions}>
        <Button title="Get started" onPress={() => router.push('/sign-up')} />
        <Button title="I already have an account" variant="secondary" onPress={() => router.push('/login')} />
        <Text style={styles.legal}>Plan better. Do more. Feel good about it.</Text>
      </View>
    </Page>
  );
}

export function LoginScreen() {
  const styles = useThemedStyles(createStyles);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function submit() {
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setLoading(false);
    router.replace('/(tabs)');
  }

  return (
    <Page contentStyle={styles.authPage}>
      <BrandMark styles={styles} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Card style={styles.authCard}>
          <Text style={styles.authTitle}>Welcome back</Text>
          <Text style={styles.authSubtitle}>Sign in to pick up where you left off.</Text>
          <Field
            label="Email address"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (errors.email) setErrors((current) => ({ ...current, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.' }));
            }}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <Field
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (errors.password) setErrors((current) => ({ ...current, password: value.length >= 6 ? '' : 'Password must be at least 6 characters.' }));
            }}
            placeholder="Enter your password (6+ characters)"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />
          <Button title={loading ? 'Signing in…' : 'Sign in'} onPress={submit} style={styles.authButton} loading={loading} />
          <View style={styles.authFooter}>
            <Text style={styles.authSubtitle}>New to TaskFlow? </Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/sign-up')} style={styles.authLink}>
              <Text style={styles.linkText}>Create an account</Text>
            </Pressable>
          </View>
        </Card>
      </KeyboardAvoidingView>
    </Page>
  );
}

export function SignUpScreen() {
  const styles = useThemedStyles(createStyles);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const { updateProfile } = useTaskData();

  async function submit() {
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Unable to save the new profile.', error);
      Alert.alert('Could not create account', 'Please try again.');
    }
  }

  return (
    <Page contentStyle={styles.authPage}>
      <BrandMark styles={styles} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Card style={styles.authCard}>
          <Text style={styles.authTitle}>Create your account</Text>
          <Text style={styles.authSubtitle}>A more organized day starts here.</Text>
          <Field
            label="Your name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (errors.name) setErrors((current) => ({ ...current, name: value.trim().length >= 2 ? '' : 'Enter your name (at least 2 characters).' }));
            }}
            placeholder="e.g. Taylor Johnson"
            error={errors.name}
          />
          <Field
            label="Email address"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (errors.email) setErrors((current) => ({ ...current, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.' }));
            }}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <Field
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (errors.password) setErrors((current) => ({ ...current, password: value.length >= 6 ? '' : 'Password must be at least 6 characters.' }));
            }}
            placeholder="Create a password (6+ characters)"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />
          <Button title="Create account" onPress={submit} style={styles.authButton} />
          <View style={styles.authFooter}>
            <Text style={styles.authSubtitle}>Already have an account? </Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/login')} style={styles.authLink}>
              <Text style={styles.linkText}>Sign in</Text>
            </Pressable>
          </View>
        </Card>
      </KeyboardAvoidingView>
    </Page>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  welcomePage: { flexGrow: 1, justifyContent: 'space-between', paddingTop: 24, paddingBottom: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  brandCheck: { color: colors.white, fontWeight: '800', fontSize: 20 },
  brandName: { color: colors.ink, fontWeight: '800', fontSize: 20, letterSpacing: -0.5 },
  hero: { alignItems: 'center', gap: 18 },
  heroIllustration: { width: 230, height: 186, backgroundColor: colors.white, borderRadius: 28, borderColor: colors.line, borderWidth: 1, padding: 22, justifyContent: 'center', gap: 14, shadowColor: '#21385A', shadowOpacity: 0.08, shadowRadius: 20, elevation: 3 },
  heroTopLine: { width: 112, height: 10, borderRadius: 8, backgroundColor: '#DDE8FB' },
  heroCheck: { width: 32, height: 32, backgroundColor: colors.blue, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  heroCheckText: { color: colors.white, fontWeight: '700', fontSize: 18 },
  heroLine: { width: 145, height: 8, backgroundColor: '#E8EDF5', borderRadius: 8 },
  heroLineShort: { width: 98 },
  heroBadge: { position: 'absolute', right: -24, bottom: 24, backgroundColor: '#E0F5ED', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14 },
  heroBadgeText: { color: '#126B4B', fontWeight: '600', fontSize: 14 },
  welcomeTitle: { textAlign: 'center', color: colors.ink, fontSize: 34, lineHeight: 41, letterSpacing: -0.9, fontWeight: '800' },
  blueText: { color: colors.blue },
  welcomeSubtitle: { color: colors.muted, fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 310 },
  welcomeActions: { gap: 12 },
  legal: { color: colors.muted, textAlign: 'center', fontSize: 14, marginTop: 4 },
  authPage: { flexGrow: 1, paddingTop: 24, gap: 36 },
  authCard: { gap: 18, padding: 20 },
  authTitle: { fontSize: 25, color: colors.ink, fontWeight: '700' },
  authSubtitle: { fontSize: 15, lineHeight: 21, color: colors.muted },
  authButton: { marginTop: 3 },
  authFooter: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  authLink: { minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.blue, fontSize: 15, fontWeight: '700' },
  });
}
