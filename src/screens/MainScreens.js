import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Avatar, Button, Card, Field, Heading, Page, TaskRow } from '../components/ui';
import { useTaskData } from '../context/TaskContext';
import { useTheme, useThemedStyles } from '../context/ThemeContext';
import { teamMembers } from '../data/seed';

const today = () => new Date().toISOString().slice(0, 10);
const openTask = (id) => router.push({ pathname: '/task-details', params: { id } });

export function DashboardScreen() {
  const { tasks, profile, toggleTask } = useTaskData();
  const styles = useThemedStyles(createStyles);
  const completed = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? completed / tasks.length : 0;
  const todayTasks = tasks.filter((task) => task.dueDate === today()).slice(0, 3);

  async function handleToggle(id) {
    try {
      await toggleTask(id);
      Alert.alert('Task updated', 'Your task status has been saved.');
    } catch (error) {
      console.error('Unable to update task status.', error);
      Alert.alert('Could not update task', 'Please try again.');
    }
  }

  return (
    <Page>
      <Heading
        title={profile.name}
        subtitle="Here's what's on your plate today."
        right={<Pressable accessibilityRole="button" accessibilityLabel="Open settings" onPress={() => router.push('/settings')} style={styles.iconButton}><Text style={styles.iconText}>⚙</Text></Pressable>}
      />
      <Card style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.cardEyebrow}>YOUR PROGRESS</Text>
            <Text style={styles.progressTitle}>{completed} of {tasks.length} tasks completed</Text>
          </View>
          <View style={styles.progressCircle}><Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text></View>
        </View>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
        <Text style={styles.progressHint}>Keep it up — you&apos;re making great progress.</Text>
      </Card>
      <View style={styles.quickStats}>
        <Card style={styles.statCard}><Text style={styles.statNumber}>{tasks.filter((task) => !task.completed).length}</Text><Text style={styles.statLabel}>To do</Text></Card>
        <Card style={styles.statCard}><Text style={styles.statNumber}>{tasks.filter((task) => task.priority === 'High' && !task.completed).length}</Text><Text style={styles.statLabel}>High priority</Text></Card>
      </View>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Today&apos;s tasks</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/tasks')} style={styles.linkButton}><Text style={styles.linkButtonText}>See all</Text></Pressable>
      </View>
      <Card style={styles.taskCard}>
        {todayTasks.length ? todayTasks.map((task, index) => (
          <View key={task.id}>
            {index ? <View style={styles.divider} /> : null}
            <TaskRow task={task} onPress={() => openTask(task.id)} onToggle={() => handleToggle(task.id)} compact />
          </View>
        )) : <Text style={styles.emptyText}>Nothing due today. Enjoy the breathing room!</Text>}
      </Card>
      <Button title="+  Add a task" onPress={() => router.push('/task-form')} />
      <Card style={styles.teamCard}>
        <View style={styles.sectionHeading}>
          <View><Text style={styles.sectionTitle}>Your team</Text><Text style={styles.helperText}>Good work happens together.</Text></View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/team')} style={styles.linkButton}><Text style={styles.linkButtonText}>View all</Text></Pressable>
        </View>
        <View style={styles.avatarStack}>{teamMembers.slice(0, 4).map((member) => <Avatar key={member.name} initials={member.initials} backgroundColor={member.color} size={38} />)}</View>
      </Card>
    </Page>
  );
}

