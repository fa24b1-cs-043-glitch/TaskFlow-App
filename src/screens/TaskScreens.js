import React, { useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BackButton, Button, Card, Field, FloatingAddButton, Heading, Page, PriorityTag, TaskRow } from '../components/ui';
import { useTaskData } from '../context/TaskContext';
import { useTheme, useThemedStyles } from '../context/ThemeContext';
import { teamMembers } from '../data/seed';

const filters = ['All', 'High', 'Medium', 'Low'];
const currentDate = () => new Date().toISOString().slice(0, 10);
const getDueDateError = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Enter a due date as YYYY-MM-DD.';
  const parsedDate = new Date(`${value}T12:00:00`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value) return 'Enter a real calendar date.';
  if (value < currentDate()) return 'Choose today or a future date.';
  return '';
};

export function TaskListScreen() {
  const { tasks, toggleTask, refreshTasks } = useTaskData();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const filtered = useMemo(() => tasks.filter((task) => {
    const matchesText = `${task.title} ${task.assignee}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesText && (priority === 'All' || task.priority === priority);
  }), [tasks, query, priority]);

  async function handleToggle(id) {
    try {
      await toggleTask(id);
      Alert.alert('Task updated', 'Your task status has been saved.');
    } catch (error) {
      console.error('Unable to update task status.', error);
      Alert.alert('Could not update task', 'Please try again.');
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await refreshTasks();
    } catch (error) {
      console.error('Unable to refresh tasks.', error);
      Alert.alert('Could not refresh tasks', 'Please try again.');
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Page
      contentStyle={styles.taskListContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.blue} colors={[colors.blue]} progressBackgroundColor={colors.white} />}
      floatingAction={<FloatingAddButton onPress={() => router.push('/task-form')} />}
    >
      <Heading title="My tasks" subtitle={`${tasks.filter((task) => !task.completed).length} tasks left to do`} />
      {tasks.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>A fresh start</Text>
          <Text style={styles.emptyMessage}>Your task list is clear. Add your first task and make today count.</Text>
          <Button title="Add your first task" onPress={() => router.push('/task-form')} />
        </Card>
      ) : (
        <>
          <Field label="Search tasks" value={query} onChangeText={setQuery} placeholder="Search by task or teammate" />
          <View style={styles.filterRow}>
            {filters.map((filter) => (
              <Pressable key={filter} accessibilityRole="button" accessibilityState={{ selected: priority === filter }} onPress={() => setPriority(filter)} style={[styles.filterChip, priority === filter && styles.filterChipActive]}>
                <Text style={[styles.filterText, priority === filter && styles.filterTextActive]}>{filter === 'All' ? 'All priorities' : filter}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.listLabelRow}>
            <Text style={styles.sectionTitle}>Tasks</Text>
            <Text style={styles.resultCount}>{filtered.length} shown</Text>
          </View>
          <Card style={styles.listCard}>
            {filtered.length ? filtered.map((task, index) => (
              <View key={task.id}>
                {index > 0 ? <View style={styles.divider} /> : null}
                <TaskRow task={task} onPress={() => router.push({ pathname: '/task-details', params: { id: task.id } })} onToggle={() => handleToggle(task.id)} />
              </View>
            )) : <Text style={styles.noResults}>No tasks match that search. Try another name or priority.</Text>}
          </Card>
        </>
      )}
    </Page>
  );
}

export function TaskFormScreen() {
  const styles = useThemedStyles(createStyles);
  const { id, date } = useLocalSearchParams();
  const taskId = Array.isArray(id) ? id[0] : id;
  const defaultDate = Array.isArray(date) ? date[0] : date;
  const { tasks, createTask, updateTask } = useTaskData();
  const existing = tasks.find((task) => task.id === taskId);
  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [dueDate, setDueDate] = useState(existing?.dueDate || defaultDate || currentDate());
  const [priority, setPriority] = useState(existing?.priority || 'Medium');
  const [assignee, setAssignee] = useState(existing?.assignee || 'You');
  const [errors, setErrors] = useState({});

  async function saveTask() {
    const nextErrors = {};
    if (title.trim().length < 3) {
      nextErrors.title = 'Enter a task title with at least 3 characters.';
    }
    const dueDateError = getDueDateError(dueDate);
    if (dueDateError) {
      nextErrors.dueDate = dueDateError;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }
    try {
      if (existing) {
        await updateTask(existing.id, { title: title.trim(), description: description.trim(), dueDate, priority, assignee: assignee.trim() || 'You' });
        Alert.alert('Task updated', 'Your changes have been saved.');
      } else {
        await createTask({ title: title.trim(), description: description.trim(), dueDate, priority, assignee: assignee.trim() || 'You' });
        Alert.alert('Task added', 'Your task is on the list.');
      }
      router.back();
    } catch (error) {
      console.error('Unable to save task.', error);
      Alert.alert('Could not save task', 'Please try again.');
    }
  }

  return (
    <Page>
      <BackButton onPress={() => router.back()} />
      <Heading title={existing ? 'Edit task' : 'New task'} subtitle={existing ? 'Update the details below.' : 'Add a little more flow to your day.'} />
      <Card style={styles.formCard}>
        <Field
          label="Task title"
          value={title}
          onChangeText={(value) => {
            setTitle(value);
            if (errors.title) setErrors((current) => ({ ...current, title: value.trim().length >= 3 ? '' : 'Enter a task title with at least 3 characters.' }));
          }}
          placeholder="e.g. Prepare the weekly team update"
          maxLength={80}
          error={errors.title}
        />
        <Text style={styles.characterCount}>{title.length}/80 characters</Text>
        <Field label="Description (optional)" value={description} onChangeText={setDescription} placeholder="Add useful context or next steps" multiline />
        <Field
          label="Due date"
          value={dueDate}
          onChangeText={(value) => {
            setDueDate(value);
            if (errors.dueDate) setErrors((current) => ({ ...current, dueDate: getDueDateError(value) }));
          }}
          placeholder="YYYY-MM-DD (today or later)"
          autoCapitalize="none"
          error={errors.dueDate}
        />
        <View style={styles.formSection}>
          <Text style={styles.formLabel}>Priority</Text>
          <View style={styles.priorityOptions}>
            {['High', 'Medium', 'Low'].map((option) => (
              <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: priority === option }} onPress={() => setPriority(option)} style={[styles.priorityOption, priority === option && styles.priorityOptionSelected]}>
                <PriorityTag priority={option} />
              </Pressable>
            ))}
          </View>
        </View>
        <Field label="Assign to (optional)" value={assignee} onChangeText={setAssignee} placeholder="Type a teammate's name or leave as You" />
        <View style={styles.suggestions}>
          {teamMembers.slice(0, 3).map((member) => (
            <Pressable key={member.name} accessibilityRole="button" onPress={() => setAssignee(member.name)} style={styles.suggestion}>
              <Text style={styles.suggestionText}>{member.name.split(' ')[0]}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <Button title={existing ? 'Save changes' : 'Create task'} onPress={saveTask} />
      <Button title="Cancel" variant="secondary" onPress={() => router.back()} />
    </Page>
  );
}

export function TaskDetailsScreen() {
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams();
  const taskId = Array.isArray(id) ? id[0] : id;
  const { tasks, toggleTask, deleteTask } = useTaskData();
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return <Page><BackButton onPress={() => router.back()} /><Heading title="Task not found" subtitle="It may have already been removed." /><Button title="Back to tasks" onPress={() => router.back()} /></Page>;
  }

  const dueDate = new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  async function markComplete() {
    try {
      await toggleTask(task.id);
      Alert.alert(task.completed ? 'Task reopened' : 'Task completed', task.completed ? 'This task is back on your list.' : 'Nice work — one more thing done.');
    } catch (error) {
      console.error('Unable to update task status.', error);
      Alert.alert('Could not update task', 'Please try again.');
    }
  }
  function confirmDelete() {
    Alert.alert('Delete this task?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(task.id);
            Alert.alert('Task deleted', 'The task has been removed.');
            router.back();
          } catch (error) {
            console.error('Unable to delete task.', error);
            Alert.alert('Could not delete task', 'Please try again.');
          }
        },
      },
    ]);
  }

  return (
    <Page>
      <BackButton onPress={() => router.back()} />
      <Heading title="Task details" subtitle="A little clarity goes a long way." />
      <Card style={styles.detailCard}>
        <PriorityTag priority={task.priority} />
        <Text style={[styles.detailTitle, task.completed && styles.detailTitleDone]}>{task.title}</Text>
        <Text style={styles.detailDescription}>{task.description || 'No description added.'}</Text>
        <View style={styles.detailDivider} />
        <DetailLine label="Due date" value={dueDate} styles={styles} />
        <DetailLine label="Assigned to" value={task.assignee} styles={styles} />
        <DetailLine label="Status" value={task.completed ? 'Completed' : 'In progress'} styles={styles} />
      </Card>
      <Button title={task.completed ? 'Mark as not done' : 'Mark as complete'} onPress={markComplete} />
      <Button title="Edit task" variant="secondary" onPress={() => router.push({ pathname: '/task-form', params: { id: task.id } })} />
      <Button title="Delete task" variant="danger" onPress={confirmDelete} />
    </Page>
  );
}

function DetailLine({ label, value, styles }) {
  return <View style={styles.detailLine}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View>;
}

function createStyles(colors) {
  return StyleSheet.create({
    taskListContent: { paddingBottom: 100 },
    filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    filterChip: { minHeight: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 13, justifyContent: 'center' },
    filterChipActive: { backgroundColor: colors.blue, borderColor: colors.blue },
    filterText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
    filterTextActive: { color: colors.onBlue },
    listLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '700' },
    resultCount: { color: colors.muted, fontSize: 14 },
    listCard: { paddingVertical: 6 },
    divider: { height: 1, backgroundColor: colors.line },
    noResults: { color: colors.muted, fontSize: 15, lineHeight: 22, paddingVertical: 12 },
    emptyCard: { gap: 12, paddingVertical: 22 },
    emptyTitle: { color: colors.ink, fontSize: 20, fontWeight: '700' },
    emptyMessage: { color: colors.muted, fontSize: 15, lineHeight: 22 },
    formCard: { gap: 17 },
    characterCount: { alignSelf: 'flex-end', color: colors.muted, fontSize: 14, marginTop: -12 },
    formSection: { gap: 9 },
    formLabel: { color: colors.ink, fontSize: 14, fontWeight: '600' },
    priorityOptions: { flexDirection: 'row', gap: 8 },
    priorityOption: { minHeight: 44, borderWidth: 1, borderColor: 'transparent', borderRadius: 22, paddingHorizontal: 5, justifyContent: 'center' },
    priorityOptionSelected: { borderColor: colors.blue },
    suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -8 },
    suggestion: { minHeight: 44, justifyContent: 'center', backgroundColor: colors.bluePale, borderRadius: 22, paddingHorizontal: 12 },
    suggestionText: { color: colors.blueDark, fontSize: 14, fontWeight: '600' },
    detailCard: { gap: 17, padding: 20 },
    detailTitle: { color: colors.ink, fontSize: 24, lineHeight: 31, fontWeight: '700' },
    detailTitleDone: { color: colors.muted, textDecorationLine: 'line-through' },
    detailDescription: { color: colors.muted, fontSize: 15, lineHeight: 23 },
    detailDivider: { height: 1, backgroundColor: colors.line },
    detailLine: { gap: 5 },
    detailLabel: { color: colors.muted, fontSize: 14 },
    detailValue: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  });
}
