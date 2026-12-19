import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tabIcons = {
  index: '⌂',
  tasks: '☑',
  calendar: '▦',
  team: '♧',
  profile: '◉',
};

const tabLabels = {
  index: 'Dashboard',
  tasks: 'Tasks',
  calendar: 'Calendar',
  team: 'Team',
  profile: 'Profile',
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#475569',
        tabBarLabel: ({ color, focused }) => (
          <Text style={[styles.label, { color, fontWeight: focused ? '700' : '500' }]}>
            {tabLabels[route.name]}
          </Text>
        ),
        tabBarIconStyle: { marginTop: 4 },
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom + 4,
          borderTopColor: '#CBD5E1',
          borderTopWidth: StyleSheet.hairlineWidth,
          backgroundColor: '#FFFFFF',
        },
        tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconPill, focused && styles.iconPillActive]}>
            <Text style={{ color, fontSize: 21 }}>{tabIcons[route.name]}</Text>
          </View>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="team" options={{ title: 'Team' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, marginBottom: 0 },
  iconPill: { minWidth: 42, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconPillActive: { backgroundColor: '#EAF1FF' },
});
