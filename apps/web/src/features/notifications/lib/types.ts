/** What a notification says and does. */
export interface NotificationContent {
  title: string;
  body: string;
  icon?: string;

  /** Pictures of people are round, also where the system doesn't do that. */
  isAvatar?: boolean;

  /** One with the same tag replaces the other. */
  tag?: string;

  onClick: () => void;
}
