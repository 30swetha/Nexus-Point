import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function OnboardingLogin() {
  const router = useRouter();
  const scheme = useColorScheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    
    setError('');
    setLoading(true);
    // Simulate login delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
    
    // Route to profession selection
    router.push({
      pathname: '/(auth)/profession',
      params: { name: email.split('@')[0], email },
    });
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    // Simulate Google SSO popup delay
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setGoogleLoading(false);
    
    // Route to profession selection with prefilled mock info
    router.push({
      pathname: '/(auth)/profession',
      params: { name: 'Alex Carter', email: 'alex.carter@nexus.com' },
    });
  };

  const isDark = scheme === 'dark';
  const inputBgColor = isDark ? '#1E293B' : '#FFFFFF';
  const borderFocusColor = '#6366F1';
  const borderDefaultColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <ThemedText style={styles.title} type="subtitle">
                Welcome back
              </ThemedText>
              <ThemedText style={styles.subtitle} type="small" themeColor="textSecondary">
                Enter your details to access your workspace.
              </ThemedText>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Email Address
                </ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: inputBgColor,
                      borderColor: emailFocused ? borderFocusColor : borderDefaultColor,
                      color: isDark ? '#FFFFFF' : '#000000',
                    },
                  ]}
                  placeholder="name@example.com"
                  placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (error) setError('');
                  }}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={styles.label} type="smallBold" themeColor="textSecondary">
                  Password
                </ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: inputBgColor,
                      borderColor: passFocused ? borderFocusColor : borderDefaultColor,
                      color: isDark ? '#FFFFFF' : '#000000',
                    },
                  ]}
                  placeholder="••••••••"
                  placeholderTextColor={isDark ? '#4B5563' : '#9CA3AF'}
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (error) setError('');
                  }}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {error ? (
                <ThemedText type="code" style={styles.errorText}>
                  ⚠️ {error}
                </ThemedText>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  styles.loginButton,
                  { backgroundColor: '#6366F1' },
                  pressed && styles.pressed,
                ]}
                onPress={handleEmailLogin}
                disabled={loading || googleLoading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <ThemedText style={styles.loginButtonText} type="smallBold">
                    Sign In
                  </ThemedText>
                )}
              </Pressable>

              <View style={styles.dividerRow}>
                <View style={[styles.dividerLine, { backgroundColor: borderDefaultColor }]} />
                <ThemedText style={styles.dividerText} type="code" themeColor="textSecondary">
                  OR
                </ThemedText>
                <View style={[styles.dividerLine, { backgroundColor: borderDefaultColor }]} />
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.googleButton,
                  {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    borderColor: borderDefaultColor,
                  },
                  pressed && styles.pressed,
                ]}
                onPress={handleGoogleLogin}
                disabled={loading || googleLoading}
              >
                {googleLoading ? (
                  <ActivityIndicator size="small" color="#6366F1" />
                ) : (
                  <>
                    <SymbolView name="sparkles" tintColor="#F59E0B" size={14} />
                    <ThemedText style={styles.googleButtonText} type="smallBold">
                      Continue with Google
                    </ThemedText>
                  </>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.five,
    justifyContent: 'center',
    paddingVertical: Spacing.four,
  },
  header: {
    marginBottom: Spacing.five,
    gap: Spacing.one,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: 'Sora_400Regular',
    fontSize: 15,
  },
  form: {
    gap: Spacing.three,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Sora_600SemiBold',
  },
  input: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontFamily: 'Sora_400Regular',
    fontSize: 14,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: Spacing.one,
  },
  loginButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.two,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.two,
    gap: Spacing.three,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
  },
  googleButton: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  googleButtonText: {
    fontSize: 14,
    fontFamily: 'Sora_600SemiBold',
  },
  pressed: {
    opacity: 0.8,
  },
});
