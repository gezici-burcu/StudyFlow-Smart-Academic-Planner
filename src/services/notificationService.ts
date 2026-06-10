import { Platform } from 'react-native';

import type { TaskRecord } from '@/services/taskService';

const DEADLINE_REMINDER_OFFSET_MS = 60 * 60 * 1000;
const TASK_NOTIFICATION_PREFIX = 'task-deadline';
const TASK_NOTIFICATION_CHANNEL_ID = 'task-deadlines';

// Istege bagli yerel teslim tarihi hatirlaticilarindan sorumlu servis.
type NotificationPermissionResult = {
  granted: boolean;
  message?: string;
};

type ExpoNotificationsModule = {
  AndroidImportance?: {
    DEFAULT?: number;
    HIGH?: number;
  };
  SchedulableTriggerInputTypes?: {
    DATE?: string;
  };
  cancelScheduledNotificationAsync: (identifier: string) => Promise<void>;
  getPermissionsAsync: () => Promise<{ status: string; granted?: boolean }>;
  requestPermissionsAsync: () => Promise<{ status: string; granted?: boolean }>;
  scheduleNotificationAsync: (request: {
    identifier?: string;
    content: {
      title: string;
      body: string;
      data?: Record<string, unknown>;
    };
    trigger: {
      type: string;
      date: Date;
      channelId?: string;
    };
  }) => Promise<string>;
  setNotificationChannelAsync?: (
    channelId: string,
    channel: {
      name: string;
      description?: string;
      importance?: number;
    },
  ) => Promise<unknown>;
  setNotificationHandler?: (handler: {
    handleNotification: () => Promise<{
      shouldPlaySound: boolean;
      shouldSetBadge: boolean;
      shouldShowBanner: boolean;
      shouldShowList: boolean;
    }>;
  }) => void;
};

let cachedNotifications: ExpoNotificationsModule | null | undefined;
let didConfigureHandler = false;

// Planlama ve iptal icin kullanilan deterministik hatirlatici id'sini dondurur.
function getTaskNotificationId(taskId: number): string {
  return `${TASK_NOTIFICATION_PREFIX}-${taskId}`;
}

// TypeScript kurulum oncesinde de gecebilmesi icin expo-notifications'i yalnizca kuruluysa yukler.
function getNotificationsModule(): ExpoNotificationsModule | null {
  if (cachedNotifications !== undefined) {
    return cachedNotifications;
  }

  try {
    cachedNotifications = eval('require')('expo-notifications') as ExpoNotificationsModule;
  } catch {
    cachedNotifications = null;
  }

  return cachedNotifications;
}

// Uygulama on plandayken yerel bildirimlerin nasil gosterilecegini ayarlar.
function configureNotificationHandler(notifications: ExpoNotificationsModule): void {
  if (didConfigureHandler || !notifications.setNotificationHandler) {
    return;
  }

  notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  didConfigureHandler = true;
}

// Android 13 izin istemeden once gereken Android bildirim kanalini olusturur.
async function ensureNotificationChannel(notifications: ExpoNotificationsModule): Promise<void> {
  if (Platform.OS !== 'android' || !notifications.setNotificationChannelAsync) {
    return;
  }

  await notifications.setNotificationChannelAsync(TASK_NOTIFICATION_CHANNEL_ID, {
    name: 'Task deadline reminders',
    description: 'Reminders for StudyFlow task deadlines.',
    importance: notifications.AndroidImportance?.HIGH ?? notifications.AndroidImportance?.DEFAULT,
  });
}

// Ana export: kullanilamiyorsa cokmeden yerel bildirim izni ister.
export async function requestNotificationPermission(): Promise<NotificationPermissionResult> {
  const notifications = getNotificationsModule();

  if (!notifications) {
    return {
      granted: false,
      message: 'Notifications are not available yet. Install expo-notifications to enable reminders.',
    };
  }

  try {
    configureNotificationHandler(notifications);
    await ensureNotificationChannel(notifications);

    const existingPermission = await notifications.getPermissionsAsync();
    if (existingPermission.granted || existingPermission.status === 'granted') {
      return { granted: true };
    }

    const requestedPermission = await notifications.requestPermissionsAsync();
    if (requestedPermission.granted || requestedPermission.status === 'granted') {
      return { granted: true };
    }

    return {
      granted: false,
      message: 'Notification permission was not granted. Task saved, but no reminder was scheduled.',
    };
  } catch {
    return {
      granted: false,
      message: 'Notification permission could not be checked. Task saved, but no reminder was scheduled.',
    };
  }
}

// Ana export: gecerli gelecek teslim tarihinden bir saat once hatirlatici planlar.
export async function scheduleTaskDeadlineNotification(task: Pick<TaskRecord, 'deadline' | 'id' | 'title'>): Promise<NotificationPermissionResult> {
  const deadline = parseTaskDeadline(task.deadline);

  if (!deadline) {
    return { granted: true };
  }

  const reminderDate = new Date(deadline.getTime() - DEADLINE_REMINDER_OFFSET_MS);
  if (reminderDate.getTime() <= Date.now()) {
    return { granted: true };
  }

  const permission = await requestNotificationPermission();
  if (!permission.granted) {
    return permission;
  }

  const notifications = getNotificationsModule();
  if (!notifications) {
    return permission;
  }

  const identifier = getTaskNotificationId(task.id);

  try {
    await notifications.cancelScheduledNotificationAsync(identifier);
    await notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'StudyFlow reminder',
        body: `"${task.title}" is due in 1 hour.`,
        data: { taskId: task.id },
      },
      trigger: {
        type: notifications.SchedulableTriggerInputTypes?.DATE ?? 'date',
        date: reminderDate,
        channelId: TASK_NOTIFICATION_CHANNEL_ID,
      },
    });
  } catch {
    return {
      granted: false,
      message: 'Task saved, but its reminder could not be scheduled.',
    };
  }

  return { granted: true };
}

// Ana export: varsa bir gorev id'si icin planlanan hatirlaticiyi iptal eder.
export async function cancelTaskNotification(taskId: number): Promise<void> {
  const notifications = getNotificationsModule();

  if (!notifications) {
    return;
  }

  try {
    await notifications.cancelScheduledNotificationAsync(getTaskNotificationId(taskId));
  } catch {
    // Iptal en iyi caba ile yapilir; eksik native destek gorev degisikliklerini bozmamali.
  }
}

// Ana export: aktif gorev grubu icin teslim tarihi hatirlaticilarini yeniden kurar.
export async function scheduleNotificationsForTasks(tasks: TaskRecord[]): Promise<void> {
  const activeTasks = tasks.filter((task) => !task.is_completed);

  for (const task of activeTasks) {
    await scheduleTaskDeadlineNotification(task);
  }
}

// Desteklenen teslim tarihi metnini gecersiz kullanici girdisinde hata atmadan ayristirir.
function parseTaskDeadline(deadline: string | null): Date | null {
  if (!deadline) {
    return null;
  }

  const trimmedDeadline = deadline.trim();
  const localDateTimeMatch = trimmedDeadline.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/,
  );

  if (localDateTimeMatch) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = localDateTimeMatch;
    const parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );

    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  const fallbackDate = new Date(trimmedDeadline);
  return Number.isNaN(fallbackDate.getTime()) ? null : fallbackDate;
}
