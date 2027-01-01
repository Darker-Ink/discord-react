import { AuditLogEvent } from 'discord-api-types/v10';
import { isThemeDark, useThemeContext } from 'discord-mana';
import type { AuditKind } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import type { AuditTarget } from '@/features/server-settings/pages/audit-log/lib/types';
import styles from './AuditIcon.module.css';

const files = import.meta.glob<string>('@/features/server-settings/pages/audit-log/assets/*.svg', {
  eager: true,
  import: 'default',
});

const icons = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^.*\/|\.svg$/g, ''), url]));

const PICTURES: Record<AuditTarget, string> = {
  guild: 'server',
  guildProfile: 'server',
  guildMemberVerification: 'member',
  channel: 'channel',
  channelOverwrite: 'channel',
  voiceChannelStatus: 'channel',
  thread: 'thread',
  stageInstance: 'stage',
  user: 'member',
  role: 'role',
  invite: 'invite',
  onboardingPrompt: 'onboarding',
  guildOnboarding: 'onboarding',
  homeSettings: 'onboarding',
  emoji: 'emoji',
  sticker: 'sticker',
  guildSoundboard: 'sound',
  webhook: 'webhook',
  integration: 'integration',
  applicationCommand: 'command',
  autoModerationRule: 'webhook',
  guildScheduledEvent: 'event',
  guildScheduledEventException: 'event',
};

/** These are about a person, but show what it was. */
const ACTION_PICTURES: Partial<Record<number, string>> = {
  [AuditLogEvent.MessageDelete]: 'message',
  [AuditLogEvent.AutoModerationBlockMessage]: 'webhook',
  [AuditLogEvent.AutoModerationFlagToChannel]: 'webhook',
  [AuditLogEvent.AutoModerationUserCommunicationDisabled]: 'webhook',
  [AuditLogEvent.AutoModerationQuarantineUser]: 'webhook',
};

interface AuditIconProps {
  action?: number;
  kind?: AuditKind;
  target?: AuditTarget;
}

/** What an entry is about, with a mark for what was done. Without any of them it stands for everything. */
export const AuditIcon = ({ action, kind, target }: AuditIconProps) => {
  const { theme } = useThemeContext();
  const picture = ACTION_PICTURES[action ?? 0] ?? (target ? PICTURES[target] : 'all');

  return (
    <div className={styles.icon}>
      <img src={icons.get(`${picture}-${isThemeDark(theme) ? 'dark' : 'light'}`)} alt="" />
      {kind && <img src={icons.get(kind)} alt="" className={styles.mark} />}
    </div>
  );
};
