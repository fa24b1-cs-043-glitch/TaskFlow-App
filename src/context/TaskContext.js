import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { initialTasks } from '../data/seed';
import { useTheme } from './ThemeContext';

const STORAGE_KEY = 'taskflow-data-v1';
const TaskContext = createContext(null);
const initialProfile = { name: 'Taylor Johnson', email: 'taylor@taskflow.app' };

export function TaskProvider({ children }) {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState(initialTasks);
  const [profile, setProfile] = useState(initialProfile);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed.tasks) && active) setTasks(parsed.tasks);
          if (parsed.profile && active) setProfile(parsed.profile);
        } else {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks: initialTasks, profile: initialProfile }));
        }
      } catch (error) {
        console.error('Unable to load TaskFlow data from local storage.', error);
        Alert.alert('Storage unavailable', 'Your starter tasks are available, but changes may not be saved.');
      } finally {
        if (active) setReady(true);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const save = useCallback(async (nextTasks, nextProfile) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks: nextTasks, profile: nextProfile }));
    setTasks(nextTasks);
    setProfile(nextProfile);
  }, []);

  const value = useMemo(() => ({
    tasks,
    profile,
    ready,
    createTask: async (task) => {
      const next = [{ ...task, id: `task-${Date.now()}`, completed: false }, ...tasks];
      await save(next, profile);
      return next[0];
    },
    updateTask: async (id, updates) => {
      const next = tasks.map((task) => task.id === id ? { ...task, ...updates } : task);
      await save(next, profile);
    },
    deleteTask: async (id) => {
      await save(tasks.filter((task) => task.id !== id), profile);
    },
    refreshTasks: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored === null) return;
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed.tasks)) throw new Error('Stored task data is invalid.');
      setTasks(parsed.tasks);
      if (parsed.profile) setProfile(parsed.profile);
    },
    toggleTask: async (id) => {
      const next = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
      await save(next, profile);
    },
    updateProfile: async (updates) => {
      await save(tasks, { ...profile, ...updates });
    },
  }), [tasks, profile, ready, save]);

  return (
    <TaskContext.Provider value={value}>
      {ready ? children : (
        <View style={[styles.loading, { backgroundColor: colors.canvas }]}>
          <ActivityIndicator color={colors.blue} size="large" />
          <Text style={[styles.loadingText, { color: colors.ink }]}>Loading your workspace…</Text>
        </View>
      )}
    </TaskContext.Provider>
  );
}

export function useTaskData() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTaskData must be used within a TaskProvider.');
  return context;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: '#F5F8FC' },
  loadingText: { color: '#17243A', fontSize: 15, fontWeight: '600' },
});
