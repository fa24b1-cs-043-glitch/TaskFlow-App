const dayOffset = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const initialTasks = [
  {
    id: 'task-1',
    title: 'Review Q3 marketing strategy',
    description: 'Go over the campaign results and align on next quarter priorities.',
    dueDate: dayOffset(0),
    priority: 'High',
    assignee: 'Maya Chen',
    completed: false,
  },
  {
    id: 'task-2',
    title: 'Prepare design handoff',
    description: 'Package the updated mobile screens and share them with engineering.',
    dueDate: dayOffset(0),
    priority: 'Medium',
    assignee: 'Alex Morgan',
    completed: false,
  },
  {
    id: 'task-3',
    title: 'Send project update',
    description: 'Share the weekly progress note with the product team.',
    dueDate: dayOffset(1),
    priority: 'Low',
    assignee: 'You',
    completed: true,
  },
  {
    id: 'task-4',
    title: 'Finalize onboarding flow',
    description: 'Confirm the last copy updates and check the new-user experience.',
    dueDate: dayOffset(2),
    priority: 'High',
    assignee: 'Jordan Lee',
    completed: false,
  },
  {
    id: 'task-5',
    title: 'Book team retrospective',
    description: 'Find a time that works for everyone and send the invite.',
    dueDate: dayOffset(4),
    priority: 'Low',
    assignee: 'You',
    completed: false,
  },
];

export const teamMembers = [
  { name: 'Maya Chen', role: 'Product Designer', initials: 'MC', color: '#E8EAFE' },
  { name: 'Alex Morgan', role: 'Engineering Lead', initials: 'AM', color: '#DDF3EF' },
  { name: 'Jordan Lee', role: 'Product Manager', initials: 'JL', color: '#FFF0D9' },
  { name: 'Sam Rivera', role: 'Marketing', initials: 'SR', color: '#FCE4E7' },
];