export function CalendarScreen() {
  const { tasks, toggleTask } = useTaskData();
  const styles = useThemedStyles(createStyles);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(today());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const selectedTasks = tasks.filter((task) => task.dueDate === selected);
  const monthTitle = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  function shiftMonth(amount) {
    const nextMonth = new Date(year, monthIndex + amount, 1);
    setMonth(nextMonth);
    setSelected(`${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-01`);
  }

  async function handleToggle(id) {
    try {
      await toggleTask(id);
      Alert.alert('Task updated', 'Your task status has been saved.');
    } catch (error) {
      console.error('Unable to update task status.', error);
      Alert.alert('Could not update task', 'Please try again.');
    }
  }

  return (
    <Page>
      <Heading title="Calendar" subtitle="See what's coming up." />
      <Card style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => shiftMonth(-1)} style={styles.monthArrow}><Text style={styles.arrowText}>‹</Text></Pressable>
          <Text style={styles.monthTitle}>{monthTitle}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => shiftMonth(1)} style={styles.monthArrow}><Text style={styles.arrowText}>›</Text></Pressable>
        </View>
        <View style={styles.weekRow}>{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => <Text key={day} style={styles.weekDay}>{day}</Text>)}</View>
        <View style={styles.calendarGrid}>
          {cells.map((day, index) => {
            if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;
            const dateKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasTasks = tasks.some((task) => task.dueDate === dateKey);
            return (
              <Pressable
                key={dateKey}
                accessibilityRole="button"
                accessibilityLabel={new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                accessibilityState={{ selected: selected === dateKey }}
                onPress={() => setSelected(dateKey)}
                style={styles.dayCell}
              >
                <View style={[styles.dayNumberWrap, selected === dateKey && styles.daySelected, dateKey === today() && selected !== dateKey && styles.dayToday]}>
                  <Text style={[styles.dayNumber, selected === dateKey && styles.daySelectedText]}>{day}</Text>
                </View>
                {hasTasks ? <View style={[styles.dayDot, selected === dateKey && styles.dayDotSelected]} /> : <View style={styles.dayDotPlaceholder} />}
              </Pressable>
            );
          })}
        </View>
      </Card>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{new Date(`${selected}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/task-form', params: { date: selected } })} style={styles.linkButton}><Text style={styles.linkButtonText}>+ Add</Text></Pressable>
      </View>
      <Card style={styles.taskCard}>
        {selectedTasks.length ? selectedTasks.map((task) => <TaskRow key={task.id} task={task} onPress={() => openTask(task.id)} onToggle={() => handleToggle(task.id)} compact />) : <Text style={styles.emptyText}>No tasks planned for this day.</Text>}
      </Card>
    </Page>
  );
}

export function TeamScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <Page>
      <Heading title="Team members" subtitle="A great team makes great things happen." />
      <Card style={styles.teamSummary}>
        <Text style={styles.statNumber}>{teamMembers.length}</Text>
        <Text style={styles.statLabel}>people on your team</Text>
        <Button title="＋  Invite a teammate" onPress={() => Alert.alert('Invite sent', 'Your teammate will receive an invitation soon.')} style={styles.inviteButton} />
      </Card>
      <View style={styles.memberList}>
        {teamMembers.map((member, index) => (
          <Card key={member.name} style={styles.memberCard}>
            <Avatar initials={member.initials} backgroundColor={member.color} />
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberRole}>{member.role}</Text>
            </View>
            <View style={[styles.onlineDot, index !== 0 && styles.offlineDot]} />
          </Card>
        ))}
      </View>
    </Page>
  );
}

export function ProfileScreen() {
  const { profile, updateProfile } = useTaskData();
  const styles = useThemedStyles(createStyles);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  async function saveProfile() {
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Check your details', 'Enter your name and a valid email address.');
      return;
    }
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      Alert.alert('Profile updated', 'Your account details have been saved.');
    } catch (error) {
      console.error('Unable to update profile.', error);
      Alert.alert('Could not update profile', 'Please try again.');
    }
  }

  return (
    <Page>
      <Heading title="Profile" subtitle="Your account, all in one place." right={<Pressable accessibilityRole="button" accessibilityLabel="Open settings" onPress={() => router.push('/settings')} style={styles.iconButton}><Text style={styles.iconText}>⚙</Text></Pressable>} />
      <Card style={styles.profileHero}>
        <Avatar initials={profile.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()} size={74} />
        <Text style={styles.profileName}>{profile.name}</Text>
        <Text style={styles.profileEmail}>{profile.email}</Text>
        <View style={styles.memberPill}><Text style={styles.memberPillText}>Team member</Text></View>
      </Card>
      <Card style={styles.profileDetails}>
        <Text style={styles.sectionTitle}>Account details</Text>
        <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
        <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
      </Card>
      <Button title="Save profile" onPress={saveProfile} />
    </Page>
  );
}

export function SettingsScreen() {
  const { colors, darkMode, setDarkMode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [reminders, setReminders] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);

  async function togglePreference(key, value, setter) {
    try {
      await AsyncStorage.setItem(`taskflow-${key}`, JSON.stringify(value));
      setter(value);
    } catch (error) {
      console.error(`Unable to update ${key} preference.`, error);
      Alert.alert('Could not save setting', 'Please try again.');
    }
  }

  async function toggleDarkMode(value) {
    try {
      await setDarkMode(value);
    } catch (error) {
      console.error('Unable to update dark mode preference.', error);
      Alert.alert('Could not save setting', 'Please try again.');
    }
  }

  React.useEffect(() => {
    let active = true;
    async function loadPreferences() {
      try {
        const [savedReminders, savedSummary] = await Promise.all([
          AsyncStorage.getItem('taskflow-reminders'),
          AsyncStorage.getItem('taskflow-weekly-summary'),
        ]);
        if (active && savedReminders !== null) setReminders(JSON.parse(savedReminders));
        if (active && savedSummary !== null) setWeeklySummary(JSON.parse(savedSummary));
      } catch (error) {
        console.error('Unable to load TaskFlow preferences.', error);
        Alert.alert('Settings unavailable', 'Your current preferences could not be loaded.');
      }
    }
    loadPreferences();
    return () => { active = false; };
  }, []);

  function logout() {
    Alert.alert('Log out?', 'You can sign back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => router.replace('/welcome') },
    ]);
  }

  return (
    <Page>
      <Heading title="Settings" subtitle="Make TaskFlow work for you." />
      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <SettingRow styles={styles} colors={colors} label="Task reminders" detail="A nudge before a task is due" value={reminders} onValueChange={(value) => togglePreference('reminders', value, setReminders)} />
        <View style={styles.divider} />
        <SettingRow styles={styles} colors={colors} label="Weekly summary" detail="Your progress every Monday" value={weeklySummary} onValueChange={(value) => togglePreference('weekly-summary', value, setWeeklySummary)} />
      </Card>
      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        <SettingRow
          styles={styles}
          colors={colors}
          label="Dark mode"
          detail={darkMode ? 'On' : 'Off'}
          value={darkMode}
          onValueChange={toggleDarkMode}
        />
      </Card>
      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/profile')} style={styles.settingsLink}><Text style={styles.settingsLabel}>Profile details</Text><Text style={styles.arrowText}>›</Text></Pressable>
        <View style={styles.divider} />
        <Pressable accessibilityRole="button" onPress={() => Alert.alert('TaskFlow', 'Stay focused. Get things done.')} style={styles.settingsLink}><Text style={styles.settingsLabel}>About TaskFlow</Text><Text style={styles.arrowText}>›</Text></Pressable>
      </Card>
      <Button title="Log out" variant="danger" onPress={logout} />
      <Text style={styles.version}>TaskFlow · Version 1.0</Text>
    </Page>
  );
}

function SettingRow({ label, detail, value, onValueChange, styles, colors }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingCopy}><Text style={styles.settingsLabel}>{label}</Text><Text style={styles.settingDetail}>{detail}</Text></View>
      <Switch
        accessibilityLabel={label}
        onValueChange={onValueChange}
        trackColor={{ false: colors.line, true: colors.bluePale }}
        thumbColor={value ? colors.blue : colors.white}
        value={value}
      />
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    iconButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
    iconText: { color: colors.ink, fontSize: 20 },
    progressCard: { gap: 17, backgroundColor: colors.blue, borderColor: colors.blue, padding: 18 },
    progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    cardEyebrow: { color: colors.onBlue, fontSize: 14, fontWeight: '700', letterSpacing: 0.6 },
    progressTitle: { color: colors.onBlue, fontSize: 17, fontWeight: '700', marginTop: 7 },
    progressCircle: { width: 54, height: 54, borderRadius: 27, borderWidth: 3, borderColor: colors.onBlue, alignItems: 'center', justifyContent: 'center' },
    progressPercent: { color: colors.onBlue, fontSize: 14, fontWeight: '800' },
    progressTrack: { height: 8, borderRadius: 8, backgroundColor: colors.progressTrack, overflow: 'hidden' },
    progressFill: { height: 8, borderRadius: 8, backgroundColor: colors.progressFill },
    progressHint: { color: colors.onBlue, fontSize: 14 },
    quickStats: { flexDirection: 'row', gap: 12 },
    statCard: { flex: 1, gap: 5, paddingVertical: 15 },
    statNumber: { color: colors.ink, fontSize: 24, fontWeight: '800' },
    statLabel: { color: colors.muted, fontSize: 14 },
    sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
    sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '700' },
    linkButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
    linkButtonText: { color: colors.blue, fontSize: 15, fontWeight: '700' },
    taskCard: { paddingVertical: 6 },
    divider: { height: 1, backgroundColor: colors.line },
    emptyText: { color: colors.muted, fontSize: 15, lineHeight: 22, paddingVertical: 10 },
    teamCard: { gap: 12 },
    helperText: { color: colors.muted, fontSize: 14, marginTop: 4 },
    avatarStack: { flexDirection: 'row', gap: 10 },
    calendarCard: { gap: 16, paddingHorizontal: 14 },
    monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    monthArrow: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' },
    arrowText: { fontSize: 25, lineHeight: 29, color: colors.ink },
    monthTitle: { color: colors.ink, fontSize: 17, fontWeight: '700' },
    weekRow: { flexDirection: 'row', justifyContent: 'space-around' },
    weekDay: { width: '13%', textAlign: 'center', color: colors.muted, fontSize: 14, fontWeight: '600' },
    calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    dayCell: { width: '14.285%', height: 51, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 3 },
    dayNumberWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    daySelected: { backgroundColor: colors.blue },
    dayToday: { backgroundColor: colors.bluePale },
    dayNumber: { color: colors.ink, fontSize: 14 },
    daySelectedText: { color: colors.onBlue, fontWeight: '700' },
    dayDot: { position: 'absolute', bottom: 3, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.blue },
    dayDotSelected: { backgroundColor: colors.onBlue },
    dayDotPlaceholder: { position: 'absolute', bottom: 3, height: 5 },
    teamSummary: { alignItems: 'center', gap: 6, paddingVertical: 20 },
    inviteButton: { alignSelf: 'stretch', marginTop: 12 },
    memberList: { gap: 12 },
    memberCard: { flexDirection: 'row', alignItems: 'center', gap: 13 },
    memberInfo: { flex: 1, gap: 4 },
    memberName: { color: colors.ink, fontSize: 15, fontWeight: '700' },
    memberRole: { color: colors.muted, fontSize: 14 },
    onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.green },
    offlineDot: { backgroundColor: '#A8B5C9' },
    profileHero: { alignItems: 'center', gap: 9, paddingVertical: 24 },
    profileName: { color: colors.ink, fontSize: 21, fontWeight: '700' },
    profileEmail: { color: colors.muted, fontSize: 15 },
    memberPill: { backgroundColor: colors.bluePale, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, marginTop: 3 },
    memberPillText: { color: colors.blueDark, fontSize: 14, fontWeight: '600' },
    profileDetails: { gap: 15 },
    settingsCard: { gap: 14 },
    settingRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 12 },
    settingCopy: { flex: 1, gap: 4 },
    settingsLabel: { color: colors.ink, fontSize: 15, fontWeight: '600' },
    settingDetail: { color: colors.muted, fontSize: 14 },
    settingsLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    version: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  });
}
