import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, useThemedStyles } from '../context/ThemeContext';

export function Page({ children, contentStyle, scroll = true, refreshControl, floatingAction }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createUIStyles);
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]} edges={['top', 'left', 'right']}>
      {scroll ? (
        <View style={styles.pageContainer}>
          <ScrollView
            contentContainerStyle={[styles.page, contentStyle]}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {floatingAction}
        </View>
      ) : <View style={[styles.page, contentStyle]}>{children}</View>}
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle, right }) {
  const styles = useThemedStyles(createUIStyles);
  return (
    <View style={styles.heading}>
      <View style={styles.headingCopy}>
        <Text style={styles.headingTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headingSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({ children, style }) {
  const styles = useThemedStyles(createUIStyles);
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({ title, onPress, variant = 'primary', style, disabled = false, loading = false }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createUIStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        variant === 'text' && styles.buttonText,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.buttonContent}>
        {loading ? <ActivityIndicator size="small" color={variant === 'primary' ? colors.onBlue : colors.blueDark} /> : null}
        <Text style={[
          styles.buttonLabel,
          variant === 'primary' && { color: colors.onBlue },
          variant === 'secondary' && styles.buttonSecondaryLabel,
          variant === 'danger' && styles.buttonDangerLabel,
          variant === 'text' && styles.buttonTextLabel,
        ]}>{title}</Text>
      </View>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, multiline, keyboardType, secureTextEntry, autoCapitalize, error, maxLength }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createUIStyles);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error || undefined}
        accessibilityInvalid={Boolean(error)}
        autoCapitalize={autoCapitalize || 'sentences'}
        keyboardType={keyboardType || 'default'}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        style={[styles.input, multiline && styles.multiline, error && styles.inputError]}
        value={value}
      />
      {error ? <Text accessibilityLiveRegion="polite" style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function PriorityTag({ priority }) {
  const { darkMode, colors } = useTheme();
  const styles = useThemedStyles(createUIStyles);
  const config = {
    High: { color: darkMode ? '#FF9AA4' : '#B93645', background: darkMode ? '#4B2833' : '#FCE8EB' },
    Medium: { color: darkMode ? '#F4C66D' : '#805300', background: darkMode ? '#4A3A22' : '#FFF2D7' },
    Low: { color: darkMode ? '#7EE0B3' : '#126447', background: darkMode ? '#1E4539' : '#DFF5EB' },
  }[priority] || { color: colors.muted, background: colors.canvas };
  return (
    <View style={[styles.priorityTag, { backgroundColor: config.background }]}>
      <View style={[styles.priorityDot, { backgroundColor: config.color }]} />
      <Text style={[styles.priorityText, { color: config.color }]}>{priority}</Text>
    </View>
  );
}

export function TaskRow({ task, onPress, onToggle, compact = false }) {
  const styles = useThemedStyles(createUIStyles);
  const date = new Date(`${task.dueDate}T12:00:00`);
  const dueLabel = task.dueDate === new Date().toISOString().slice(0, 10)
    ? 'Today'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.taskRow, pressed && styles.pressed]}>
      <Pressable
        accessibilityLabel={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        onPress={onToggle}
        style={styles.checkboxTouch}
      >
        <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
          {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
      </Pressable>
      <View style={styles.taskContent}>
        <Text numberOfLines={1} style={[styles.taskTitle, task.completed && styles.taskDone]}>
          {task.title}
        </Text>
        {!compact ? (
          <View style={styles.taskMeta}>
            <Text style={styles.taskMetaText}>{dueLabel}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text numberOfLines={1} style={styles.taskMetaText}>{task.assignee}</Text>
          </View>
        ) : null}
      </View>
      <PriorityTag priority={task.priority} />
    </Pressable>
  );
}

export function Avatar({ initials, backgroundColor, size = 46 }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createUIStyles);
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: backgroundColor || colors.bluePale }]}>
      <Text style={[styles.avatarText, { fontSize: size < 40 ? 14 : 16 }]}>{initials}</Text>
    </View>
  );
}

export function BackButton({ onPress }) {
  const styles = useThemedStyles(createUIStyles);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onPress} style={styles.backButton}>
      <Text style={styles.backArrow}>‹</Text>
      <Text style={styles.backLabel}>Back</Text>
    </Pressable>
  );
}

export function FloatingAddButton({ onPress }) {
  const styles = useThemedStyles(createUIStyles);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Add a new task" onPress={onPress} style={styles.fab}>
      <Text style={styles.fabText}>+</Text>
    </Pressable>
  );
}

function createUIStyles(colors) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.canvas },
    pageContainer: { flex: 1 },
    page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, gap: 20 },
    heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    headingCopy: { flex: 1, gap: 5 },
    headingTitle: { color: colors.ink, fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
    headingSubtitle: { color: colors.muted, fontSize: 15, lineHeight: 21 },
    card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 16 },
    button: {
      minHeight: 48, borderRadius: 13, backgroundColor: colors.blue,
      alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18,
    },
    buttonSecondary: { backgroundColor: colors.bluePale },
    buttonDanger: { backgroundColor: colors.dangerBackground },
    buttonText: { backgroundColor: 'transparent' },
    buttonLabel: { color: colors.onBlue, fontWeight: '700', fontSize: 15 },
    buttonContent: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
    buttonSecondaryLabel: { color: colors.blueDark },
    buttonDangerLabel: { color: colors.red },
    buttonTextLabel: { color: colors.blue },
    pressed: { opacity: 0.78 },
    disabled: { opacity: 0.5 },
    fieldWrap: { gap: 8 },
    fieldLabel: { color: colors.ink, fontSize: 14, fontWeight: '600' },
    fieldError: { color: colors.red, fontSize: 14, lineHeight: 19, fontWeight: '600' },
    input: {
      minHeight: 50, paddingHorizontal: 14, borderRadius: 12,
      borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
      color: colors.ink, fontSize: 15,
    },
    inputError: { borderColor: colors.red, borderWidth: 1.5 },
    multiline: { minHeight: 92, textAlignVertical: 'top', paddingTop: 13 },
    priorityTag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 },
    priorityDot: { width: 7, height: 7, borderRadius: 4 },
    priorityText: { fontSize: 14, fontWeight: '600' },
    taskRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
    checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: '#A8B5C9', alignItems: 'center', justifyContent: 'center' },
    checkboxTouch: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    checkboxDone: { backgroundColor: colors.blue, borderColor: colors.blue },
    checkmark: { color: colors.onBlue, fontSize: 14, fontWeight: '700' },
    taskContent: { flex: 1, gap: 5 },
    taskTitle: { color: colors.ink, fontSize: 15, fontWeight: '600' },
    taskDone: { color: colors.muted, textDecorationLine: 'line-through' },
    taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    taskMetaText: { color: colors.muted, fontSize: 14 },
    metaDot: { color: colors.muted, fontSize: 14 },
    avatar: { alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#1749B4', fontWeight: '700' },
    backButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, paddingRight: 12 },
    backArrow: { color: colors.blue, fontSize: 28, lineHeight: 32 },
    backLabel: { color: colors.blueDark, fontSize: 15, fontWeight: '700' },
    fab: {
      position: 'absolute', right: 20, bottom: 20, width: 58, height: 58, borderRadius: 29,
      alignItems: 'center', justifyContent: 'center', backgroundColor: colors.blue,
      shadowColor: '#000000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
    },
    fabText: { color: colors.onBlue, fontSize: 30, lineHeight: 34, fontWeight: '500' },
  });
}
