import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

const THEME_STORAGE_KEY = 'taskflow-dark-mode';
const ThemeContext = createContext(null);

export const lightColors = {
  blue: '#2864E8',
  blueDark: '#1749B4',
  bluePale: '#EAF1FF',
  ink: '#17243A',
  muted: '#475569',
  line: '#E4EAF2',
  canvas: '#F5F8FC',
  white: '#FFFFFF',
  green: '#178A63',
  red: '#B42332',
  onBlue: '#FFFFFF',
  dangerBackground: '#FCE8EB',
  progressTrack: '#7297EE',
  progressFill: '#FFFFFF',
};

export const darkColors = {
  blue: '#8CB1FF',
  blueDark: '#C0D4FF',
  bluePale: '#25395A',
  ink: '#F1F5F9',
  muted: '#BCC7D6',
  line: '#35445A',
  canvas: '#101827',
  white: '#1D2939',
  green: '#58D4A2',
  red: '#FF909A',
  onBlue: '#10203B',
  dangerBackground: '#4B2833',
  progressTrack: '#5D82BB',
  progressFill: '#10203B',
};

export function ThemeProvider({ children }) {
  const [darkMode, setDarkModeState] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTheme() {
      try {
        const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (active && savedMode !== null) setDarkModeState(JSON.parse(savedMode));
      } catch (error) {
        console.error('Unable to load TaskFlow theme preference.', error);
        Alert.alert('Theme unavailable', 'TaskFlow will use its light appearance for now.');
      } finally {
        if (active) setReady(true);
      }
    }
    loadTheme();
    return () => {
      active = false;
    };
  }, []);

  const setDarkMode = useCallback(async (enabled) => {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(enabled));
    setDarkModeState(enabled);
  }, []);

  const colors = darkMode ? darkColors : lightColors;
  const value = useMemo(() => ({ darkMode, setDarkMode, colors }), [darkMode, setDarkMode, colors]);

  if (!ready) {
    return <View style={styles.loading}><ActivityIndicator color={lightColors.blue} size="large" /></View>;
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider.');
  return context;
}

export function useThemedStyles(createStyles) {
  const { colors } = useTheme();
  return useMemo(() => StyleSheet.create(createStyles(colors)), [colors, createStyles]);
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: lightColors.canvas },
});
