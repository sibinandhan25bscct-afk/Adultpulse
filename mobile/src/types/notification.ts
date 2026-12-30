export type NotificationType = 'attendance' | 'activity' | 'learning_update';

export type AppNotification = {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read_at: string | null;
  created_at: string;
};
