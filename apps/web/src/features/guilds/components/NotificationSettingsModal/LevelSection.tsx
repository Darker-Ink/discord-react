import { intl, t } from '@discord-react/intl';
import { RadioGroup, type RadioGroupOption } from 'discord-mana';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import {
  createGuildLevelChange,
  getGuildLevel,
  isMuted,
  type NotificationLevel,
} from '@/features/guilds/lib/notificationSettings';

/** From here on Discord stops sending push notifications for every message. */
const LARGE_SERVER_SIZE = 2500;

const createOptions = (memberCount: number, hasUnreadSettings: boolean): RadioGroupOption<NotificationLevel>[] => [
  {
    name: intl.string(t.FORM_LABEL_ALL_MESSAGES),
    value: 'all',
    desc: memberCount >= LARGE_SERVER_SIZE ? intl.string(t.LARGE_GUILD_NOTIFY_ALL_MESSAGES_DESCRIPTION) : undefined,
  },
  ...(hasUnreadSettings
    ? [{ name: intl.string(t.NOTIFICATION_PRESET_HYBRID), value: 'mentionsAndUnreads' } as const]
    : []),
  { name: intl.format(t.FORM_LABEL_ONLY_MENTIONS, {}), value: 'mentions' },
  { name: intl.string(t.FORM_LABEL_NOTHING), value: 'nothing' },
];

interface LevelSectionProps extends NotificationSettingsState {
  memberCount: number;
  hasUnreadSettings: boolean;
}

export const LevelSection = ({ settings, update, memberCount, hasUnreadSettings }: LevelSectionProps) => (
  <RadioGroup
    label={intl.string(t.FORM_LABEL_SERVER_NOTIFICATION_SETTINGS)}
    disabled={isMuted(settings)}
    options={createOptions(memberCount, hasUnreadSettings)}
    value={getGuildLevel(settings, hasUnreadSettings)}
    onChange={(level) => update(createGuildLevelChange(level, settings, hasUnreadSettings))}
  />
);
