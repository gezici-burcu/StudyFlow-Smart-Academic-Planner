export type Intensity = 'Low' | 'Medium' | 'High';

export type StudySession = {
  id: string;
  subject: string;
  topic: string;
  time: string;
  duration: number;
  intensity: Intensity;
  accent: string;
};

export type StudyTask = {
  id: string;
  title: string;
  course: string;
  due: string;
  urgency: number;
  effort: number;
  intensity: Intensity;
  completed: boolean;
};

export const studySessions: StudySession[] = [
  { id: 'session-1', subject: 'Mathematics', topic: 'Integral practice', time: '09:30', duration: 50, intensity: 'High', accent: '#7352D6' },
  { id: 'session-2', subject: 'Biology', topic: 'Cell respiration notes', time: '13:00', duration: 40, intensity: 'Medium', accent: '#9C7BF2' },
  { id: 'session-3', subject: 'English', topic: 'Essay outline', time: '16:30', duration: 35, intensity: 'Low', accent: '#B39AF6' },
];

export const tasks: StudyTask[] = [
  { id: 'task-1', title: 'Complete calculus problem set', course: 'Mathematics', due: 'Today, 18:00', urgency: 5, effort: 4, intensity: 'High', completed: false },
  { id: 'task-2', title: 'Review cell respiration notes', course: 'Biology', due: 'Tomorrow', urgency: 3, effort: 2, intensity: 'Medium', completed: false },
  { id: 'task-3', title: 'Draft essay introduction', course: 'English', due: 'Friday', urgency: 2, effort: 3, intensity: 'Medium', completed: false },
  { id: 'task-4', title: 'Prepare history flashcards', course: 'History', due: 'Saturday', urgency: 1, effort: 2, intensity: 'Low', completed: false },
];

export const weeklyProgress = [
  { label: 'Mon', minutes: 95 },
  { label: 'Tue', minutes: 125 },
  { label: 'Wed', minutes: 70 },
  { label: 'Thu', minutes: 110 },
  { label: 'Fri', minutes: 85 },
];

export const calendarDays = [
  { label: 'Mon', number: 1, fullDate: 'Monday, June 1', hasSession: true, selected: false },
  { label: 'Tue', number: 2, fullDate: 'Tuesday, June 2', hasSession: true, selected: true },
  { label: 'Wed', number: 3, fullDate: 'Wednesday, June 3', hasSession: true, selected: false },
  { label: 'Thu', number: 4, fullDate: 'Thursday, June 4', hasSession: false, selected: false },
  { label: 'Fri', number: 5, fullDate: 'Friday, June 5', hasSession: true, selected: false },
  { label: 'Sat', number: 6, fullDate: 'Saturday, June 6', hasSession: false, selected: false },
  { label: 'Sun', number: 7, fullDate: 'Sunday, June 7', hasSession: false, selected: false },
];
