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
    name: 'All Messages',
    value: 'all',
    desc:
      memberCount >= LARGE_SERVER_SIZE
        ? "Due to this server's size, you won't get mobile push notifications for non-@mention messages."
        : undefined,
  },
  ...(hasUnreadSettings ? [{ name: '@mentions + Unreads', value: 'mentionsAndUnreads' } as const] : []),
  { name: intl.format(t.FORM_LABEL_ONLY_MENTIONS, {}), value: 'mentions' },
  { name: 'Nothing', value: 'nothing' },
];

interface LevelSectionProps extends NotificationSettingsState {
  memberCount: number;
  hasUnreadSettings: boolean;
}

export const LevelSection = ({ settings, update, memberCount, hasUnreadSettings }: LevelSectionProps) => (
  <RadioGroup
    label="Server Notification Settings"
    disabled={isMuted(settings)}
    options={createOptions(memberCount, hasUnreadSettings)}
    value={getGuildLevel(settings, hasUnreadSettings)}
    onChange={(level) => update(createGuildLevelChange(level, settings, hasUnreadSettings))}
  />
);
